"""PR Pilot Dashboard Ingestion Client.

Optional bridge that dispatches structured review analyses and timestamps to
the PR Pilot Next.js Dashboard.
"""
from __future__ import annotations

import json
import logging
import os
import urllib.error
import urllib.request
from datetime import datetime, timezone
from typing import Any

from .models import Analysis, Finding

LOG = logging.getLogger(__name__)


def send_to_dashboard(
    dashboard_url: str | None,
    pull: dict[str, Any],
    analysis: Analysis,
    api_token: str | None = None,
) -> bool:
    """Dispatches the review finding payload to the dashboard ingestion endpoint."""
    url = dashboard_url or os.environ.get("PRPILOT_DASHBOARD_URL")
    if not url:
        LOG.debug("PRPILOT_DASHBOARD_URL not configured; skipping dashboard sync")
        return False

    endpoint = url.rstrip("/")
    if not endpoint.endswith("/api/ingest"):
        endpoint = f"{endpoint}/api/ingest"

    payload = {
        "pr_number": int(pull.get("number", 0)),
        "title": str(pull.get("title", "")),
        "author": str(pull.get("user", {}).get("login", "unknown")),
        "head_sha": str(pull.get("head", {}).get("sha", "")),
        "summary": analysis.summary,
        "test_warning": analysis.test_warning,
        "docs_warning": analysis.documentation_warning,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "findings": [
            {
                "filename": f.filename,
                "line": f.line,
                "severity": f.severity,
                "category": f.category,
                "explanation": f.explanation,
                "suggested_fix": f.suggested_fix,
                "confidence": f.confidence,
                "heuristic": f.heuristic,
            }
            for f in analysis.findings
        ],
    }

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
                LOG.info("successfully synced PR #%s review to dashboard", pull.get("number"))
                return True
            LOG.warning("dashboard returned non-200 status: %s", response.status)
            return False
    except (urllib.error.URLError, TimeoutError) as exc:
        LOG.warning("failed to sync with PR Pilot dashboard at %s: %s", endpoint, exc)
        return False
