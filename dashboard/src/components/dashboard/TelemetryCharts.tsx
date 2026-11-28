"use client";

import React from "react";
import { PullRequest } from "@/types";
import { BarChart3, Flame } from "lucide-react";

interface TelemetryChartsProps {
  pullRequests: PullRequest[];
}

export function TelemetryCharts({ pullRequests }: TelemetryChartsProps) {
  if (pullRequests.length === 0) return null;

  const severityCounts: Record<string, number> = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0,
  };

  const fileCounts = new Map<string, number>();

  for (const pr of pullRequests) {
    for (const f of pr.findings) {
      severityCounts[f.severity] = (severityCounts[f.severity] || 0) + 1;
      fileCounts.set(f.filename, (fileCounts.get(f.filename) || 0) + 1);
    }
  }

  const maxSev = Math.max(1, ...Object.values(severityCounts));
  const hotspots = Array.from(fileCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxHotspot = Math.max(1, ...hotspots.map(([, c]) => c));

  const sevColors: Record<string, string> = {
    critical: "var(--danger)",
    high: "#e11d48",
    medium: "var(--warning)",
    low: "var(--info)",
    info: "var(--text-muted)",
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Severity Distribution */}
      <div
        className="rounded-3xl border p-6 space-y-4"
        style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            <h3 className="font-display text-sm font-bold">Severity Breakdown</h3>
          </div>
          <span className="text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
            Across {pullRequests.length} PR(s)
          </span>
        </div>

        <div className="space-y-2.5">
          {Object.entries(severityCounts).map(([sev, count]) => (
            <div key={sev} className="flex items-center gap-3 text-xs font-mono">
              <span className="w-16 uppercase text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {sev}
              </span>
              <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ background: "var(--surface-1)" }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(count / maxSev) * 100}%`,
                    background: sevColors[sev] || "var(--ink)",
                  }}
                />
              </div>
              <span className="w-6 text-right font-bold">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* File Hotspots */}
      <div
        className="rounded-3xl border p-6 space-y-4"
        style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4" />
            <h3 className="font-display text-sm font-bold">File Hotspots</h3>
          </div>
          <span className="text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
            Most flagged modules
          </span>
        </div>

        {hotspots.length === 0 ? (
          <p className="text-xs font-mono py-4" style={{ color: "var(--text-muted)" }}>
            No file hotspots detected yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {hotspots.map(([filename, count]) => (
              <div key={filename} className="flex items-center gap-3 text-xs font-mono">
                <span className="w-44 truncate" title={filename} style={{ color: "var(--text-secondary)" }}>
                  {filename}
                </span>
                <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ background: "var(--surface-1)" }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(count / maxHotspot) * 100}%`,
                      background: "var(--ink)",
                    }}
                  />
                </div>
                <span className="w-8 text-right font-bold">{count}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
