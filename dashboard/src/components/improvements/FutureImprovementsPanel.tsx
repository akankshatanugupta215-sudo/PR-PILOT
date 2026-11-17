"use client";

import React, { useState } from "react";
import { FutureImprovement } from "@/types";
import { Compass, FileCode } from "lucide-react";

interface FutureImprovementsPanelProps {
  improvements: FutureImprovement[];
}

export function FutureImprovementsPanel({ improvements }: FutureImprovementsPanelProps) {
  const [filterCategory, setFilterCategory] = useState<string>("ALL");

  const filtered = improvements.filter((item) => {
    if (filterCategory === "ALL") return true;
    return item.category === filterCategory;
  });

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div
        className="p-4 space-y-2"
        style={{
          background: "var(--surface-0)",
          border: "1px solid var(--border-ghost)",
          borderRadius: "var(--radius-md)",
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4" style={{ color: "var(--text-secondary)" }} />
            <h2
              className="text-xs font-semibold uppercase tracking-widest"
              style={{ fontFamily: "var(--font-mono)", color: "var(--text-primary)" }}
            >
              Architecture RFCs &amp; Technical Debt Backlog
            </h2>
          </div>
          <span
            className="text-xs"
            style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}
          >
            {improvements.length} proposals tracked
          </span>
        </div>
        <p className="text-xs" style={{ fontFamily: "var(--font-body)", color: "var(--text-secondary)" }}>
          Engineering proposals and technical debt items identified from PR review telemetry and scope boundaries.
        </p>

        <div
          className="flex flex-wrap items-center gap-1 pt-1 text-xs"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          {["ALL", "Architecture", "Performance", "Technical Debt"].map((cat) => {
            const isActive = filterCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className="px-2.5 py-1 transition-colors"
                style={{
                  borderRadius: "var(--radius-md)",
                  background: isActive ? "var(--surface-2)" : "transparent",
                  color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                  border: isActive ? "1px solid var(--border-strong)" : "1px solid transparent",
                  fontWeight: isActive ? 500 : 400,
                }}
              >
                {cat === "ALL" ? "All" : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid of RFC Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="p-4 flex flex-col justify-between space-y-3 transition-colors"
            style={{
              background: "var(--surface-0)",
              border: "1px solid var(--border-ghost)",
              borderRadius: "var(--radius-md)",
            }}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLDivElement).style.borderColor = "var(--border-default)")
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLDivElement).style.borderColor = "var(--border-ghost)")
            }
          >
            <div className="space-y-2">
              <div
                className="flex items-center justify-between text-xs"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                <span className="font-medium" style={{ color: "var(--text-secondary)" }}>
                  {item.category}
                </span>
                <div
                  className="flex items-center gap-1.5 text-[11px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  <span>Impact: {item.impact}</span>
                  <span>·</span>
                  <span>Effort: {item.effort}</span>
                </div>
              </div>

              <h3
                className="text-sm font-semibold"
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--text-primary)",
                  letterSpacing: "-0.02em",
                }}
              >
                {item.title}
              </h3>
              <p
                className="text-xs leading-relaxed"
                style={{ fontFamily: "var(--font-body)", color: "var(--text-secondary)" }}
              >
                {item.description}
              </p>

              {/* Rationale */}
              <div
                className="p-2.5 space-y-1 text-xs"
                style={{
                  background: "var(--canvas)",
                  border: "1px solid var(--border-ghost)",
                  borderRadius: "var(--radius-sm)",
                }}
              >
                <span
                  className="text-[10px] uppercase font-bold block"
                  style={{
                    fontFamily: "var(--font-mono)",
                    color: "var(--text-muted)",
                    letterSpacing: "0.06em",
                  }}
                >
                  Telemetric Evidence
                </span>
                <p
                  className="text-xs leading-relaxed"
                  style={{ fontFamily: "var(--font-body)", color: "var(--text-secondary)" }}
                >
                  {item.aiReasoning}
                </p>
              </div>

              {/* Implementation Plan */}
              <div className="space-y-1 pt-1 text-xs">
                <span
                  className="text-[10px] uppercase font-semibold block"
                  style={{
                    fontFamily: "var(--font-mono)",
                    color: "var(--text-muted)",
                    letterSpacing: "0.06em",
                  }}
                >
                  Implementation Plan:
                </span>
                <ul className="space-y-1 text-[11px]" style={{ fontFamily: "var(--font-mono)" }}>
                  {item.recommendedActions.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span style={{ color: "var(--accent)", fontWeight: 700 }}>✓</span>
                      <span style={{ color: "var(--text-secondary)" }}>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {item.relatedFiles && (
                <div
                  className="pt-1 flex flex-wrap items-center gap-1 text-[11px]"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  <FileCode className="w-3 h-3" style={{ color: "var(--text-muted)" }} />
                  {item.relatedFiles.map((f) => (
                    <span
                      key={f}
                      className="px-1.5"
                      style={{
                        background: "var(--surface-1)",
                        border: "1px solid var(--border-default)",
                        color: "var(--text-secondary)",
                        borderRadius: "var(--radius-sm)",
                      }}
                    >
                      {f}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div
              className="pt-2 flex items-center justify-between text-xs"
              style={{
                borderTop: "1px solid var(--border-ghost)",
                fontFamily: "var(--font-mono)",
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>
                Status:{" "}
                <strong style={{ color: "var(--text-secondary)" }}>{item.status}</strong>
              </span>
              <button
                onClick={() => alert(`Tracking RFC: ${item.title}`)}
                className="px-2.5 py-1 transition-colors"
                style={{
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
                Track RFC
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
