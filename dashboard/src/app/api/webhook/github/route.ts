import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { readStore, writeStore } from "@/lib/store";
import { ChangelogRecord } from "@/types";

function verifySignature(payload: string, signature: string | null, secret: string): boolean {
  if (!signature || !signature.startsWith("sha256=")) return false;
  const expected =
    "sha256=" + crypto.createHmac("sha256", secret).update(payload, "utf-8").digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const secret = process.env.GITHUB_WEBHOOK_SECRET;
    if (secret) {
      const sig = req.headers.get("x-hub-signature-256");
      if (!verifySignature(rawBody, sig, secret)) {
        return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
      }
    }

    const eventType = req.headers.get("x-github-event") || "ping";
    if (eventType === "ping") {
      return NextResponse.json({ ok: true, event: "ping" });
    }

    if (eventType !== "pull_request") {
      return NextResponse.json({ ok: true, ignored: eventType });
    }

    const payload = JSON.parse(rawBody) as {
      action: string;
      pull_request: {
        number: number;
        title: string;
        state: "open" | "closed";
        merged?: boolean;
        html_url: string;
        created_at: string;
        updated_at: string;
        user?: { login: string };
        head: { ref: string; sha: string };
        base: { ref: string };
      };
    };

    const pr = payload.pull_request;
    const store = await readStore();
    const status: "open" | "merged" | "closed" = pr.merged
      ? "merged"
      : pr.state === "closed"
      ? "closed"
      : "open";

    const idx = store.pullRequests.findIndex((item) => item.number === pr.number);
    if (idx >= 0) {
      store.pullRequests[idx] = {
        ...store.pullRequests[idx],
        title: pr.title,
        status,
        headSha: pr.head.sha,
        analyzedAt: pr.updated_at || new Date().toISOString(),
      };
    } else {
      store.pullRequests.unshift({
        id: `pr-${pr.number}`,
        number: pr.number,
        title: pr.title,
        author: pr.user?.login || "unknown",
        headBranch: pr.head.ref,
        baseBranch: pr.base.ref,
        headSha: pr.head.sha,
        status,
        hasBugs: false,
        totalFindings: 0,
        criticalCount: 0,
        bugCount: 0,
        labels: [],
        findings: [],
        summary: `Webhook event (${payload.action}) received from GitHub.`,
        htmlUrl: pr.html_url,
        filesChanged: [],
        createdAt: pr.created_at,
        analyzedAt: pr.updated_at || new Date().toISOString(),
      });
    }

    const log: ChangelogRecord = {
      id: `wh-${pr.number}-${Date.now()}`,
      prNumber: pr.number,
      title: pr.title,
      author: pr.user?.login || "unknown",
      group: pr.merged ? "Features" : "Maintenance",
      actionType: "GITHUB_SYNCED",
      description: `GitHub webhook '${payload.action}' received for PR #${pr.number} (${status}).`,
      timestamp: new Date().toISOString(),
    };
    store.changelogRecords.unshift(log);
    await writeStore(store);

    return NextResponse.json({ ok: true, prNumber: pr.number, status });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Webhook error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
