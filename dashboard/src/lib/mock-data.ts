import { PullRequest, ChangelogRecord, FutureImprovement, LabelCategory } from "@/types";

export const MOCK_LABELS: LabelCategory[] = [
  {
    name: "bug",
    description: "Identified logic errors, crashes, or unintended behaviors",
    count: 6,
  },
  {
    name: "critical",
    description: "High-priority bugs or vulnerabilities that break functionality",
    count: 3,
  },
  {
    name: "security",
    description: "Authentication flaws, secret leaks, or untrusted payload injections",
    count: 2,
  },
  {
    name: "enhancement",
    description: "New features, performance enhancements, and API improvements",
    count: 8,
  },
  {
    name: "ui-fix",
    description: "Visual bugs, alignment errors, and responsive design adjustments",
    count: 4,
  },
  {
    name: "style",
    description: "Linting, formatting, docstrings, and naming convention notices",
    count: 9,
  },
  {
    name: "tests",
    description: "Missing test coverage or unit test regressions",
    count: 5,
  },
];

export const MOCK_PULL_REQUESTS: PullRequest[] = [
  {
    id: "pr-104",
    number: 104,
    title: "feat: add oauth2 token rotation & session invalidation",
    author: "dev-alex",
    headBranch: "feat/oauth2-session-ttl",
    baseBranch: "main",
    headSha: "7b4c91a",
    status: "open",
    hasBugs: true,
    totalFindings: 4,
    criticalCount: 1,
    bugCount: 2,
    labels: ["bug", "critical", "security"],
    summary:
      "PR Pilot analysis detected **1 critical security bug** where refresh token rotation fails to invalidate existing session tokens in Redis. Also detected 1 logic bug in TTL expiration calculation and 2 style warnings.",
    testWarning: "Heuristic warning: source-code changes in authentication have no accompanying test file. This is not a verified failure.",
    createdAt: "2026-11-14T17:15:00Z",
    analyzedAt: "2026-11-14T17:16:32Z",
    filesChanged: [
      {
        filename: "prpilot/auth/token_manager.py",
        additions: 84,
        deletions: 12,
        status: "modified",
        hasBugs: true,
        bugLineNumbers: [42, 68],
        patch: `@@ -38,10 +38,18 @@ def rotate_token(user_id: str, old_refresh_token: str) -> dict:
     session = get_active_session(user_id)
     if not session or session.revoked:
         raise UnauthorizedError("Invalid session")
+    # CRITICAL: Missing revocation check for old refresh token reuse
+    new_access_token = generate_jwt(user_id, ttl=3600)
+    new_refresh_token = generate_refresh_token(user_id)
+    save_session(user_id, new_refresh_token)
+    return {"access": new_access_token, "refresh": new_refresh_token}`,
      },
      {
        filename: "prpilot/auth/redis_store.py",
        additions: 45,
        deletions: 5,
        status: "modified",
        hasBugs: false,
        bugLineNumbers: [],
      },
    ],
    findings: [
      {
        id: "find-104-1",
        filename: "prpilot/auth/token_manager.py",
        line: 42,
        severity: "critical",
        category: "bug",
        assignedLabels: ["bug", "critical", "security"],
        explanation:
          "CRITICAL VULNERABILITY & LOGIC BUG: Token reuse window not blocked. When a refresh token is rotated, the previous token `old_refresh_token` is never revoked or blacklisted. An attacker intercepting an old token can replay it indefinitely.",
        suggestedFix: `def rotate_token(user_id: str, old_refresh_token: str) -> dict:
    session = get_active_session(user_id)
    if not session or session.revoked:
        raise UnauthorizedError("Invalid session")
    
    # Invalidate old refresh token immediately before issuing new credentials
    revoke_refresh_token(old_refresh_token)
    new_access_token = generate_jwt(user_id, ttl=3600)
    new_refresh_token = generate_refresh_token(user_id)
    save_session(user_id, new_refresh_token)
    return {"access": new_access_token, "refresh": new_refresh_token}`,
        codeSnippet: {
          original: `+    # CRITICAL: Missing revocation check for old refresh token reuse
+    new_access_token = generate_jwt(user_id, ttl=3600)
+    new_refresh_token = generate_refresh_token(user_id)
+    save_session(user_id, new_refresh_token)`,
          suggested: `+    revoke_refresh_token(old_refresh_token)
+    new_access_token = generate_jwt(user_id, ttl=3600)
+    new_refresh_token = generate_refresh_token(user_id)
+    save_session(user_id, new_refresh_token)`,
        },
        confidence: 0.98,
        heuristic: false,
        createdAt: "2026-11-14T17:16:32Z",
      },
      {
        id: "find-104-2",
        filename: "prpilot/auth/token_manager.py",
        line: 68,
        severity: "high",
        category: "bug",
        assignedLabels: ["bug"],
        explanation:
          "OFF-BY-ONE TIME BUG: In `calculate_expiry()`, `time.time() + ttl * 1000` treats TTL as seconds while the storage expects milliseconds, leading to session expiration set 1000x too far in the future.",
        suggestedFix: `def calculate_expiry(ttl_seconds: int) -> int:
    # Convert seconds to timestamp (do not multiply if timestamp is already in seconds)
    return int(time.time() + ttl_seconds)`,
        codeSnippet: {
          original: `-    return int(time.time() + ttl * 1000)
+    return int(time.time() + ttl_seconds)`,
          suggested: `+    return int(time.time() + ttl_seconds)`,
        },
        confidence: 0.94,
        heuristic: false,
        createdAt: "2026-11-14T17:16:32Z",
      },
      {
        id: "find-104-3",
        filename: "prpilot/auth/token_manager.py",
        line: 12,
        severity: "medium",
        category: "style",
        assignedLabels: ["style"],
        explanation:
          "PEP 8 violation: Unused import `from typing import Union, Optional`. Use modern `str | None` syntax.",
        suggestedFix: `from typing import Any  # Removed unused Union, Optional`,
        confidence: 0.99,
        heuristic: false,
        createdAt: "2026-11-14T17:16:32Z",
      },
      {
        id: "find-104-4",
        filename: "prpilot/auth/token_manager.py",
        line: 95,
        severity: "low",
        category: "documentation",
        assignedLabels: ["documentation"],
        explanation:
          "Missing docstring for public function `revoke_all_sessions(user_id: str)`. Should document expected exceptions.",
        suggestedFix: `def revoke_all_sessions(user_id: str) -> None:
    """Revokes all active sessions for the specified user.
    
    Raises:
        UserNotFoundError: If the user id does not exist.
    """`,
        confidence: 0.88,
        heuristic: true,
        createdAt: "2026-11-14T17:16:32Z",
      },
    ],
  },
  {
    id: "pr-103",
    number: 103,
    title: "fix: prevent memory leak in background diff generator",
    author: "sarah-c",
    headBranch: "fix/diff-memory-buffer",
    baseBranch: "main",
    headSha: "e912fd2",
    status: "merged",
    hasBugs: false,
    totalFindings: 1,
    criticalCount: 0,
    bugCount: 0,
    labels: ["enhancement", "style"],
    summary:
      "All automated checks passed cleanly. PR Pilot found no bugs or logic regressions. Only 1 minor style note regarding docstring typing format.",
    testWarning: null,
    createdAt: "2026-11-14T14:20:00Z",
    analyzedAt: "2026-11-14T14:21:10Z",
    filesChanged: [
      {
        filename: "prpilot/diff.py",
        additions: 32,
        deletions: 18,
        status: "modified",
        hasBugs: false,
        bugLineNumbers: [],
      },
    ],
    findings: [
      {
        id: "find-103-1",
        filename: "prpilot/diff.py",
        line: 45,
        severity: "info",
        category: "style",
        assignedLabels: ["style"],
        explanation:
          "Code formatting suggestion: Consider using `itertools.islice` instead of slicing large in-memory list `lines[:5000]`.",
        suggestedFix: `from itertools import islice
chunk = list(islice(lines, 5000))`,
        confidence: 0.91,
        heuristic: true,
        createdAt: "2026-11-14T14:21:10Z",
      },
    ],
  },
  {
    id: "pr-102",
    number: 102,
    title: "ui: responsive layout & navbar overflow on mobile screens",
    author: "vikram-dev",
    headBranch: "ui/mobile-drawer-fix",
    baseBranch: "main",
    headSha: "a33b811",
    status: "open",
    hasBugs: true,
    totalFindings: 3,
    criticalCount: 0,
    bugCount: 1,
    labels: ["ui-fix", "bug", "style"],
    summary:
      "PR Pilot highlighted 1 UI rendering bug where absolute positioning causes horizontal scrollbar on mobile viewport (< 640px) and missing aria labels on navigation toggle button.",
    testWarning: null,
    createdAt: "2026-11-14T12:05:00Z",
    analyzedAt: "2026-11-14T12:06:40Z",
    filesChanged: [
      {
        filename: "dashboard/src/components/Navbar.tsx",
        additions: 58,
        deletions: 24,
        status: "modified",
        hasBugs: true,
        bugLineNumbers: [74],
        patch: `@@ -70,7 +70,7 @@ export function Navbar() {
   return (
-    <header className="fixed top-0 w-full z-50">
+    <header className="fixed top-0 w-screen overflow-x-hidden z-50">
       <div className="flex items-center justify-between px-6 py-4">`,
      },
    ],
    findings: [
      {
        id: "find-102-1",
        filename: "dashboard/src/components/Navbar.tsx",
        line: 74,
        severity: "medium",
        category: "ui-fix",
        assignedLabels: ["ui-fix", "bug"],
        explanation:
          "UI OVERFLOW BUG: Using `w-screen` combined with default body padding causes horizontal scrolling on desktop with scrollbars enabled. Replace with `w-full`.",
        suggestedFix: `<header className="sticky top-0 w-full z-50 border-b bg-background/80 backdrop-blur-md">`,
        codeSnippet: {
          original: `+    <header className="fixed top-0 w-screen overflow-x-hidden z-50">`,
          suggested: `+    <header className="sticky top-0 w-full z-50 border-b bg-background/80 backdrop-blur-md">`,
        },
        confidence: 0.95,
        heuristic: false,
        createdAt: "2026-11-14T12:06:40Z",
      },
      {
        id: "find-102-2",
        filename: "dashboard/src/components/Navbar.tsx",
        line: 112,
        severity: "low",
        category: "style",
        assignedLabels: ["style"],
        explanation:
          "Accessibility issue: Mobile hamburger toggle button is missing an `aria-label=\"Toggle Navigation Menu\"`.",
        suggestedFix: `<button aria-label="Toggle Navigation Menu" onClick={toggleMobileMenu}>`,
        confidence: 0.97,
        heuristic: false,
        createdAt: "2026-11-14T12:06:40Z",
      },
    ],
  },
  {
    id: "pr-101",
    number: 101,
    title: "fix: unhandled null pointer on empty github patch response",
    author: "rachel-k",
    headBranch: "fix/patch-null-safe",
    baseBranch: "main",
    headSha: "89ac23d",
    status: "merged",
    hasBugs: false,
    totalFindings: 0,
    criticalCount: 0,
    bugCount: 0,
    labels: ["bug", "tests"],
    summary:
      "PR Pilot verified that binary and large diff null pointer checks are thoroughly guarded. Test coverage added in `tests/test_diff.py`. Approved without findings.",
    testWarning: null,
    createdAt: "2026-11-13T20:10:00Z",
    analyzedAt: "2026-11-13T20:11:05Z",
    filesChanged: [
      {
        filename: "prpilot/diff.py",
        additions: 14,
        deletions: 2,
        status: "modified",
        hasBugs: false,
        bugLineNumbers: [],
      },
      {
        filename: "tests/test_diff.py",
        additions: 42,
        deletions: 0,
        status: "added",
        hasBugs: false,
        bugLineNumbers: [],
      },
    ],
    findings: [],
  },
  {
    id: "pr-100",
    number: 100,
    title: "refactor: optimize gemini prompt serialization & token safety",
    author: "dev-alex",
    headBranch: "refactor/gemini-token-optimizer",
    baseBranch: "main",
    headSha: "65cd19f",
    status: "merged",
    hasBugs: true,
    totalFindings: 2,
    criticalCount: 1,
    bugCount: 1,
    labels: ["enhancement", "critical", "bug"],
    summary:
      "PR Pilot flagged 1 critical bug in token truncation where diff slice was truncating multi-byte UTF-8 characters midway, causing `UnicodeDecodeError` in rare diff inputs.",
    testWarning: null,
    createdAt: "2026-11-13T16:00:00Z",
    analyzedAt: "2026-11-13T16:01:25Z",
    filesChanged: [
      {
        filename: "prpilot/gemini.py",
        additions: 29,
        deletions: 8,
        status: "modified",
        hasBugs: true,
        bugLineNumbers: [60],
      },
    ],
    findings: [
      {
        id: "find-100-1",
        filename: "prpilot/gemini.py",
        line: 60,
        severity: "critical",
        category: "bug",
        assignedLabels: ["bug", "critical"],
        explanation:
          "BYTE TRUNCATION BUG: `f.get('patch', '')[:12000]` slices raw text string without verifying line boundaries or unicode integrity. Can split emojis or wide characters causing malformed JSON prompt payloads.",
        suggestedFix: `def safe_truncate_patch(patch: str, max_chars: int = 12000) -> str:
    if len(patch) <= max_chars:
        return patch
    # Truncate at previous newline to avoid breaking git hunk headers or unicode chars
    cut = patch[:max_chars].rfind("\\n")
    return patch[:cut] if cut > 0 else patch[:max_chars]`,
        codeSnippet: {
          original: `+ safe_files = [{"filename": f.get("filename"), "status": f.get("status"), "patch": f.get("patch", "")[:12000]} for f in files]`,
          suggested: `+ safe_files = [{"filename": f.get("filename"), "status": f.get("status"), "patch": safe_truncate_patch(f.get("patch", "")) } for f in files]`,
        },
        confidence: 0.96,
        heuristic: false,
        createdAt: "2026-11-13T16:01:25Z",
      },
      {
        id: "find-100-2",
        filename: "prpilot/gemini.py",
        line: 78,
        severity: "medium",
        category: "style",
        assignedLabels: ["style"],
        explanation:
          "Broad exception handling: `except Exception:` should catch specific `google.genai.errors.APIError` and network timeouts rather than catching base Exception.",
        suggestedFix: `except (genai.errors.APIError, TimeoutError, ConnectionError) as exc:`,
        confidence: 0.93,
        heuristic: false,
        createdAt: "2026-11-13T16:01:25Z",
      },
    ],
  },
];

