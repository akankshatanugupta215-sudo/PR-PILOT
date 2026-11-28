import { NextRequest, NextResponse } from "next/server";
import {
  ChangelogRecord,
  Finding,
  FindingCategory,
  PullRequest,
  PullRequestFile,
  Severity,
} from "@/types";
import { deriveImprovements, readStore, writeStore } from "@/lib/store";

interface IngestFindingPayload {
  filename: string;
  line: number;
  severity?: Severity;
  category?: FindingCategory;
  explanation: string;
  suggested_fix: string;
  impact?: string;
  rule_id?: string;
  confidence?: number;
  heuristic?: boolean;
}

interface IngestFilePayload {
  filename: string;
  additions?: number;
  deletions?: number;
  status?: "modified" | "added" | "deleted" | "renamed";
  patch?: string;
}

interface IngestRequestBody {
  event_type?: "review" | "changelog";
  pr_number: number;
  title?: string;
  author?: string;
  head_branch?: string;
  base_branch?: string;
  head_sha: string;
  status?: "open" | "merged" | "closed";
  labels?: string[];
  group?: "Features" | "Fixes" | "Maintenance";
  summary?: string;
  test_warning?: string | null;
  docs_warning?: string | null;
  findings?: IngestFindingPayload[];
  files_changed?: IngestFilePayload[];
  created_at?: string;
  timestamp?: string;
}

function extractLineSnippet(patch: string | undefined, targetLine: number): string {
  if (!patch) return "";
  const lines = patch.split("\n");
  let currentNew = 0;
  for (const raw of lines) {
    const hunk = raw.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (hunk) {
      currentNew = parseInt(hunk[1], 10);
      continue;
    }
    if (raw.startsWith("+") && !raw.startsWith("+++")) {
      if (currentNew === targetLine) return raw.slice(1);
      currentNew += 1;
    } else if (raw.startsWith("-") && !raw.startsWith("---")) {
      continue;
    } else if (!raw.startsWith("\\")) {
      if (currentNew === targetLine) return raw.slice(1);
      currentNew += 1;
    }
  }
  return "";
}

