import json
from unittest.mock import MagicMock, patch

from prpilot.dashboard_client import send_changelog_to_dashboard, send_to_dashboard
from prpilot.models import Analysis, Finding


def test_send_to_dashboard_skips_when_unconfigured(monkeypatch):
    monkeypatch.delenv("PRPILOT_DASHBOARD_URL", raising=False)
    ok = send_to_dashboard(None, {"number": 1}, Analysis())
    assert ok is False


def test_send_to_dashboard_posts_payload(monkeypatch):
    captured = {}

    def fake_urlopen(req, timeout=10):
        captured["url"] = req.full_url
        captured["auth"] = req.get_header("Authorization")
        captured["body"] = json.loads(req.data.decode("utf-8"))
        resp = MagicMock()
        resp.status = 201
        resp.__enter__ = lambda s: s
        resp.__exit__ = lambda s, *args: None
        return resp

    analysis = Analysis(
        findings=[
            Finding(
                severity="high",
                filename="app.py",
                line=12,
                explanation="Null check missing",
                suggested_fix="if x is None: return",
                category="bug",
                confidence=0.92,
            )
        ],
        summary="Found 1 bug.",
    )
    pull = {
        "number": 42,
        "title": "fix: guard null input",
        "user": {"login": "alice"},
        "head": {"ref": "fix/null", "sha": "abc1234"},
        "base": {"ref": "main"},
        "state": "open",
    }
    files = [{"filename": "app.py", "additions": 3, "deletions": 1, "status": "modified", "patch": "@@ -10,0 +12,1 @@\n+return x.strip()"}]

    with patch("urllib.request.urlopen", side_effect=fake_urlopen):
        ok = send_to_dashboard("https://dash.example.com", pull, analysis, api_token="secret", files=files, labels=["bug"])

    assert ok is True
    assert captured["url"] == "https://dash.example.com/api/ingest"
    assert captured["auth"] == "Bearer secret"
    assert captured["body"]["pr_number"] == 42
    assert captured["body"]["labels"] == ["bug"]
    assert len(captured["body"]["findings"]) == 1
    assert len(captured["body"]["files_changed"]) == 1


def test_send_changelog_to_dashboard():
    captured = {}

    def fake_urlopen(req, timeout=10):
        captured["body"] = json.loads(req.data.decode("utf-8"))
        resp = MagicMock()
        resp.status = 201
        resp.__enter__ = lambda s: s
        resp.__exit__ = lambda s, *args: None
        return resp

    pull = {"number": 42, "title": "fix: guard null input", "user": {"login": "alice"}, "head": {"sha": "abc1234"}}
    with patch("urllib.request.urlopen", side_effect=fake_urlopen):
        ok = send_changelog_to_dashboard("https://dash.example.com", pull, ["bug"], "Fixes")

    assert ok is True
    assert captured["body"]["event_type"] == "changelog"
    assert captured["body"]["group"] == "Fixes"
