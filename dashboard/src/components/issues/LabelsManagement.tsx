"use client";

import React, { useState } from "react";
import { PullRequest, LabelCategory } from "@/types";
import { Tag, ArrowUpDown, ArrowRight } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

interface LabelsManagementProps {
  pullRequests: PullRequest[];
  labelCategories: LabelCategory[];
  onSelectPR: (pr: PullRequest) => void;
}

export function LabelsManagement({ pullRequests, labelCategories, onSelectPR }: LabelsManagementProps) {
  const [selectedLabel, setSelectedLabel] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"severity" | "line" | "filename" | "date">("severity");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const allIssues = pullRequests.flatMap((pr) =>
    pr.findings.map((finding) => ({
      ...finding,
      prNumber: pr.number,
      prTitle: pr.title,
      parentPR: pr,
    }))
  );

  const liveLabelCounts = labelCategories.map((cat) => {
    const count = allIssues.filter(
      (issue) =>
        issue.assignedLabels.includes(cat.name) ||
        issue.category === cat.name ||
        (cat.name === "critical" && issue.severity === "critical")
    ).length;
    return { ...cat, count };
  });

  const filteredIssues = allIssues.filter((issue) => {
    if (selectedLabel === "all") return true;
    return (
      issue.assignedLabels.includes(selectedLabel) ||
      issue.category === selectedLabel ||
      (selectedLabel === "critical" && issue.severity === "critical")
    );
  });

  const severityRank: Record<string, number> = { critical: 5, high: 4, medium: 3, low: 2, info: 1 };

  const sortedIssues = [...filteredIssues].sort((a, b) => {
    let cmp = 0;
    if (sortBy === "severity") cmp = (severityRank[b.severity] || 0) - (severityRank[a.severity] || 0);
    else if (sortBy === "line") cmp = a.line - b.line;
    else if (sortBy === "filename") cmp = a.filename.localeCompare(b.filename);
    else if (sortBy === "date") cmp = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    return sortDirection === "asc" ? -cmp : cmp;
  });

  const getSeverityStyle = (severity: string): React.CSSProperties => {
    const base: React.CSSProperties = {
      fontFamily: "var(--font-mono)",
      fontSize: "10px",
      textTransform: "uppercase",
      fontWeight: 500,
      padding: "1px 6px",
      borderRadius: "var(--radius-sm)",
      border: "1px solid",
    };
    switch (severity) {
      case "critical":
      case "high":
        return { ...base, background: "var(--danger-bg)", color: "var(--danger)", borderColor: "var(--danger-border)" };
      case "medium":
        return { ...base, background: "var(--warning-bg)", color: "var(--warning)", borderColor: "var(--warning-border)" };
      case "low":
        return { ...base, background: "var(--info-bg)", color: "var(--info)", borderColor: "var(--info-border)" };
      default:
        return { ...base, background: "var(--surface-1)", color: "var(--text-muted)", borderColor: "var(--border-default)" };
    }
  };

  return (
    <div className="space-y-4">
      {/* Category Pills Header */}
      <div
        className="p-4 space-y-3"
        style={{
          background: "var(--surface-0)",
          border: "1px solid var(--border-ghost)",
          borderRadius: "var(--radius-md)",
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4" style={{ color: "var(--text-secondary)" }} />
            <h2
              className="text-xs font-semibold uppercase tracking-widest"
              style={{ fontFamily: "var(--font-mono)", color: "var(--text-primary)" }}
            >
              Issue Categories &amp; Labels Hub
            </h2>
          </div>
          <span
            className="text-xs"
            style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}
          >
            {allIssues.length} issues indexed
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <button
            onClick={() => setSelectedLabel("all")}
            className="px-2.5 py-1 text-xs font-medium transition-colors"
            style={{
              fontFamily: "var(--font-mono)",
              borderRadius: "var(--radius-md)",
              background: selectedLabel === "all" ? "var(--surface-2)" : "transparent",
              color: selectedLabel === "all" ? "var(--text-primary)" : "var(--text-secondary)",
              border: selectedLabel === "all" ? "1px solid var(--border-strong)" : "1px solid transparent",
            }}
          >
            all ({allIssues.length})
          </button>
          {liveLabelCounts.map((cat) => {
            const isSelected = selectedLabel === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => setSelectedLabel(cat.name)}
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium transition-colors"
                style={{
                  fontFamily: "var(--font-mono)",
                  borderRadius: "var(--radius-md)",
                  background: isSelected ? "var(--surface-2)" : "var(--surface-0)",
                  color: isSelected ? "var(--text-primary)" : "var(--text-secondary)",
                  border: isSelected
                    ? "1px solid var(--border-strong)"
                    : "1px solid var(--border-ghost)",
                }}
              >
                <span>{cat.name}</span>
                <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                  ({cat.count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sorting bar & Issue Table */}
      <div
        className="overflow-hidden"
        style={{
          background: "var(--canvas)",
          border: "1px solid var(--border-ghost)",
          borderRadius: "var(--radius-md)",
        }}
      >
        <div
          className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
          style={{
            background: "var(--surface-0)",
            borderBottom: "1px solid var(--border-ghost)",
            fontFamily: "var(--font-mono)",
          }}
        >
          <div style={{ color: "var(--text-secondary)" }}>
            Showing{" "}
            <strong style={{ color: "var(--text-primary)" }}>{sortedIssues.length}</strong>{" "}
            findings in{" "}
            <span style={{ color: "var(--text-primary)" }}>#{selectedLabel}</span>
          </div>
          <div className="flex items-center gap-2">
            <span style={{ color: "var(--text-muted)" }}>Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "severity" | "line" | "filename" | "date")}
              className="px-2 py-1 focus:outline-none"
              style={{
                background: "var(--surface-1)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-sm)",
                color: "var(--text-secondary)",
                fontFamily: "var(--font-mono)",
                fontSize: "11px",
              }}
            >
              <option value="severity">Severity</option>
              <option value="line">Line Number</option>
              <option value="filename">File Name</option>
              <option value="date">Date</option>
            </select>
            <button
              onClick={() => setSortDirection(sortDirection === "asc" ? "desc" : "asc")}
              className="p-1 transition-colors"
              title="Toggle Sort Order"
              style={{
                background: "var(--surface-1)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-sm)",
                color: "var(--text-secondary)",
              }}
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Issue Rows */}
        <div>
          {sortedIssues.length === 0 ? (
            <div
              className="p-8 text-center text-xs"
              style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}
            >
              No issues matching label &quot;{selectedLabel}&quot;.
            </div>
          ) : (
            sortedIssues.map((issue, idx) => (
              <div
                key={issue.id}
                className="p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs transition-colors"
                style={{ borderTop: idx === 0 ? "none" : "1px solid var(--border-ghost)" }}
                onMouseEnter={(e) =>
                  ((e.currentTarget as HTMLDivElement).style.background = "var(--surface-0)")
                }
                onMouseLeave={(e) =>
                  ((e.currentTarget as HTMLDivElement).style.background = "transparent")
                }
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div
                    className="flex flex-wrap items-center gap-2"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    <span style={{ color: "var(--text-muted)" }}>#{issue.prNumber}</span>
                    <span style={getSeverityStyle(issue.severity)}>{issue.severity}</span>
                    <span className="font-medium" style={{ color: "var(--text-primary)" }}>
                      {issue.filename}
                    </span>
                    <span className="font-bold" style={{ color: "var(--accent)" }}>
                      :L{issue.line}
                    </span>
                  </div>
                  <p
                    className="line-clamp-2 leading-relaxed"
                    style={{ fontFamily: "var(--font-body)", color: "var(--text-secondary)" }}
                  >
                    {issue.explanation}
                  </p>
                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                    {issue.assignedLabels.map((lbl) => (
                      <span
                        key={lbl}
                        className="text-[10px] px-1.5"
                        style={{
                          fontFamily: "var(--font-mono)",
                          background: "var(--surface-1)",
                          color: "var(--text-secondary)",
                          border: "1px solid var(--border-default)",
                          borderRadius: "var(--radius-sm)",
                        }}
                      >
                        {lbl}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-3 self-end md:self-center">
                  <span
                    className="text-[11px] hidden sm:inline"
                    style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}
                  >
                    {formatDateTime(issue.createdAt)}
                  </span>
                  <button
                    onClick={() => onSelectPR(issue.parentPR)}
                    className="px-2.5 py-1 text-xs flex items-center gap-1 transition-colors"
                    style={{
                      fontFamily: "var(--font-mono)",
                      background: "var(--surface-1)",
                      border: "1px solid var(--border-default)",
                      color: "var(--text-secondary)",
                      borderRadius: "var(--radius-md)",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--accent-border)";
                      (e.currentTarget as HTMLButtonElement).style.color = "var(--accent)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border-default)";
                      (e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)";
                    }}
                  >
                    <span>Diff</span>
                    <ArrowRight className="w-3 h-3" style={{ color: "var(--text-muted)" }} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
