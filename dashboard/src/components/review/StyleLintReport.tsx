"use client";

import React from "react";
import { Finding } from "@/types";
import { CheckCircle2, FileCode, Sliders } from "lucide-react";

interface StyleLintReportProps {
  findings: Finding[];
}

export function StyleLintReport({ findings }: StyleLintReportProps) {
  const styleFindings = findings.filter(
    (f) => f.category === "style" || f.category === "documentation"
  );

  return (
    <div
      className="overflow-hidden"
      style={{
        background: "var(--canvas)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-md)",
      }}
    >
      <div
        className="p-3.5 flex items-center justify-between text-xs"
        style={{
          background: "var(--surface-0)",
          borderBottom: "1px solid var(--border-default)",
          fontFamily: "var(--font-mono)",
        }}
      >
        <div>
          <span
            className="font-semibold flex items-center gap-1.5"
            style={{ color: "var(--text-primary)" }}
          >
            <Sliders className="w-3.5 h-3.5" style={{ color: "var(--warning)" }} />
            Code Style &amp; Linting Report
          </span>
          <span
            className="text-[11px] block mt-0.5"
            style={{ color: "var(--text-muted)" }}
          >
            PEP 8, docstrings, typing contracts
          </span>
        </div>
        <span
          className="text-[11px] px-2 py-0.5"
          style={{
            background: "var(--surface-1)",
            border: "1px solid var(--border-default)",
            color: "var(--text-secondary)",
            borderRadius: "var(--radius-sm)",
          }}
        >
          {styleFindings.length} notices
        </span>
      </div>

      {styleFindings.length === 0 ? (
        <div
          className="p-8 text-center text-xs"
          style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}
        >
          <CheckCircle2
            className="w-6 h-6 mx-auto mb-2 opacity-80"
            style={{ color: "var(--success)" }}
          />
          No style or linting deviations found.
        </div>
      ) : (
        <div>
          {styleFindings.map((finding, idx) => (
            <div
              key={finding.id}
              className="p-3.5 space-y-2 text-xs"
              style={{
                borderTop: idx === 0 ? "none" : "1px solid var(--border-ghost)",
              }}
            >
              <div
                className="flex items-center justify-between"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                <div className="flex items-center gap-1.5">
                  <FileCode
                    className="w-3.5 h-3.5"
                    style={{ color: "var(--text-muted)" }}
                  />
                  <span
                    className="font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {finding.filename}
                  </span>
                  <span
                    className="font-bold"
                    style={{ color: "var(--accent)" }}
                  >
                    :L{finding.line}
                  </span>
                </div>
                <span
                  className="text-[10px] uppercase px-1.5 py-0.5"
                  style={{
                    background: "var(--surface-1)",
                    border: "1px solid var(--border-default)",
                    color: "var(--text-muted)",
                    borderRadius: "var(--radius-sm)",
                  }}
                >
                  {finding.category}
                </span>
              </div>
              <p
                className="text-xs pl-5 leading-relaxed"
                style={{ fontFamily: "var(--font-body)", color: "var(--text-secondary)" }}
              >
                {finding.explanation}
              </p>
              {finding.suggestedFix && (
                <div
                  className="ml-5 p-2 text-xs"
                  style={{
                    background: "var(--surface-0)",
                    border: "1px solid var(--border-default)",
                    borderRadius: "var(--radius-sm)",
                    fontFamily: "var(--font-mono)",
                    color: "var(--success)",
                  }}
                >
                  <code>{finding.suggestedFix}</code>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
