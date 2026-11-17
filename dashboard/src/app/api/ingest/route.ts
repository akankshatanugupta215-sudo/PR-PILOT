import { NextRequest, NextResponse } from "next/server";
import { Finding, FindingCategory, Severity } from "@/types";

interface IngestFindingPayload {
  filename: string;
  line: number;
  severity?: Severity;
  category?: FindingCategory;
  explanation: string;
  suggested_fix: string;
  confidence?: number;
  heuristic?: boolean;
}

interface IngestRequestBody {
  pr_number: number;
  title?: string;
  author?: string;
  head_sha: string;
  summary?: string;
  test_warning?: string | null;
  docs_warning?: string | null;
  findings?: IngestFindingPayload[];
  timestamp?: string;
}

// Ingestion endpoint for PR Pilot review runs
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as IngestRequestBody;

    const {
      pr_number,
      title = "Untitled PR",
      author = "unknown",
      head_sha,
      summary = "Automated review completed.",
      test_warning = null,
      docs_warning = null,
      findings = [],
      timestamp = new Date().toISOString(),
    } = body;

    if (!pr_number || !head_sha) {
      return NextResponse.json(
        { error: "Missing required fields: pr_number, head_sha" },
        { status: 400 }
      );
    }

    // Process findings
    const processedFindings: Finding[] = findings.map((f, idx) => ({
      id: `ingest-${pr_number}-${idx}`,
      filename: f.filename,
      line: f.line,
      severity: f.severity || "info",
      category: f.category || "bug",
      explanation: f.explanation,
      suggestedFix: f.suggested_fix,
      confidence: f.confidence || 0.0,
      heuristic: Boolean(f.heuristic),
      assignedLabels: [f.category || "bug", f.severity === "critical" ? "critical" : ""].filter(Boolean),
      createdAt: timestamp,
    }));

    const responsePayload = {
      success: true,
      message: `PR #${pr_number} successfully ingested into PR Pilot Dashboard.`,
      prNumber: pr_number,
      title,
      author,
      summary,
      testWarning: test_warning,
      docsWarning: docs_warning,
      totalFindings: processedFindings.length,
      criticalCount: processedFindings.filter((f) => f.severity === "critical").length,
      bugCount: processedFindings.filter((f) => f.category === "bug").length,
      ingestedAt: new Date().toISOString(),
    };

    return NextResponse.json(responsePayload, { status: 201 });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Internal error";
    return NextResponse.json(
      { error: "Failed to parse ingestion payload", details: errorMessage },
      { status: 500 }
    );
  }
}
