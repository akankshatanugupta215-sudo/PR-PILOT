"use client";

import React, { useState } from "react";
import {
  GitPullRequest,
  AlertCircle,
  FileCode,
  ArrowRight,
  GitMerge,
} from "lucide-react";
import { PullRequest } from "@/types";
import { formatDateTime, formatRelativeTime } from "@/lib/utils";

interface PRListTableProps {
  pullRequests: PullRequest[];
  onSelectPR: (pr: PullRequest) => void;
  searchQuery: string;
}

export function PRListTable({ pullRequests, onSelectPR, searchQuery }: PRListTableProps) {
  const [statusFilter, setStatusFilter] = useState<"all" | "bugs_only" | "open" | "merged">("all");

  const filteredPRs = pullRequests.filter((pr) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      pr.title.toLowerCase().includes(q) ||
      pr.author.toLowerCase().includes(q) ||
      pr.number.toString().includes(q) ||
      pr.headBranch.toLowerCase().includes(q) ||
      pr.labels.some((l) => l.toLowerCase().includes(q)) ||
      pr.findings.some(
        (f) =>
          f.filename.toLowerCase().includes(q) ||
          `l${f.line}`.includes(q) ||
          f.explanation.toLowerCase().includes(q)
      );
    if (!matchesSearch) return false;
    if (statusFilter === "bugs_only") return pr.hasBugs;
    if (statusFilter === "open") return pr.status === "open";
    if (statusFilter === "merged") return pr.status === "merged";
    return true;
  });

  const getLabelStyle = (label: string): React.CSSProperties => {
    const base: React.CSSProperties = {
      fontFamily: "var(--font-mono)",
      fontSize: "10px",
      padding: "1px 6px",
      borderRadius: "var(--radius-sm)",
      border: "1px solid",
    };
    switch (label) {
      case "bug":        return { ...base, background: "var(--danger-bg)", color: "var(--danger)", borderColor: "var(--danger-border)" };
      case "critical":   return { ...base, background: "var(--danger-bg)", color: "var(--danger)", borderColor: "var(--danger-border)" };
      case "security":   return { ...base, background: "var(--warning-bg)", color: "var(--warning)", borderColor: "var(--warning-border)" };
      case "enhancement":return { ...base, background: "var(--info-bg)", color: "var(--info)", borderColor: "var(--info-border)" };
      case "ui-fix":     return { ...base, background: "var(--info-bg)", color: "var(--info)", borderColor: "var(--info-border)" };
      case "tests":      return { ...base, background: "var(--success-bg)", color: "var(--success)", borderColor: "var(--success-border)" };
      default:           return { ...base, background: "var(--surface-1)", color: "var(--text-secondary)", borderColor: "var(--border-default)" };
    }
  };

  const filterButtons: { id: "all" | "bugs_only" | "open" | "merged"; label: string }[] = [
    { id: "all", label: "All" },
    { id: "bugs_only", label: `Bugs (${pullRequests.filter((p) => p.hasBugs).length})` },
    { id: "open", label: `Open (${pullRequests.filter((p) => p.status === "open").length})` },
    { id: "merged", label: `Merged (${pullRequests.filter((p) => p.status === "merged").length})` },
  ];

  return (
    <div className="space-y-3">
      {/* Sub-header Filter Bar */}
      <div
        className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{
          background: "var(--surface-0)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-md)",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <div className="flex items-center gap-2">
          <GitPullRequest className="w-4 h-4" style={{ color: "var(--text-secondary)" }} />
          <span className="text-xs font-semibold tracking-tight" style={{ color: "var(--text-primary)" }}>
            Pull Requests
          </span>
          <span className="text-[11px]" style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
            ({filteredPRs.length})
          </span>
        </div>

        <div className="flex items-center gap-1 text-xs" style={{ fontFamily: "var(--font-mono)" }}>
          {filterButtons.map((btn) => {
            const isActive = statusFilter === btn.id;
            return (
              <button
                key={btn.id}
                onClick={() => setStatusFilter(btn.id)}
                className="px-2.5 py-1 transition-colors"
                style={{
                  borderRadius: "var(--radius-md)",
                  background: isActive ? "var(--surface-2)" : "transparent",
                  color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                  border: isActive ? "1px solid var(--border-strong)" : "1px solid transparent",
                  fontWeight: isActive ? 500 : 400,
                }}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Individual PR Cards */}
      <div className="space-y-2.5">
        {filteredPRs.length === 0 ? (
          <div
            className="p-12 text-center text-xs"
            style={{
              background: "var(--surface-0)",
              border: "1px solid var(--border-default)",
              borderRadius: "var(--radius-md)",
              fontFamily: "var(--font-mono)",
              color: "var(--text-muted)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            No pull requests match the selected criteria.
          </div>
        ) : (
          filteredPRs.map((pr) => {
            const bugFindings = pr.findings.filter((f) => f.category === "bug" || f.severity === "critical");
            return (
              <div
                key={pr.id}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-all"
                style={{
                  background: "var(--surface-0)",
                  border: "1px solid var(--border-default)",
                  borderRadius: "var(--radius-md)",
                  boxShadow: "var(--shadow-card)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border-strong)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--shadow-card-hover)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border-default)";
                  (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--shadow-card)";
                }}
              >
                {/* Left */}
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="mt-1 shrink-0">
                    {pr.status === "merged" ? (
                      <GitMerge className="w-4 h-4" style={{ color: "var(--info)" }} />
                    ) : (
                      <GitPullRequest className="w-4 h-4" style={{ color: "var(--success)" }} />
                    )}
                  </div>

                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs" style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
                        #{pr.number}
                      </span>
                      <button
                        onClick={() => onSelectPR(pr)}
                        className="text-sm font-medium text-left truncate max-w-xl transition-colors"
                        style={{
                          fontFamily: "var(--font-display)",
                          color: "var(--text-primary)",
                          letterSpacing: "-0.02em",
                          fontWeight: 600,
                        }}
                        onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "var(--accent)")}
                        onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "var(--text-primary)")}
                      >
                        {pr.title}
                      </button>
                      {pr.status === "merged" ? (
                        <span
                          className="text-[10px] font-medium px-2 py-0.5"
                          style={{
                            fontFamily: "var(--font-mono)",
                            background: "var(--purple-bg)",
                            color: "var(--purple)",
                            border: "1px solid var(--purple-border)",
                            borderRadius: "var(--radius-sm)",
                          }}
                        >
                          merged
                        </span>
                      ) : (
                        <span
                          className="text-[10px] font-medium px-2 py-0.5"
                          style={{
                            fontFamily: "var(--font-mono)",
                            background: "var(--info-bg)",
                            color: "var(--info)",
                            border: "1px solid var(--info-border)",
                            borderRadius: "var(--radius-sm)",
                          }}
                        >
                          open
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
                      <span>
                        by{" "}
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--text-secondary)" }}>
                          @{pr.author}
                        </span>
                      </span>
                      <span style={{ color: "var(--border-strong)" }}>·</span>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--text-muted)" }}>
                        {pr.headBranch} → {pr.baseBranch}
                      </span>
                      <span style={{ color: "var(--border-strong)" }}>·</span>
                      <span
                        style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--text-muted)" }}
                        title={formatDateTime(pr.analyzedAt)}
                      >
                        {formatRelativeTime(pr.analyzedAt)}
                      </span>
                    </div>

                    {/* Bug Findings */}
                    {pr.hasBugs && (
                      <div className="pt-1.5 flex flex-wrap items-center gap-1.5">
                        <span
                          className="text-[11px] font-medium flex items-center gap-1"
                          style={{ fontFamily: "var(--font-mono)", color: "var(--danger)" }}
                        >
                          <AlertCircle className="w-3 h-3" />
                          Bug detected:
                        </span>
                        {bugFindings.map((bug) => (
                          <span
                            key={bug.id}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5"
                            style={{
                              fontFamily: "var(--font-mono)",
                              fontSize: "11px",
                              background: "var(--danger-bg)",
                              border: "1px solid var(--danger-border)",
                              color: "var(--danger)",
                              borderRadius: "var(--radius-sm)",
                            }}
                          >
                            <FileCode className="w-3 h-3" />
                            <span style={{ color: "var(--text-secondary)" }}>{bug.filename.split("/").pop()}</span>
                            <span className="font-bold">:L{bug.line}</span>
                            <span style={{ fontSize: "9px", fontWeight: 700, opacity: 0.7 }}>
                              [{bug.severity}]
                            </span>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Labels */}
                    <div className="pt-1 flex flex-wrap items-center gap-1">
                      {pr.labels.map((label) => (
                        <span key={label} style={getLabelStyle(label)}>
                          {label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right */}
                <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                  <div className="text-right hidden sm:block" style={{ fontFamily: "var(--font-mono)", fontSize: "12px" }}>
                    <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>{pr.totalFindings} findings</span>
                    {pr.criticalCount > 0 && (
                      <span className="block text-[10px] font-medium" style={{ color: "var(--danger)" }}>
                        {pr.criticalCount} critical
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => onSelectPR(pr)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-all"
                    style={{
                      fontFamily: "var(--font-mono)",
                      background: "var(--accent)",
                      border: "1px solid var(--accent)",
                      color: "#ffffff",
                      borderRadius: "var(--radius-md)",
                      boxShadow: "0 1px 3px rgba(79, 70, 229, 0.28)",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.background = "var(--accent-hover)";
                      (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 3px 8px rgba(79, 70, 229, 0.40)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.background = "var(--accent)";
                      (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 1px 3px rgba(79, 70, 229, 0.28)";
                    }}
                  >
                    <span>View Diffs</span>
                    <ArrowRight className="w-3.5 h-3.5" style={{ color: "rgba(255, 255, 255, 0.85)" }} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
