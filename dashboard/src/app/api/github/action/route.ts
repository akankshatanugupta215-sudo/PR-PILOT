import { NextRequest, NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/store";

interface ActionBody {
  action: "post_suggestion" | "approve_changelog";
  repository?: string;
  prNumber: number;
  filename?: string;
  line?: number;
  suggestedFix?: string;
  explanation?: string;
  token?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ActionBody;
    const store = await readStore();
    const repository = (body.repository || store.repoConfig.repository || "").trim();
    const token = body.token || process.env.GITHUB_TOKEN;

    if (!repository || !repository.includes("/")) {
      return NextResponse.json({ error: "Invalid repository format" }, { status: 400 });
    }

    if (!token) {
      return NextResponse.json(
        {
          error:
            "GITHUB_TOKEN is not configured on the server. Set GITHUB_TOKEN in dashboard/.env.local to post comments directly to GitHub.",
        },
        { status: 400 }
      );
    }

    if (body.action === "post_suggestion") {
      if (!body.prNumber || !body.suggestedFix) {
        return NextResponse.json(
          { error: "prNumber and suggestedFix are required" },
          { status: 400 }
        );
      }

      const commentBody = [
        `### PRPilot Suggested Fix (${body.filename || "file"}:L${body.line || 1})`,
        body.explanation ? body.explanation : "",
        "```suggestion",
        body.suggestedFix,
        "```",
      ]
        .filter(Boolean)
        .join("\n\n");

      const res = await fetch(
        `https://api.github.com/repos/${repository}/issues/${body.prNumber}/comments`,
        {
          method: "POST",
          headers: {
            Accept: "application/vnd.github+json",
            Authorization: `Bearer ${token}`,
            "User-Agent": "PRPilot-Dashboard/1.0",
            "X-GitHub-Api-Version": "2022-11-28",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ body: commentBody }),
        }
      );

      if (!res.ok) {
        const text = await res.text();
        return NextResponse.json(
          { error: `GitHub API error (${res.status}): ${text.slice(0, 200)}` },
          { status: res.status }
        );
      }

      const created = (await res.json()) as { html_url?: string };
      store.changelogRecords.unshift({
        id: `action-comment-${body.prNumber}-${Date.now()}`,
        prNumber: body.prNumber,
        title: `Posted suggested fix to PR #${body.prNumber}`,
        author: "prpilot-dashboard",
        group: "Fixes",
        actionType: "INLINE_COMMENT_POSTED",
        description: `Dispatched suggested fix for ${body.filename || "file"}:L${body.line || 1} to GitHub.`,
        timestamp: new Date().toISOString(),
        details: { filename: body.filename, line: body.line },
      });
      await writeStore(store);

      return NextResponse.json({
        success: true,
        commentUrl: created.html_url,
      });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Action failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