export const MOCK_CHANGELOG_RECORDS: ChangelogRecord[] = [
  {
    id: "log-1",
    prNumber: 104,
    title: "feat: add oauth2 token rotation & session invalidation",
    author: "dev-alex",
    group: "Features",
    actionType: "BUG_DETECTED",
    description: "PR Pilot detected 1 CRITICAL bug at token_manager.py:L42 and 1 HIGH bug at token_manager.py:L68.",
    timestamp: "2026-11-14T17:16:32.412Z",
    details: {
      filename: "prpilot/auth/token_manager.py",
      line: 42,
      severity: "critical",
    },
  },
  {
    id: "log-2",
    prNumber: 104,
    title: "feat: add oauth2 token rotation & session invalidation",
    author: "dev-alex",
    group: "Features",
    actionType: "INLINE_COMMENT_POSTED",
    description: "Posted 4 GitHub inline review comments on commit 7b4c91a.",
    timestamp: "2026-11-14T17:16:34.108Z",
  },
  {
    id: "log-3",
    prNumber: 104,
    title: "feat: add oauth2 token rotation & session invalidation",
    author: "dev-alex",
    group: "Features",
    actionType: "LABELS_APPLIED",
    description: "Applied repository labels: ['bug', 'critical', 'security'].",
    timestamp: "2026-11-14T17:16:35.002Z",
    details: {
      labels: ["bug", "critical", "security"],
    },
  },
  {
    id: "log-4",
    prNumber: 103,
    title: "fix: prevent memory leak in background diff generator",
    author: "sarah-c",
    group: "Fixes",
    actionType: "CHANGELOG_DRAFTED",
    description: "PR merged into main. Generated draft entry under ### Fixes in CHANGELOG.draft.md.",
    timestamp: "2026-11-14T14:25:00.000Z",
  },
  {
    id: "log-5",
    prNumber: 102,
    title: "ui: responsive layout & navbar overflow on mobile screens",
    author: "vikram-dev",
    group: "Fixes",
    actionType: "BUG_DETECTED",
    description: "PR Pilot detected UI overflow bug at Navbar.tsx:L74.",
    timestamp: "2026-11-14T12:06:40.891Z",
    details: {
      filename: "dashboard/src/components/Navbar.tsx",
      line: 74,
      severity: "medium",
    },
  },
  {
    id: "log-6",
    prNumber: 101,
    title: "fix: unhandled null pointer on empty github patch response",
    author: "rachel-k",
    group: "Fixes",
    actionType: "CHANGELOG_DRAFTED",
    description: "PR merged. Recorded changelog entry with required reviewer sign-off.",
    timestamp: "2026-11-13T20:15:30.550Z",
  },
  {
    id: "log-7",
    prNumber: 100,
    title: "refactor: optimize gemini prompt serialization & token safety",
    author: "dev-alex",
    group: "Maintenance",
    actionType: "BUG_DETECTED",
    description: "Detected multi-byte character truncation error at gemini.py:L60.",
    timestamp: "2026-11-13T16:01:25.120Z",
    details: {
      filename: "prpilot/gemini.py",
      line: 60,
      severity: "critical",
    },
  },
];

