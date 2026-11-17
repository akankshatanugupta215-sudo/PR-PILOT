"use client";

import React, { useState } from "react";
import { PullRequest } from "@/types";
import { InlineCommentCard } from "./InlineCommentCard";
import { StyleLintReport } from "./StyleLintReport";
import {
  ArrowLeft,
  CheckCircle2,
  Terminal,
  Layers,
  Sliders,
  Code2,
} from "lucide-react";
import { formatDateTime } from "@/lib/utils";

interface CodeReviewDetailProps {
  pr: PullRequest;
  onBack: () => void;
}

export function CodeReviewDetail({ pr, onBack }: CodeReviewDetailProps) {
  const [activeTab, setActiveTab] = useState<"comments" | "diffs" | "style">("comments");
  const [selectedFile, setSelectedFile] = useState<string>(
    pr.filesChanged[0]?.filename || pr.findings[0]?.filename || ""
  );

  const fileFindings = pr.findings.filter((f) => f.filename === selectedFile);
  const activeFileObj = pr.filesChanged.find((f) => f.filename === selectedFile);

  const tabs = [
    { id: "comments" as const, label: `Inline Review Comments (${pr.findings.length})`, icon: <Code2 className="w-3.5 h-3.5" /> },
    { id: "diffs" as const, label: "Patch Hunk", icon: <Layers className="w-3.5 h-3.5" /> },
    { id: "style" as const, label: "Style & Linting", icon: <Sliders className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div
        className="p-4 space-y-3"
        style={{
          background: "var(--surface-0)",
          border: "1px solid var(--border-ghost)",
          borderRadius: "var(--radius-md)",
        }}
      >
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs transition-colors"
            style={{ fontFamily: "var(--font-mono)", color: "var(--text-secondary)" }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLButtonElement).style.color = "var(--text-primary)")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)")
            }
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to PR Feed
          </button>
          <div
            className="text-xs"
            style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}
          >
            commit{" "}
            <code
              className="px-1.5 py-0.5"
              style={{
                background: "var(--surface-2)",
                color: "var(--text-code)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              {pr.headSha}
            </code>
          </div>
        </div>

        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2"
          style={{ borderTop: "1px solid var(--border-ghost)" }}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  color: "var(--text-muted)",
                  fontWeight: 700,
                }}
              >
                #{pr.number}
              </span>
              <h1
                className="text-base font-semibold"
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--text-primary)",
                  letterSpacing: "-0.022em",
                }}
              >
                {pr.title}
              </h1>
              {pr.status === "merged" ? (
                <span
                  className="text-[10px] font-medium px-1.5"
                  style={{
                    fontFamily: "var(--font-mono)",
                    background: "var(--info-bg)",
                    color: "var(--info)",
                    border: "1px solid var(--info-border)",
                    borderRadius: "var(--radius-sm)",
                  }}
                >
                  merged
                </span>
              ) : (
                <span
                  className="text-[10px] font-medium px-1.5"
                  style={{
                    fontFamily: "var(--font-mono)",
                    background: "var(--success-bg)",
                    color: "var(--success)",
                    border: "1px solid var(--success-border)",
                    borderRadius: "var(--radius-sm)",
                  }}
                >
                  open
                </span>
              )}
            </div>
            <div
              className="flex flex-wrap items-center gap-2 text-xs"
              style={{ fontFamily: "var(--font-mono)", color: "var(--text-secondary)" }}
            >
              <span>@{pr.author}</span>
              <span style={{ color: "var(--border-strong)" }}>·</span>
              <span>{pr.headBranch}</span>
              <span>into</span>
              <span>{pr.baseBranch}</span>
              <span style={{ color: "var(--border-strong)" }}>·</span>
              <span style={{ color: "var(--text-muted)" }}>{formatDateTime(pr.analyzedAt)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs" style={{ fontFamily: "var(--font-mono)" }}>
            {pr.hasBugs && (
              <span
                className="px-2 py-1 font-medium"
                style={{
                  background: "var(--danger-bg)",
                  border: "1px solid var(--danger-border)",
                  color: "var(--danger)",
                  borderRadius: "var(--radius-sm)",
                }}
              >
                {pr.bugCount} bugs flagged
              </span>
            )}
            <span
              className="px-2 py-1"
              style={{
                background: "var(--surface-1)",
                border: "1px solid var(--border-default)",
                color: "var(--text-secondary)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              {pr.totalFindings} findings
            </span>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div
        className="p-4 space-y-2"
        style={{
          background: "var(--surface-0)",
          border: "1px solid var(--border-ghost)",
          borderRadius: "var(--radius-md)",
        }}
      >
        <div
          className="text-xs font-semibold flex items-center gap-1.5"
          style={{ fontFamily: "var(--font-mono)", color: "var(--text-secondary)" }}
        >
          <Terminal className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
          PRPilot Analysis Summary
        </div>
        <p
          className="text-xs leading-relaxed"
          style={{ fontFamily: "var(--font-body)", color: "var(--text-secondary)" }}
        >
          {pr.summary}
        </p>
        {pr.testWarning && (
          <div
            className="p-2.5 text-xs"
            style={{
              background: "var(--warning-bg)",
              border: "1px solid var(--warning-border)",
              color: "var(--warning)",
              borderRadius: "var(--radius-sm)",
              fontFamily: "var(--font-mono)",
            }}
          >
            {pr.testWarning}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div
        className="flex items-center gap-1 text-xs"
        style={{ borderBottom: "1px solid var(--border-ghost)", fontFamily: "var(--font-mono)" }}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex items-center gap-1.5 px-3 py-2 transition-colors"
              style={{
                color: isActive ? "var(--accent)" : "var(--text-secondary)",
                borderBottom: isActive ? "2px solid var(--accent)" : "2px solid transparent",
                marginBottom: "-1px",
                fontWeight: isActive ? 500 : 400,
                background: "transparent",
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-start">
        {/* Changed Files */}
        <div
          className="lg:col-span-1 p-3 space-y-2"
          style={{
            border: "1px solid var(--border-ghost)",
            background: "var(--surface-0)",
            borderRadius: "var(--radius-md)",
          }}
        >
          <div
            className="text-[10px] uppercase tracking-widest font-semibold px-1"
            style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}
          >
            Changed Files ({pr.filesChanged.length})
          </div>
          <div className="space-y-0.5">
            {pr.filesChanged.map((file) => {
              const isSelected = selectedFile === file.filename;
              return (
                <button
                  key={file.filename}
                  onClick={() => setSelectedFile(file.filename)}
                  className="w-full text-left p-2 text-xs flex flex-col gap-0.5 transition-colors"
                  style={{
                    borderRadius: "var(--radius-md)",
                    background: isSelected ? "var(--surface-1)" : "transparent",
                    color: isSelected ? "var(--text-primary)" : "var(--text-secondary)",
                    borderLeft: isSelected
                      ? "2px solid var(--accent)"
                      : "2px solid transparent",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="truncate font-medium">
                      {file.filename.split("/").pop()}
                    </span>
                    {file.hasBugs && (
                      <span
                        className="text-[10px] font-medium"
                        style={{ color: "var(--danger)" }}
                      >
                        {file.bugLineNumbers.length} bug
                      </span>
                    )}
                  </div>
                  <div
                    className="flex items-center justify-between text-[10px]"
                    style={{ color: "var(--text-muted)" }}
                  >
                    <span className="truncate max-w-[130px]">{file.filename}</span>
                    <span style={{ color: "var(--success)" }}>+{file.additions}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3 space-y-3">
          {activeTab === "comments" && (
            <div>
              <div
                className="flex items-center justify-between pb-2 text-xs"
                style={{ fontFamily: "var(--font-mono)", color: "var(--text-secondary)" }}
              >
                <span>Comments on {selectedFile}</span>
                <span>{fileFindings.length} findings</span>
              </div>
              {fileFindings.length === 0 ? (
                <div
                  className="p-8 text-center text-xs"
                  style={{
                    border: "1px solid var(--border-ghost)",
                    background: "var(--surface-0)",
                    borderRadius: "var(--radius-md)",
                    fontFamily: "var(--font-mono)",
                    color: "var(--text-muted)",
                  }}
                >
                  <CheckCircle2
                    className="w-5 h-5 mx-auto mb-2 opacity-80"
                    style={{ color: "var(--success)" }}
                  />
                  No inline findings on {selectedFile}.
                </div>
              ) : (
                fileFindings.map((finding) => (
                  <InlineCommentCard key={finding.id} finding={finding} />
                ))
              )}
            </div>
          )}

          {activeTab === "diffs" && (
            <div
              className="overflow-hidden"
              style={{
                border: "1px solid var(--border-ghost)",
                background: "var(--canvas)",
                borderRadius: "var(--radius-md)",
              }}
            >
              <div
                className="px-3 py-2 text-xs"
                style={{
                  background: "var(--surface-0)",
                  borderBottom: "1px solid var(--border-ghost)",
                  fontFamily: "var(--font-mono)",
                  color: "var(--text-secondary)",
                }}
              >
                {selectedFile}
              </div>
              <div
                className="p-3 text-xs overflow-x-auto"
                style={{ color: "var(--text-secondary)" }}
              >
                {activeFileObj?.patch ? (
                  <pre
                    className="whitespace-pre-wrap leading-relaxed"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {activeFileObj.patch.split("\n").map((line, idx) => {
                      const isAddition = line.startsWith("+");
                      const isDeletion = line.startsWith("-");
                      const isHunk = line.startsWith("@@");

                      let lineStyle: React.CSSProperties = { padding: "1px 8px", display: "block" };
                      if (isAddition) {
                        lineStyle = {
                          ...lineStyle,
                          background: "color-mix(in srgb, var(--success-bg) 50%, transparent)",
                          color: "var(--success)",
                          borderLeft: "3px solid var(--success)",
                        };
                      } else if (isDeletion) {
                        lineStyle = {
                          ...lineStyle,
                          background: "color-mix(in srgb, var(--danger-bg) 50%, transparent)",
                          color: "var(--danger)",
                          borderLeft: "3px solid var(--danger)",
                          textDecoration: "line-through",
                        };
                      } else if (isHunk) {
                        lineStyle = {
                          ...lineStyle,
                          background: "var(--surface-1)",
                          color: "var(--text-muted)",
                        };
                      }

                      return (
                        <span key={idx} style={lineStyle}>
                          {line}
                        </span>
                      );
                    })}
                  </pre>
                ) : (
                  <p style={{ color: "var(--text-muted)" }}>No patch available.</p>
                )}
              </div>
            </div>
          )}

          {activeTab === "style" && <StyleLintReport findings={pr.findings} />}
        </div>
      </div>
    </div>
  );
}
