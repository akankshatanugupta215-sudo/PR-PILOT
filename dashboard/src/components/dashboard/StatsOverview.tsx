"use client";

import React from "react";
import { GitPullRequest, AlertCircle, ShieldAlert, CheckCircle2 } from "lucide-react";
import { PullRequest } from "@/types";

interface StatsOverviewProps {
  pullRequests: PullRequest[];
}

export function StatsOverview({ pullRequests }: StatsOverviewProps) {
  const totalPRs = pullRequests.length;
  const openPRs = pullRequests.filter((pr) => pr.status === "open").length;
  const mergedPRs = pullRequests.filter((pr) => pr.status === "merged").length;
  const totalBugs = pullRequests.reduce((acc, pr) => acc + pr.bugCount, 0);
  const criticalCount = pullRequests.reduce((acc, pr) => acc + pr.criticalCount, 0);
  const totalFindings = pullRequests.reduce((acc, pr) => acc + pr.totalFindings, 0);

  const bugLocations = pullRequests
    .flatMap((pr) =>
      pr.findings
        .filter((f) => f.category === "bug" || f.severity === "critical")
        .map((f) => ({ filename: f.filename.split("/").pop() || f.filename, line: f.line, severity: f.severity }))
    )
    .slice(0, 3);

  const cards = [
    {
      label: "Analyzed PRs",
      icon: <GitPullRequest className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />,
      value: totalPRs,
      unit: "records",
      accent: "var(--accent)",
      sub: (
        <div className="flex items-center gap-3 text-xs" style={{ fontFamily: "var(--font-mono)" }}>
          <span style={{ color: "var(--success)" }}>{openPRs} open</span>
          <span style={{ color: "var(--info)" }}>{mergedPRs} merged</span>
        </div>
      ),
    },
    {
      label: "Detected Bugs",
      icon: <AlertCircle className="w-3.5 h-3.5" style={{ color: "var(--danger)" }} />,
      value: totalBugs,
      unit: "line-verified",
      accent: "var(--danger)",
      valueColor: "var(--danger)",
      sub: (
        <div className="flex flex-wrap gap-1">
          {bugLocations.map((loc, idx) => (
            <span
              key={idx}
              className="text-[10px] px-1.5 py-0.5"
              style={{
                fontFamily: "var(--font-mono)",
                background: "var(--danger-bg)",
                color: "var(--danger)",
                border: "1px solid var(--danger-border)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              {loc.filename}:{loc.line}
            </span>
          ))}
        </div>
      ),
    },
    {
      label: "Critical Blocks",
      icon: <ShieldAlert className="w-3.5 h-3.5" style={{ color: "var(--warning)" }} />,
      value: criticalCount,
      unit: "immediate",
      accent: "var(--warning)",
      sub: (
        <p className="text-[11px]" style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
          Advisory security checks
        </p>
      ),
    },
    {
      label: "Total Findings",
      icon: <CheckCircle2 className="w-3.5 h-3.5" style={{ color: "var(--success)" }} />,
      value: totalFindings,
      unit: "inline tips",
      accent: "var(--success)",
      sub: (
        <p className="text-[11px]" style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
          Destination line validated
        </p>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="p-4 flex flex-col gap-2 transition-colors"
          style={{
            background: "var(--surface-0)",
            border: "1px solid var(--border-default)",
            borderLeft: `3px solid ${card.accent}`,
            borderRadius: "var(--radius-md)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div className="flex items-center justify-between" style={{ fontFamily: "var(--font-mono)" }}>
            <span className="text-[11px] uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
              {card.label}
            </span>
            {card.icon}
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className="text-2xl font-semibold tracking-tight"
              style={{ fontFamily: "var(--font-mono)", color: card.valueColor ?? "var(--text-primary)" }}
            >
              {card.value}
            </span>
            <span className="text-xs" style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
              {card.unit}
            </span>
          </div>
          {card.sub}
        </div>
      ))}
    </div>
  );
}