export const MOCK_FUTURE_IMPROVEMENTS: FutureImprovement[] = [
  {
    id: "imp-1",
    title: "Implement Incremental AST-Aware Semantic Diff Parsing",
    category: "Architecture",
    description:
      "PR Pilot currently operates on raw unified git diff line chunks. Upgrading to AST-based tree-sitter diffing will allow the AI reviewer to understand function scope boundaries, variable lifetimes, and type contracts across split hunks.",
    impact: "High",
    effort: "Medium",
    status: "Suggested",
    aiReasoning:
      "Analyzed 104 pull requests: 18% of withheld findings occurred because changed lines crossed lexical scopes that raw patch regex could not validate.",
    recommendedActions: [
      "Integrate tree-sitter parser for Python, TypeScript, and Go files in `prpilot/diff.py`.",
      "Feed enclosing function signatures into Gemini system instructions as structural context.",
      "Add verification unit tests in `tests/test_ast_diff.py`.",
    ],
    relatedFiles: ["prpilot/diff.py", "prpilot/gemini.py"],
    createdAt: "2026-11-14T18:00:00Z",
  },
  {
    id: "imp-2",
    title: "Shared Prompt Caching & Embedding Deduplication for Large PRs",
    category: "Performance",
    description:
      "Reduce Gemini API token consumption and review latency by 65% on synchronized multi-commit PRs using Gemini 1.5/2.0 context caching for unchanged files.",
    impact: "High",
    effort: "Low",
    status: "In Backlog",
    aiReasoning:
      "Synchronized PR pushes re-evaluate the entire pull request files. Context caching will cache base repo context and evaluate only head diffs.",
    recommendedActions: [
      "Leverage `client.caches.create` for repositories with over 10 active contributors.",
      "Hash commit SHA base to set a 1-hour cache TTL.",
    ],
    relatedFiles: ["prpilot/gemini.py", "prpilot/review.py"],
    createdAt: "2026-11-14T17:30:00Z",
  },
  {
    id: "imp-3",
    title: "Interactive GitHub PR Check Status Run Stream via WebSockets/SSE",
    category: "Architecture",
    description:
      "Provide real-time telemetry from the running GitHub Actions workflow directly to the PR Pilot Dashboard so maintainers see line validation in real time.",
    impact: "Medium",
    effort: "Low",
    status: "In Progress",
    aiReasoning:
      "Developers waiting on CI checks benefit from immediate feedback on whether their commit triggered critical severity warnings.",
    recommendedActions: [
      "Add a lightweight HTTP streaming dispatcher in `prpilot/review.py`.",
      "Subscribe dashboard client via EventSource (`/api/stream`).",
    ],
    relatedFiles: ["prpilot/review.py", "dashboard/src/app/api/ingest/route.ts"],
    createdAt: "2026-11-14T16:15:00Z",
  },
  {
    id: "imp-4",
    title: "Automated Flaky Test Heuristic Detection",
    category: "Technical Debt",
    description:
      "Enhance test heuristic notices to inspect historical GitHub Actions test run outputs and flag tests that fail intermittently without source changes.",
    impact: "Medium",
    effort: "High",
    status: "Suggested",
    aiReasoning:
      "12 recent heuristic test warnings were ignored because developers assumed CI failures were sporadic network flakes.",
    recommendedActions: [
      "Query GitHub Workflow Runs API for past 30 days of test execution logs.",
      "Compute confidence metric for test flakiness.",
    ],
    relatedFiles: ["prpilot/github.py", "prpilot/review.py"],
    createdAt: "2026-11-13T19:00:00Z",
  },
];
