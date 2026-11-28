import { NextRequest, NextResponse } from "next/server";
import {
  ChangelogRecord,
  Finding,
  FindingCategory,
  PullRequest,
  PullRequestFile,
  Severity,
} from "@/types";
import { deriveImprovements, getDashboardData, readStore, writeStore } from "@/lib/store";

interface GitHubPull {
  number: number;
  title: string;
  state: "open" | "closed";
  merged_at: string | null;
  created_at: string;
  updated_at: string;
  html_url: string;
  user: { login: string } | null;
  head: { ref: string; sha: string };
  base: { ref: string };
  labels: Array<{ name: string }>;
}

interface GitHubFile {
  filename: string;
  additions: number;
  deletions: number;
  status: "modified" | "added" | "deleted" | "renamed";
  patch?: string;
}

interface GitHubComment {
  id: number;
  path: string;
  line: number | null;
  original_line: number | null;
  body: string;
  created_at: string;
  user: { login: string } | null;
}

interface GitHubReview {
  id: number;
  body: string;
  submitted_at: string;
  user: { login: string } | null;
}

async function ghFetch<T>(url: string, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "PRPilot-Dashboard/1.0",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, { headers, cache: "no-store" });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GitHub API ${res.status}: ${text.slice(0, 200)}`);
  }
  return (await res.json()) as T;
}

function parsePRPilotComment(comment: GitHubComment): Finding | null {
  const body = comment.body || "";
  const headerMatch = body.match(/\*\*PRPilot\s+(CRITICAL|HIGH|MEDIUM|LOW|INFO)\s+[—-]\s+([a-z-]+)\*\*/i);
  const fixMatch = body.match(/\*\*Suggested fix:\*\*\s*([\s\S]*?)(?:<!--|$)/i);

  const severity = (headerMatch?.[1]?.toLowerCase() || "medium") as Severity;
  const category = (headerMatch?.[2]?.toLowerCase() || "bug") as FindingCategory;

  const explanation = body
    .replace(/\*\*PRPilot[\s\S]*?\*\*\s*/i, "")
    .replace(/\*\*Suggested fix:\*\*[\s\S]*/i, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();

  const suggestedFix = (fixMatch?.[1] || "Review and apply recommended fix.").trim();
  const line = comment.line || comment.original_line || 1;

  return {
    id: `gh-comment-${comment.id}`,
    filename: comment.path,
    line,
    severity,
    category,
    explanation: explanation || body.slice(0, 300),
    suggestedFix,
    confidence: 0.9,
    heuristic: false,
    assignedLabels: [category],
    createdAt: comment.created_at,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      repository?: string;
      token?: string;
    };

    const store = await readStore();
    const repository = (body.repository || store.repoConfig.repository || "").trim();
    if (!repository || !repository.includes("/")) {
      return NextResponse.json(
        { error: "Repository must be in owner/repo format." },
        { status: 400 }
      );
    }

    const token = body.token || process.env.GITHUB_TOKEN || undefined;
    const baseUrl = `https://api.github.com/repos/${repository}`;

    const pulls = await ghFetch<GitHubPull[]>(`${baseUrl}/pulls?state=all&per_page=15`, token);

    const syncedPRs: PullRequest[] = [];
    const syncedLogs: ChangelogRecord[] = [];

    for (const pr of pulls) {
      const [files, comments, reviews] = await Promise.all([
        ghFetch<GitHubFile[]>(`${baseUrl}/pulls/${pr.number}/files?per_page=100`, token).catch(
          () => []
        ),
        ghFetch<GitHubComment[]>(`${baseUrl}/pulls/${pr.number}/comments?per_page=100`, token).catch(
          () => []
        ),
        ghFetch<GitHubReview[]>(`${baseUrl}/pulls/${pr.number}/reviews?per_page=50`, token).catch(
          () => []
        ),
      ]);

      const prpilotReview = [...reviews]
        .reverse()
        .find((r) => (r.body || "").includes("<!-- prpilot:review -->") || (r.body || "").includes("## PRPilot review"));

      const prpilotComments = comments.filter(
        (c) => (c.body || "").includes("<!-- prpilot:") || (c.body || "").includes("**PRPilot")
      );

      const findings: Finding[] = prpilotComments
        .map(parsePRPilotComment)
        .filter((f): f is Finding => f !== null);

      const filesChanged: PullRequestFile[] = files.map((f) => {
        const bugLines = findings.filter((item) => item.filename === f.filename).map((item) => item.line);
        return {
          filename: f.filename,
          additions: f.additions,
          deletions: f.deletions,
          status: f.status,
          patch: f.patch,
          hasBugs: bugLines.length > 0,
          bugLineNumbers: bugLines,
        };
      });

      const labels = pr.labels.map((l) => l.name);
      const status: "open" | "merged" | "closed" = pr.merged_at
        ? "merged"
        : pr.state === "closed"
        ? "closed"
        : "open";

      const reviewBody = prpilotReview?.body || "";
      const testWarningMatch = reviewBody.match(/Heuristic warning: source-code changes have no changed test file[^\n]*/i);
      const docsWarningMatch = reviewBody.match(/Heuristic warning: source-code changes have no changed documentation file[^\n]*/i);

      const summaryClean = reviewBody
        .replace(/## PRPilot review/gi, "")
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/Heuristic warning:[^\n]*/gi, "")
        .replace(/AI findings are advisory and require human judgment\./gi, "")
        .trim();

      const analyzedAt = prpilotReview?.submitted_at || pr.updated_at;

      syncedPRs.push({
        id: `pr-${pr.number}`,
        number: pr.number,
        title: pr.title,
        author: pr.user?.login || "unknown",
        headBranch: pr.head.ref,
        baseBranch: pr.base.ref,
        headSha: pr.head.sha,
        status,
        hasBugs: findings.some((f) => f.category === "bug" || f.severity === "critical" || f.severity === "high"),
        totalFindings: findings.length,
        criticalCount: findings.filter((f) => f.severity === "critical").length,
        bugCount: findings.filter((f) => f.category === "bug").length,
        labels,
        findings,
        summary: summaryClean || `Synced from GitHub (${files.length} changed file(s)).`,
        testWarning: testWarningMatch?.[0] || null,
        docsWarning: docsWarningMatch?.[0] || null,
        htmlUrl: pr.html_url,
        filesChanged,
        createdAt: pr.created_at,
        analyzedAt,
      });

      const group: "Features" | "Fixes" | "Maintenance" =
        labels.includes("bug") || pr.title.toLowerCase().startsWith("fix")
          ? "Fixes"
          : labels.includes("enhancement") || pr.title.toLowerCase().startsWith("feat")
          ? "Features"
          : "Maintenance";

      syncedLogs.push({
        id: `sync-pr-${pr.number}-${Date.now()}`,
        prNumber: pr.number,
        title: pr.title,
        author: pr.user?.login || "unknown",
        group,
        actionType: prpilotReview ? "PR_ANALYZED" : "GITHUB_SYNCED",
        description: prpilotReview
          ? `PRPilot reviewed PR #${pr.number} with ${findings.length} inline comment(s).`
          : `Synced PR #${pr.number} (${status}) from ${repository}.`,
        timestamp: analyzedAt,
        details: { labels },
      });
    }

    const nowIso = new Date().toISOString();
    const existingSaved = store.repoConfig.savedRepositories || [];
    const savedRepositories = Array.from(new Set([repository, ...existingSaved])).slice(0, 10);
    store.pullRequests = syncedPRs;
    store.changelogRecords = syncedLogs;
    store.improvements = deriveImprovements(syncedPRs);
    store.repoConfig = { repository, savedRepositories, lastSyncedAt: nowIso };
    await writeStore(store);

    const data = await getDashboardData();
    return NextResponse.json({
      success: true,
      syncedCount: syncedPRs.length,
      ...data,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to sync from GitHub";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
