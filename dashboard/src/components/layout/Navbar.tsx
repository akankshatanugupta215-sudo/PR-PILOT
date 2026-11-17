"use client";

import React from "react";
import { Search, RefreshCw, AlertCircle, ShieldAlert } from "lucide-react";

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  totalBugs: number;
  criticalBugs: number;
  totalPRs: number;
}

export function Navbar({ searchQuery, onSearchChange, totalBugs, criticalBugs, totalPRs }: NavbarProps) {
  return (
    <header
      className="h-14 px-6 flex items-center justify-between sticky top-0 z-30"
      style={{
        background: "var(--glass-nav)",
        backdropFilter: "blur(20px) saturate(180%)",
        WebkitBackdropFilter: "blur(20px) saturate(180%)",
        borderBottom: "1px solid var(--border-ghost)",
      }}
    >
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs" style={{ fontFamily: "var(--font-mono)" }}>
        <span style={{ color: "var(--text-muted)" }}>prpilot</span>
        <span style={{ color: "var(--border-strong)" }}>·</span>
        <span className="font-medium" style={{ color: "var(--text-primary)" }}>pull-requests</span>
        <span style={{ color: "var(--border-strong)" }}>·</span>
        <span style={{ color: "var(--text-secondary)" }}>review-feed</span>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 w-full max-w-sm mx-6">
        <div className="relative w-full">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter by title, author, file:line..."
            className="w-full pl-8 pr-8 py-1.5 text-[11px] transition-all focus:outline-none"
            style={{
              fontFamily: "var(--font-mono)",
              background: "var(--surface-0)",
              border: "1px solid var(--border-default)",
              borderRadius: "var(--radius-md)",
              color: "var(--text-secondary)",
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "var(--accent-border)";
              e.target.style.background = "var(--surface-1)";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "var(--border-default)";
              e.target.style.background = "var(--surface-0)";
            }}
          />
          <kbd
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] px-1"
            style={{
              fontFamily: "var(--font-mono)",
              color: "var(--text-muted)",
              background: "var(--surface-2)",
              border: "1px solid var(--border-default)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            /
          </kbd>
        </div>
      </div>

      {/* Status Counters */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs" style={{ fontFamily: "var(--font-mono)" }}>
          <span
            className="px-2 py-1"
            style={{
              background: "var(--surface-1)",
              border: "1px solid var(--border-default)",
              color: "var(--text-secondary)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            {totalPRs} PRs
          </span>

          {totalBugs > 0 && (
            <span
              className="flex items-center gap-1 px-2 py-1 font-medium"
              style={{
                background: "var(--danger-bg)",
                border: "1px solid var(--danger-border)",
                color: "var(--danger)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              <AlertCircle className="w-3 h-3" />
              {totalBugs} Bugs
            </span>
          )}

          {criticalBugs > 0 && (
            <span
              className="flex items-center gap-1 px-2 py-1 font-medium"
              style={{
                background: "var(--danger-bg)",
                border: "1px solid var(--danger-border)",
                color: "var(--danger)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              <ShieldAlert className="w-3 h-3" />
              {criticalBugs} Critical
            </span>
          )}
        </div>

        <div className="w-px h-4 mx-1" style={{ background: "var(--border-default)" }} />

        <button
          onClick={() => window.location.reload()}
          title="Reload Review Feed"
          className="p-1.5 transition-all"
          style={{
            color: "var(--text-secondary)",
            border: "1px solid transparent",
            borderRadius: "var(--radius-md)",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = "var(--text-primary)";
            (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border-default)";
            (e.currentTarget as HTMLButtonElement).style.background = "var(--surface-1)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)";
            (e.currentTarget as HTMLButtonElement).style.borderColor = "transparent";
            (e.currentTarget as HTMLButtonElement).style.background = "transparent";
          }}
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-2 pl-2">
          <div
            className="w-5 h-5 flex items-center justify-center text-[10px] font-medium"
            style={{
              fontFamily: "var(--font-mono)",
              background: "var(--surface-2)",
              border: "1px solid var(--border-default)",
              color: "var(--text-secondary)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            AI
          </div>
          <span className="text-xs hidden lg:inline" style={{ fontFamily: "var(--font-mono)", color: "var(--text-secondary)" }}>
            github-actions[bot]
          </span>
        </div>
      </div>
    </header>
  );
}
