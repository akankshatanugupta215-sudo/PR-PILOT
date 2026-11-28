"""PR Pilot Dashboard Ingestion Client.

Optional bridge that dispatches structured review analyses, file diffs, and
changelog events to the PR Pilot Next.js Dashboard.
"""
from __future__ import annotations

import json
import logging
import os
import urllib.error
import urllib.request
from datetime import datetime, timezone
from typing import Any

from .models import Analysis

LOG = logging.getLogger(__name__)


def _post_json(
    dashboard_url: str | None,
    payload: dict[str, Any],
    api_token: str | None = None,
) -> bool:
    url = dashboard_url or os.environ.get("PRPILOT_DASHBOARD_URL")
    if not url:
        LOG.debug("PRPILOT_DASHBOARD_URL not configured; skipping dashboard sync")
        return False

    endpoint = url.rstrip("/")
    if not endpoint.endswith("/api/ingest"):
        endpoint = f"{endpoint}/api/ingest"

    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        endpoint,
        data=data,
        headers={"Content-Type": "application/json", "User-Agent": "PRPilot-Client/1.0"},
        method="POST",
    )

    token = api_token or os.environ.get("PRPILOT_API_TOKEN")
    if token:
        req.add_header("Authorization", f"Bearer {token}")

    try:
        with urllib.request.urlopen(req, timeout=10) as response:
            if 200 <= response.status < 300:
                LOG.info("successfully synced PR #%s to dashboard", payload.get("pr_number"))
                return True
            LOG.warning("dashboard returned non-200 status: %s", response.status)
            return False
    except (urllib.error.URLError, TimeoutError) as exc:
        LOG.warning("failed to sync with PR Pilot dashboard at %s: %s", endpoint, exc)
        return False


def send_to_dashboard(
    dashboard_url: str | None,
    pull: dict[str, Any],
    analysis: Analysis,
    api_token: str | None = None,
    files: list[dict[str, Any]] | None = None,
    labels: list[str] | None = None,
) -> bool:
    """Dispatches the review finding payload to the dashboard ingestion endpoint."""
    pr_status = "merged" if pull.get("merged") else str(pull.get("state", "open"))
    payload = {
        "event_type": "review",
        "pr_number": int(pull.get("number", 0)),
        "title": str(pull.get("title", "")),
        "author": str(pull.get("user", {}).get("login", "unknown")),
        "head_branch": str(pull.get("head", {}).get("ref", "")),
        "base_branch": str(pull.get("base", {}).get("ref", "main")),
        "head_sha": str(pull.get("head", {}).get("sha", "")),
        "status": pr_status,
        "labels": labels or [],
        "summary": analysis.summary,
        "test_warning": analysis.test_warning,
        "docs_warning": analysis.documentation_warning,
        "created_at": str(pull.get("created_at") or datetime.now(timezone.utc).isoformat()),
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "findings": [
            {
                "filename": f.filename,
                "line": f.line,
                "severity": f.severity,
                "category": f.category,
                "explanation": f.explanation,
                "suggested_fix": f.suggested_fix,
                "impact": f.impact,
                "rule_id": f.rule_id,
                "confidence": f.confidence,
                "heuristic": f.heuristic,
            }
            for f in analysis.findings
        ],
        "files_changed": [
            {
                "filename": str(item.get("filename", "")),
                "additions": int(item.get("additions", 0)),
                "deletions": int(item.get("deletions", 0)),
                "status": str(item.get("status", "modified")),
                "patch": str(item.get("patch", ""))[:12000],
            }
            for item in (files or [])
            if item.get("filename")
        ],
    }
    return _post_json(dashboard_url, payload, api_token)


def send_changelog_to_dashboard(
    dashboard_url: str | None,
    pull: dict[str, Any],
    labels: list[str],
    group: str,
    api_token: str | None = None,
) -> bool:
    """Dispatches a merged-PR changelog draft event to the dashboard."""
    payload = {
        "event_type": "changelog",
        "pr_number": int(pull.get("number", 0)),
        "title": str(pull.get("title", "")),
        "author": str(pull.get("user", {}).get("login", "unknown")),
        "head_sha": str(pull.get("head", {}).get("sha", pull.get("merge_commit_sha", ""))),
        "labels": labels,
        "group": group,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    return _post_json(dashboard_url, payload, api_token)
