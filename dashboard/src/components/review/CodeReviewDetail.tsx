"use client";

import React, { useEffect, useState } from "react";
import { PullRequest } from "@/types";
import { InlineCommentCard } from "./InlineCommentCard";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileCode2,
  Layers,
  Terminal,
} from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import { FormattedText } from "@/components/ui/FormattedText";

interface CodeReviewDetailProps {
  pr: PullRequest;
  allPullRequests?: PullRequest[];
  onSelectPR?: (pr: PullRequest) => void;
  onBack: () => void;
}

export function CodeReviewDetail({
  pr,
  allPullRequests = [],
  onSelectPR,
  onBack,
}: CodeReviewDetailProps) {
  const [activeTab, setActiveTab] = useState<"comments" | "diffs">("comments");
  // "__ALL__" shows every finding across all files in the PR so nothing is hidden!
  const [selectedFile, setSelectedFile] = useState<string>("__ALL__");

  useEffect(() => {
    setSelectedFile("__ALL__");
  }, [pr.number]);

  const fileFindings =
    selectedFile === "__ALL__"
      ? pr.findings
      : pr.findings.filter((f) => f.filename === selectedFile);

  const activeFileObj =
    selectedFile === "__ALL__"
      ? pr.filesChanged[0]
      : pr.filesChanged.find((f) => f.filename === selectedFile);

  const prsWithFindings = allPullRequests.filter((item) => item.totalFindings > 0);
  const totalFindingsAllPRs = allPullRequests.reduce((acc, item) => acc + item.totalFindings, 0);

  const renderPatchLines = (patch: string | undefined) => {
    if (!patch) {
      return (
        <div className="p-6 text-xs font-mono" style={{ color: "var(--text-muted)" }}>
          No unified diff patch available for this file (binary or oversized diff).
        </div>
      );
    }

    const lines = patch.split("\n");
    let rightLine = 0;

    return (
      <div className="font-mono text-xs overflow-x-auto divide-y" style={{ borderColor: "var(--border-ghost)" }}>
        {lines.map((raw, idx) => {
          const hunk = raw.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
          if (hunk) {
            rightLine = parseInt(hunk[1], 10);
            return (
              <div
                key={idx}
                className="px-4 py-2 text-[11px] font-semibold"
                style={{ background: "var(--lavender)", color: "var(--lavender-ink)" }}
              >
                {raw}
              </div>
            );
          }

          const isAdd = raw.startsWith("+") && !raw.startsWith("+++");
          const isDel = raw.startsWith("-") && !raw.startsWith("---");
          const lineNum = isDel ? null : rightLine;
          if (!isDel && !raw.startsWith("\\")) {
            rightLine += 1;
          }

          const matchingFindings = lineNum
            ? pr.findings.filter(
                (f) => f.filename === (activeFileObj?.filename || "") && f.line === lineNum
              )
            : [];

          return (
            <React.Fragment key={idx}>
              <div
                className="flex items-stretch"
                style={{
                  background: isAdd
                    ? "rgba(185, 245, 201, 0.35)"
                    : isDel
                    ? "rgba(255, 229, 233, 0.45)"
                    : "var(--surface-0)",
                }}
              >
                <span
                  className="w-12 shrink-0 px-2 py-1 text-right select-none border-r"
                  style={{ color: "var(--text-muted)", borderColor: "var(--border-ghost)" }}
                >
                  {lineNum ?? ""}
                </span>
                <pre className="px-3 py-1 whitespace-pre overflow-x-auto flex-1">{raw}</pre>
              </div>
              {matchingFindings.length > 0 && (
                <div className="px-4 py-2" style={{ background: "var(--canvas)" }}>
                  {matchingFindings.map((f) => (
                    <InlineCommentCard key={f.id} finding={f} prNumber={pr.number} />
                  ))}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* PR Switcher Strip when multiple PRs have findings */}
      {allPullRequests.length > 1 && onSelectPR && (
        <div
          className="rounded-2xl border p-3.5 flex flex-wrap items-center gap-2.5"
          style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
        >
          <span className="text-xs font-mono font-semibold px-2" style={{ color: "var(--text-secondary)" }}>
            Switch PR ({totalFindingsAllPRs} total findings across {prsWithFindings.length} PRs):
          </span>
          {allPullRequests.map((item) => {
            const active = item.number === pr.number;
            return (
              <button
                key={item.id}
                onClick={() => onSelectPR(item)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition-colors"
                style={{
                  background: active ? "var(--ink)" : "var(--canvas)",
                  color: active ? "#ffffff" : "var(--text-primary)",
                  borderColor: "var(--border-default)",
                }}
              >
                <span>#{item.number}</span>
                {item.totalFindings > 0 && (
                  <span
                    className="px-1.5 py-0.5 rounded text-[10px] font-bold"
                    style={{
                      background: active ? "var(--lime)" : "var(--danger-bg)",
                      color: active ? "var(--ink)" : "var(--danger)",
                    }}
                  >
                    {item.totalFindings}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Header Card */}
      <div
        className="rounded-3xl border p-6 space-y-4"
        style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-mono font-semibold px-4 py-2 rounded-full border cursor-pointer"
            style={{ background: "var(--canvas)", borderColor: "var(--border-default)" }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Overview</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono" style={{ color: "var(--text-muted)" }}>
            <span>commit</span>
            <code className="px-3 py-1 rounded-md" style={{ background: "var(--surface-1)", color: "var(--ink)" }}>
              {pr.headSha.slice(0, 10)}
            </code>
            {pr.htmlUrl && (
              <a
                href={pr.htmlUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-semibold"
                style={{ background: "var(--ink)", color: "#ffffff" }}
              >
                <span>GitHub</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-sm font-bold" style={{ color: "var(--text-muted)" }}>
              #{pr.number}
            </span>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">{pr.title}</h1>
            <span
              className="text-xs font-mono px-3 py-1 rounded-md font-semibold"
              style={{
                background: pr.status === "merged" ? "var(--lavender)" : pr.status === "open" ? "var(--mint)" : "var(--surface-1)",
                color: "var(--ink)",
              }}
            >
              {pr.status}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono" style={{ color: "var(--text-secondary)" }}>
            <span>@{pr.author}</span>
            <span>·</span>
            <span>
              {pr.headBranch} → {pr.baseBranch}
            </span>
            <span>·</span>
            <span>Analyzed: {formatDateTime(pr.analyzedAt)}</span>
          </div>
        </div>

        {/* AI Summary + Heuristic Warnings */}
        <div
          className="p-4 rounded-2xl border space-y-2.5"
          style={{ background: "var(--canvas)", borderColor: "var(--border-ghost)" }}
        >
          <div className="flex items-center gap-2 text-xs font-mono font-bold">
            <Terminal className="w-3.5 h-3.5" />
            <span>PRPilot Review Summary (What this PR does &amp; key risk)</span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            <FormattedText text={pr.summary} />
          </p>
          {pr.testWarning && (
            <div
              className="flex items-start gap-2 text-xs font-mono px-3.5 py-2.5 rounded-xl"
              style={{ background: "var(--warning-bg)", color: "var(--warning)" }}
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{pr.testWarning}</span>
            </div>
          )}
          {pr.docsWarning && (
            <div
              className="flex items-start gap-2 text-xs font-mono px-3.5 py-2.5 rounded-xl"
              style={{ background: "var(--warning-bg)", color: "var(--warning)" }}
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{pr.docsWarning}</span>
            </div>
          )}
        </div>
      </div>

      {/* Workbench Split: File Tree + Findings / Unified Diff */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div
          className="lg:col-span-4 rounded-3xl border p-4 space-y-2 self-start"
          style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
        >
          <div className="px-2 py-1 text-xs font-mono font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
            Changed Files ({pr.filesChanged.length})
          </div>

          <button
            onClick={() => setSelectedFile("__ALL__")}
            className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-mono flex items-center justify-between gap-2 transition-colors cursor-pointer"
            style={{
              background: selectedFile === "__ALL__" ? "var(--ink)" : "var(--canvas)",
              color: selectedFile === "__ALL__" ? "#ffffff" : "var(--text-primary)",
            }}
          >
            <span>All Findings in PR #{pr.number}</span>
            <span
              className="text-[11px] px-2 py-0.5 rounded-md font-bold"
              style={{
                background: selectedFile === "__ALL__" ? "var(--lime)" : "var(--surface-1)",
                color: "var(--ink)",
              }}
            >
              {pr.findings.length}
            </span>
          </button>

          <div className="space-y-1 pt-1">
            {pr.filesChanged.map((file) => {
              const active = file.filename === selectedFile;
              const count = pr.findings.filter((f) => f.filename === file.filename).length;
              return (
                <button
                  key={file.filename}
                  onClick={() => setSelectedFile(file.filename)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-mono flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  style={{
                    background: active ? "var(--ink)" : "transparent",
                    color: active ? "#ffffff" : "var(--text-primary)",
                  }}
                >
                  <span className="flex items-center gap-2 truncate">
                    <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{file.filename}</span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] opacity-75">
                      +{file.additions}/-{file.deletions}
                    </span>
                    {count > 0 && (
                      <span
                        className="text-[11px] px-2 py-0.5 rounded-md font-bold"
                        style={{ background: "var(--lime)", color: "var(--ink)" }}
                      >
                        {count}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="lg:col-span-8 rounded-3xl border overflow-hidden"
          style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
        >
          <div
            className="px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-3"
            style={{ borderColor: "var(--border-ghost)" }}
          >
            <div className="font-mono text-xs font-bold truncate">
              {selectedFile === "__ALL__" ? `All Changed Files (${pr.findings.length} finding(s))` : selectedFile}
            </div>
            <div
              className="flex items-center gap-1.5 p-1.5 rounded-full border"
              style={{ background: "var(--canvas)", borderColor: "var(--border-default)" }}
            >
              <button
                onClick={() => setActiveTab("comments")}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer"
                style={{
                  background: activeTab === "comments" ? "var(--ink)" : "transparent",
                  color: activeTab === "comments" ? "#ffffff" : "var(--text-secondary)",
                }}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Line Suggestions ({fileFindings.length})</span>
              </button>
              <button
                onClick={() => setActiveTab("diffs")}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer"
                style={{
                  background: activeTab === "diffs" ? "var(--ink)" : "transparent",
                  color: activeTab === "diffs" ? "#ffffff" : "var(--text-secondary)",
                }}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Unified Diff Patch</span>
              </button>
            </div>
          </div>

          {activeTab === "comments" ? (
            <div className="p-5">
              {fileFindings.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 mx-auto" style={{ color: "var(--success)" }} />
                  <p className="text-sm font-semibold">
                    No issues flagged in {selectedFile === "__ALL__" ? `PR #${pr.number}` : selectedFile}
                  </p>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    Switch to &ldquo;Unified Diff Patch&rdquo; to inspect the raw changed lines, or select another PR above.
                  </p>
                </div>
              ) : (
                fileFindings.map((f) => <InlineCommentCard key={f.id} finding={f} prNumber={pr.number} />)
              )}
            </div>
          ) : (
            renderPatchLines(activeFileObj?.patch)
          )}
        </div>
      </div>
    </div>
  );
}
