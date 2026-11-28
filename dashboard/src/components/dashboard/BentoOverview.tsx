"use client";

import React, { useState } from "react";
import { PullRequest, RepoConfig } from "@/types";
import {
  AlertOctagon,
  ArrowUpRight,
  Bug,
  CheckCircle2,
  Clock,
  Compass,
  GitMerge,
  GitPullRequest,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import { NavTab } from "@/components/layout/TopNav";
import { TelemetryCharts } from "./TelemetryCharts";
import { FormattedText } from "@/components/ui/FormattedText";

interface BentoOverviewProps {
  pullRequests: PullRequest[];
  repoConfig: RepoConfig;
  searchQuery: string;
  syncing: boolean;
  syncError: string | null;
  onSyncGitHub: (repo?: string) => void;
  onSelectPR: (pr: PullRequest) => void;
  onNavigate: (tab: NavTab) => void;
  onStartTour: () => void;
}

export function BentoOverview({
  pullRequests,
  repoConfig,
  searchQuery,
  syncing,
  syncError,
  onSyncGitHub,
  onSelectPR,
  onNavigate,
  onStartTour,
}: BentoOverviewProps) {
  const [repoInput, setRepoInput] = useState(repoConfig.repository);

  const totalFindings = pullRequests.reduce((acc, pr) => acc + pr.totalFindings, 0);
  const totalBugs = pullRequests.reduce((acc, pr) => acc + pr.bugCount, 0);
  const criticalCount = pullRequests.reduce((acc, pr) => acc + pr.criticalCount, 0);
  const mergedCount = pullRequests.filter((pr) => pr.status === "merged").length;

  const criticalItems = pullRequests.flatMap((pr) =>
    pr.findings
      .filter((f) => f.severity === "critical" || f.severity === "high")
      .map((f) => ({ pr, finding: f }))
  );

  const filtered = pullRequests.filter((pr) => {
    const q = searchQuery.toLowerCase();
    if (!q) return true;
    return (
      pr.title.toLowerCase().includes(q) ||
      pr.author.toLowerCase().includes(q) ||
      String(pr.number).includes(q) ||
      pr.filesChanged.some((f) => f.filename.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Editorial Bento Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div
          className="lg:col-span-7 rounded-3xl border p-6 sm:p-8 flex flex-col justify-between gap-6"
          style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center text-[11px] font-mono font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-lg"
                style={{ background: "var(--lime)", color: "var(--ink)" }}
              >
                Gemini 3.8 Flash · Serverless
              </span>
              {repoConfig.lastSyncedAt && (
                <span
                  className="text-xs font-mono inline-flex items-center gap-1.5"
                  style={{ color: "var(--text-muted)" }}
                >
                  <Clock className="w-3.5 h-3.5" />
                  Last sync: {formatDateTime(repoConfig.lastSyncedAt)}
                </span>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-[1.12]">
              Review. Validate.{" "}
              <span style={{ color: "var(--text-muted)" }}>Ship Safely.</span>
            </h1>
            <p className="text-sm leading-relaxed max-w-xl" style={{ color: "var(--text-secondary)" }}>
              PRPilot inspects every pull request diff, validates line-level fixes with Gemini AI, flags critical security risks before merge, and records an exact audit trail.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onSyncGitHub(repoInput)}
              disabled={syncing}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-60"
              style={{ background: "var(--ink)", color: "#ffffff" }}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
              <span>{syncing ? "Syncing GitHub PRs..." : "Sync Live GitHub PRs"}</span>
            </button>
            <button
              onClick={() => onNavigate("flashcards")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold border cursor-pointer"
              style={{ background: "var(--canvas)", borderColor: "var(--border-default)" }}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Ecosystem Flashcards</span>
            </button>
            <button
              onClick={onStartTour}
              className="inline-flex items-center px-5 py-2.5 rounded-full text-xs font-semibold border cursor-pointer"
              style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
            >
              <span>Start Guide Tour</span>
            </button>
          </div>
        </div>

        {/* Pastel Bento Grid */}
        <div data-tour="bento-stats" className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div
            className="rounded-3xl border p-5 flex flex-col justify-between"
            style={{ background: "var(--yellow)", borderColor: "var(--border-default)" }}
          >
            <span className="text-[11px] font-mono uppercase tracking-wider opacity-80">
              001 · Pull Requests
            </span>
            <div className="pt-4">
              <div className="font-display text-3xl font-bold">{pullRequests.length}</div>
              <div className="text-xs font-medium opacity-80">{mergedCount} merged into base</div>
            </div>
          </div>

          <div
            className="rounded-3xl border p-5 flex flex-col justify-between"
            style={{ background: "var(--mint)", borderColor: "var(--border-default)" }}
          >
            <span className="text-[11px] font-mono uppercase tracking-wider opacity-80">
              002 · Line Findings
            </span>
            <div className="pt-4">
              <div className="font-display text-3xl font-bold">{totalFindings}</div>
              <div className="text-xs font-medium opacity-80">Verified on changed lines</div>
            </div>
          </div>

          <div
            className="rounded-3xl border p-5 flex flex-col justify-between"
            style={{ background: "var(--lavender)", borderColor: "var(--border-default)" }}
          >
            <span className="text-[11px] font-mono uppercase tracking-wider opacity-80">
              003 · Bugs &amp; Critical
            </span>
            <div className="pt-4">
              <div className="font-display text-3xl font-bold">{totalBugs + criticalCount}</div>
              <div className="text-xs font-medium opacity-80">{criticalCount} critical alerts</div>
            </div>
          </div>

          <div
            className="rounded-3xl border p-5 flex flex-col justify-between text-white cursor-pointer"
            style={{ background: "var(--ink)", borderColor: "var(--ink)" }}
            onClick={() => onNavigate("changelog")}
          >
            <span className="text-[11px] font-mono uppercase tracking-wider text-white/60">
              004 · Audit Trail
            </span>
            <div className="pt-4 flex items-end justify-between">
              <div>
                <div className="font-display text-lg font-bold" style={{ color: "var(--lime)" }}>
                  Live Logs
                </div>
                <div className="text-xs text-white/75">Exact UTC timestamps</div>
              </div>
              <ArrowUpRight className="w-4 h-4" style={{ color: "var(--lime)" }} />
            </div>
          </div>
        </div>
      </div>

      {syncError && (
        <div
          className="rounded-2xl border px-5 py-3.5 text-xs font-mono flex items-center gap-2.5"
          style={{
            background: "var(--danger-bg)",
            borderColor: "var(--danger-border)",
            color: "var(--danger)",
          }}
        >
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>GitHub Sync Error: {syncError}</span>
        </div>
      )}

      {/* Critical & High Risk Explainer Banner for First-Time Visitors */}
      {criticalItems.length > 0 && (
        <div
          className="rounded-3xl border p-6 space-y-4"
          style={{ background: "var(--surface-0)", borderColor: "var(--danger-border)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: "var(--danger-bg)", color: "var(--danger)" }}
              >
                <AlertOctagon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold">
                  Why Critical Attention Is Needed ({criticalItems.length} High/Critical Finding{criticalItems.length > 1 ? "s" : ""})
                </h2>
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  Plain-English breakdown of which file &amp; line is risky, what happens if merged, and what the fix does.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {criticalItems.slice(0, 4).map(({ pr, finding }) => (
              <div
                key={finding.id}
                onClick={() => onSelectPR(pr)}
                className="rounded-2xl border p-4 space-y-2.5 cursor-pointer hover:shadow-sm transition-shadow"
                style={{ background: "var(--canvas)", borderColor: "var(--border-default)" }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold">
                    PR #{pr.number} · {finding.filename}:L{finding.line}
                  </span>
                  <span
                    className="text-[11px] font-mono font-bold uppercase px-2.5 py-1 rounded-md"
                    style={{ background: "var(--danger-bg)", color: "var(--danger)" }}
                  >
                    {finding.severity} · {finding.category}
                  </span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-primary)" }}>
                  <strong>Risk:</strong> <FormattedText text={finding.explanation} />
                </p>
                <p className="text-xs leading-relaxed" style={{ color: "var(--success)" }}>
                  <strong>What the fix does:</strong> <FormattedText text={finding.suggestedFix} />
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Telemetry & File Hotspot Charts */}
      <TelemetryCharts pullRequests={pullRequests} />

      {/* Empty State or Live PR List */}
      {pullRequests.length === 0 ? (
        <div
          className="rounded-3xl border p-8 sm:p-10 text-center space-y-5"
          style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
        >
          <div
            className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
            style={{ background: "var(--lime)", color: "var(--ink)" }}
          >
            <GitPullRequest className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 max-w-lg mx-auto">
            <h2 className="font-display text-xl font-bold">No Pull Requests Synced Yet</h2>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Mock data is disabled. Sync directly from your GitHub repository or let GitHub Actions push reviews to{" "}
              <code className="font-mono text-xs px-2 py-0.5 rounded bg-black/5">/api/ingest</code>.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSyncGitHub(repoInput);
            }}
            className="flex flex-wrap items-center justify-center gap-3 max-w-md mx-auto"
          >
            <input
              type="text"
              value={repoInput}
              onChange={(e) => setRepoInput(e.target.value)}
              placeholder="owner/repository"
              className="flex-1 min-w-[220px] px-4 py-2.5 rounded-full text-xs font-mono border outline-none"
              style={{ background: "var(--canvas)", borderColor: "var(--border-default)" }}
            />
            <button
              type="submit"
              disabled={syncing}
              className="px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
              style={{ background: "var(--ink)", color: "#ffffff" }}
            >
              {syncing ? "Syncing..." : "Sync Repository"}
            </button>
          </form>
        </div>
      ) : (
        <div
          data-tour="pr-list"
          className="rounded-3xl border overflow-hidden"
          style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
        >
          <div
            className="px-6 py-4 border-b flex flex-wrap items-center justify-between gap-2"
            style={{ borderColor: "var(--border-ghost)" }}
          >
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-base font-bold">Pull Requests</h2>
              <span
                className="text-xs font-mono px-2.5 py-1 rounded-md"
                style={{ background: "var(--surface-1)", color: "var(--text-secondary)" }}
              >
                {filtered.length}
              </span>
            </div>
            <span className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>
              Click any PR to inspect line-level diffs &amp; fixes
            </span>
          </div>

          <div className="divide-y" style={{ borderColor: "var(--border-ghost)" }}>
            {filtered.map((pr) => (
              <div
                key={pr.id}
                onClick={() => onSelectPR(pr)}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-black/[0.02] transition-colors cursor-pointer"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold" style={{ color: "var(--text-muted)" }}>
                      #{pr.number}
                    </span>
                    <span className="font-semibold text-sm truncate">{pr.title}</span>
                    <span
                      className="text-[11px] font-mono px-2.5 py-1 rounded-md inline-flex items-center gap-1.5 font-medium"
                      style={{
                        background:
                          pr.status === "merged"
                            ? "var(--lavender)"
                            : pr.status === "open"
                            ? "var(--mint)"
                            : "var(--surface-1)",
                        color: "var(--ink)",
                      }}
                    >
                      {pr.status === "merged" ? (
                        <GitMerge className="w-3 h-3" />
                      ) : (
                        <GitPullRequest className="w-3 h-3" />
                      )}
                      <span>{pr.status}</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono" style={{ color: "var(--text-muted)" }}>
                    <span>@{pr.author}</span>
                    <span>·</span>
                    <span>
                      {pr.headBranch} → {pr.baseBranch}
                    </span>
                    <span>·</span>
                    <span>{formatDateTime(pr.analyzedAt)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {pr.labels.map((label) => (
                    <span
                      key={label}
                      className="text-[11px] font-mono px-2.5 py-1 rounded-md border"
                      style={{ borderColor: "var(--border-default)", background: "var(--canvas)" }}
                    >
                      {label}
                    </span>
                  ))}
                  {pr.totalFindings > 0 ? (
                    <span
                      className="text-xs font-mono font-semibold px-3 py-1 rounded-md inline-flex items-center gap-1.5"
                      style={{
                        background: pr.hasBugs || pr.criticalCount > 0 ? "var(--danger-bg)" : "var(--warning-bg)",
                        color: pr.hasBugs || pr.criticalCount > 0 ? "var(--danger)" : "var(--warning)",
                      }}
                    >
                      <Bug className="w-3.5 h-3.5" />
                      <span>
                        {pr.totalFindings} finding{pr.totalFindings > 1 ? "s" : ""}
                      </span>
                    </span>
                  ) : (
                    <span
                      className="text-xs font-mono font-semibold px-3 py-1 rounded-md inline-flex items-center gap-1.5"
                      style={{ background: "var(--success-bg)", color: "var(--success)" }}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Clean</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