export async function POST(req: NextRequest) {
  try {
    const expectedToken = process.env.PRPILOT_API_TOKEN;
    if (expectedToken) {
      const auth = req.headers.get("authorization") || "";
      if (auth !== `Bearer ${expectedToken}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const body = (await req.json()) as IngestRequestBody;
    const {
      event_type = "review",
      pr_number,
      title = "Untitled PR",
      author = "unknown",
      head_branch = "",
      base_branch = "main",
      head_sha,
      status = "open",
      labels = [],
      group = "Maintenance",
      summary = "Automated review completed.",
      test_warning = null,
      docs_warning = null,
      findings = [],
      files_changed = [],
      created_at,
      timestamp = new Date().toISOString(),
    } = body;

    if (!pr_number || !head_sha) {
      return NextResponse.json(
        { error: "Missing required fields: pr_number, head_sha" },
        { status: 400 }
      );
    }

    const store = await readStore();

    if (event_type === "changelog") {
      const logEntry: ChangelogRecord = {
        id: `chg-${pr_number}-${Date.now()}`,
        prNumber: pr_number,
        title,
        author,
        group,
        actionType: "CHANGELOG_DRAFTED",
        description: `Drafted ${group} changelog entry for merged PR #${pr_number}.`,
        timestamp,
        details: { labels },
      };
      store.changelogRecords.unshift(logEntry);
      await writeStore(store);
      return NextResponse.json({ success: true, event_type: "changelog", timestamp }, { status: 201 });
    }

    const filePatchMap = new Map(files_changed.map((f) => [f.filename, f.patch]));

    const processedFindings: Finding[] = findings.map((f, idx) => {
      const originalLine = extractLineSnippet(filePatchMap.get(f.filename), f.line);
      return {
        id: `ingest-${pr_number}-${head_sha.slice(0, 7)}-${idx}`,
        filename: f.filename,
        line: f.line,
        severity: f.severity || "info",
        category: f.category || "bug",
        explanation: f.explanation,
        suggestedFix: f.suggested_fix,
        impact: f.impact || undefined,
        ruleId: f.rule_id || undefined,
        codeSnippet: originalLine
          ? { original: originalLine, suggested: f.suggested_fix }
          : undefined,
        confidence: f.confidence ?? 0.85,
        heuristic: Boolean(f.heuristic),
        assignedLabels: [f.category || "bug", f.severity === "critical" ? "critical" : ""].filter(
          Boolean
        ),
        createdAt: timestamp,
      };
    });

    const processedFiles: PullRequestFile[] = files_changed.map((file) => {
      const bugLines = processedFindings
        .filter((f) => f.filename === file.filename)
        .map((f) => f.line);
      return {
        filename: file.filename,
        additions: file.additions ?? 0,
        deletions: file.deletions ?? 0,
        status: file.status || "modified",
        patch: file.patch,
        hasBugs: bugLines.length > 0,
        bugLineNumbers: bugLines,
      };
    });

    const prRecord: PullRequest = {
      id: `pr-${pr_number}`,
      number: pr_number,
      title,
      author,
      headBranch: head_branch,
      baseBranch: base_branch,
      headSha: head_sha,
      status,
      hasBugs: processedFindings.some((f) => f.category === "bug" || f.severity === "critical" || f.severity === "high"),
      totalFindings: processedFindings.length,
      criticalCount: processedFindings.filter((f) => f.severity === "critical").length,
      bugCount: processedFindings.filter((f) => f.category === "bug").length,
      labels: Array.from(new Set(labels)),
      findings: processedFindings,
      summary,
      testWarning: test_warning,
      docsWarning: docs_warning,
      createdAt: created_at || timestamp,
      analyzedAt: timestamp,
      filesChanged: processedFiles,
    };

    const existingIdx = store.pullRequests.findIndex((p) => p.number === pr_number);
    if (existingIdx >= 0) {
      store.pullRequests[existingIdx] = prRecord;
    } else {
      store.pullRequests.unshift(prRecord);
    }

    const newLogs: ChangelogRecord[] = [
      {
        id: `log-analyzed-${pr_number}-${Date.now()}`,
        prNumber: pr_number,
        title,
        author,
        group: labels.includes("bug") ? "Fixes" : labels.includes("enhancement") ? "Features" : "Maintenance",
        actionType: "PR_ANALYZED",
        description: `PRPilot analyzed ${processedFiles.length} file(s) at commit ${head_sha.slice(0, 7)} and found ${processedFindings.length} actionable item(s).`,
        timestamp,
        details: { labels },
      },
      ...processedFindings.slice(0, 5).map((f, i) => ({
        id: `log-finding-${pr_number}-${Date.now()}-${i}`,
        prNumber: pr_number,
        title,
        author,
        group: (f.category === "bug" ? "Fixes" : "Maintenance") as "Fixes" | "Maintenance",
        actionType: (f.category === "bug" || f.severity === "critical"
          ? "BUG_DETECTED"
          : "INLINE_COMMENT_POSTED") as "BUG_DETECTED" | "INLINE_COMMENT_POSTED",
        description: `${f.severity.toUpperCase()} (${f.category}): ${f.explanation}`,
        timestamp,
        details: {
          filename: f.filename,
          line: f.line,
          severity: f.severity,
        },
      })),
    ];

    store.changelogRecords = [...newLogs, ...store.changelogRecords].slice(0, 200);
    store.improvements = deriveImprovements(store.pullRequests);
    await writeStore(store);

    return NextResponse.json(
      {
        success: true,
        message: `PR #${pr_number} successfully ingested into PR Pilot Dashboard.`,
        prNumber: pr_number,
        totalFindings: processedFindings.length,
        ingestedAt: timestamp,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Internal error";
    return NextResponse.json(
      { error: "Failed to parse ingestion payload", details: errorMessage },
      { status: 500 }
    );
  }
}
