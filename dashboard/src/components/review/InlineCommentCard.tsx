"use client";

import React, { useState } from "react";
import { Finding } from "@/types";
import { Check, Copy, Terminal } from "lucide-react";

interface InlineCommentCardProps {
  finding: Finding;
}

export function InlineCommentCard({ finding }: InlineCommentCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(finding.suggestedFix);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
    <div
      className="overflow-hidden my-3"
      style={{
        background: "var(--canvas)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-md)",
      }}
    >
      {/* Header */}
      <div
        className="px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{ background: "var(--surface-0)", borderBottom: "1px solid var(--border-default)" }}
      >
        <div className="flex items-center gap-2" style={{ fontFamily: "var(--font-mono)" }}>
          <span className="font-medium" style={{ color: "var(--text-primary)" }}>
            PRPilot Reviewer
          </span>
          <span style={{ color: "var(--border-strong)" }}>·</span>
          <span style={{ color: "var(--text-secondary)" }}>
            {finding.filename}:<strong style={{ color: "var(--text-primary)" }}>L{finding.line}</strong>
          </span>
        </div>

        <div className="flex items-center gap-1.5" style={{ fontFamily: "var(--font-mono)" }}>
          <span style={getSeverityStyle(finding.severity)}>{finding.severity}</span>
          <span
            className="text-[10px] px-1.5 py-0.5"
            style={{
              borderRadius: "var(--radius-sm)",
              background: "var(--surface-2)",
              color: "var(--text-secondary)",
              border: "1px solid var(--border-default)",
            }}
          >
            {finding.category}
          </span>
          <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
            {(finding.confidence * 100).toFixed(0)}% confidence
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-3.5 text-xs leading-relaxed space-y-2">
        <p
          className="whitespace-pre-line"
          style={{ fontFamily: "var(--font-body)", color: "var(--text-secondary)" }}
        >
          {finding.explanation}
        </p>
        <div
          className="text-[10px]"
          style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}
        >
          Validated location: RIGHT patch line {finding.line}
        </div>
      </div>

      {/* Diff Block */}
      <div className="p-3 pt-0">
        <div
          className="overflow-hidden"
          style={{ border: "1px solid var(--border-default)", borderRadius: "var(--radius-md)" }}
        >
          <div
            className="px-3 py-1.5 flex items-center justify-between text-xs"
            style={{
              background: "var(--surface-1)",
              borderBottom: "1px solid var(--border-default)",
              fontFamily: "var(--font-mono)",
            }}
          >
            <span className="flex items-center gap-1.5" style={{ color: "var(--text-secondary)" }}>
              <Terminal className="w-3 h-3" style={{ color: "var(--text-muted)" }} />
              Proposed change
            </span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-[11px] transition-colors"
              style={{ color: "var(--text-secondary)" }}
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3" style={{ color: "var(--success)" }} />
                  <span style={{ color: "var(--success)" }}>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {finding.codeSnippet ? (
            <div
              className="font-mono text-xs overflow-x-auto"
              style={{ background: "var(--canvas)", fontFamily: "var(--font-mono)" }}
            >
              <div
                className="px-3 py-1.5"
                style={{
                  background: "color-mix(in srgb, var(--danger-bg) 60%, transparent)",
                  color: "var(--danger)",
                  borderLeft: "3px solid var(--danger)",
                }}
              >
                <pre className="whitespace-pre-wrap">{finding.codeSnippet.original}</pre>
              </div>
              <div
                className="px-3 py-1.5"
                style={{
                  background: "color-mix(in srgb, var(--success-bg) 60%, transparent)",
                  color: "var(--success)",
                  borderLeft: "3px solid var(--success)",
                }}
              >
                <pre className="whitespace-pre-wrap">{finding.codeSnippet.suggested}</pre>
              </div>
            </div>
          ) : (
            <div
              className="p-3 font-mono text-xs overflow-x-auto"
              style={{
                background: "var(--canvas)",
                color: "var(--success)",
                borderLeft: "3px solid var(--success)",
                fontFamily: "var(--font-mono)",
              }}
            >
              <pre className="whitespace-pre-wrap">{finding.suggestedFix}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
