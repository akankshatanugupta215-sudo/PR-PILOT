"use client";

import React from "react";
import {
  GitPullRequest,
  FileCode2,
  Tag,
  Clock,
  Compass,
  GitBranch,
  Terminal,
} from "lucide-react";

export type NavTab = "overview" | "review" | "labels" | "changelog" | "improvements";

interface SidebarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  prCount: number;
  bugCount: number;
}

export function Sidebar({ activeTab, onTabChange, prCount, bugCount }: SidebarProps) {
  const navItems = [
    { id: "overview" as NavTab, label: "Pull Requests", icon: GitPullRequest, count: prCount, alertCount: bugCount, shortcut: "1" },
    { id: "review" as NavTab, label: "Code Diffs & Files", icon: FileCode2, shortcut: "2" },
    { id: "labels" as NavTab, label: "Labels & Issues", icon: Tag, shortcut: "3" },
    { id: "changelog" as NavTab, label: "Changelog Audit", icon: Clock, shortcut: "4" },
    { id: "improvements" as NavTab, label: "Architecture RFCs", icon: Compass, shortcut: "5" },
  ];

  return (
    <aside
      className="w-60 flex flex-col justify-between shrink-0 h-screen sticky top-0 select-none"
      style={{ background: "var(--sidebar-bg)", borderRight: "1px solid var(--border-default)" }}
    >
      <div>
        {/* Brand */}
        <div
          className="h-14 px-4 flex items-center justify-between"
          style={{ borderBottom: "1px solid var(--border-ghost)" }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-6 h-6 flex items-center justify-center font-bold text-xs"
              style={{
                background: "var(--accent)",
                color: "#ffffff",
                borderRadius: "var(--radius-sm)",
                fontFamily: "var(--font-display)",
                fontWeight: 800,
                boxShadow: "0 2px 8px rgba(79, 70, 229, 0.30)",
              }}
            >
              P
            </div>
            <div className="leading-tight">
              <span
                className="block text-[13px] tracking-tight"
                style={{ fontFamily: "var(--font-display)", fontWeight: 700, color: "var(--text-primary)" }}
              >
                PR Pilot
              </span>
              <span
                className="text-[10px]"
                style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}
              >
                reviewer.agent
              </span>
            </div>
          </div>
          <span
            className="text-[10px] px-1.5 py-0.5"
            style={{
              fontFamily: "var(--font-mono)",
              background: "var(--surface-1)",
              border: "1px solid var(--border-default)",
              color: "var(--text-secondary)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            v2.0
          </span>
        </div>

        {/* Repo context */}
        <div className="p-3">
          <button
            className="w-full px-2.5 py-1.5 flex items-center justify-between text-xs transition-colors"
            style={{
              background: "var(--surface-0)",
              border: "1px solid var(--border-ghost)",
              borderRadius: "var(--radius-md)",
              color: "var(--text-secondary)",
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <GitBranch className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--text-muted)" }} />
              <span
                className="truncate font-medium text-[11px]"
                style={{ fontFamily: "var(--font-mono)", color: "var(--text-secondary)" }}
              >
                PR-PILOT / main
              </span>
            </div>
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ background: "var(--success)" }}
              title="Reviewer Engine Active"
            />
          </button>
        </div>

        {/* Navigation */}
        <div className="px-2 py-1">
          <div
            className="px-2.5 pb-1.5 text-[10px] font-medium uppercase tracking-widest"
            style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}
          >
            Navigation
          </div>
          <nav className="space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className="w-full flex items-center justify-between px-2.5 py-2 text-xs font-medium transition-all"
                  style={{
                    borderRadius: "var(--radius-md)",
                    background: isActive ? "var(--accent-muted)" : "transparent",
                    color: isActive ? "var(--accent)" : "var(--text-secondary)",
                    borderLeft: isActive ? "3px solid var(--accent)" : "3px solid transparent",
                    fontWeight: isActive ? 600 : 400,
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon
                      className="w-4 h-4"
                      style={{ color: isActive ? "var(--accent)" : "#6366f1" }}
                    />
                    <span
                      className="text-[13px]"
                      style={{ letterSpacing: "-0.012em" }}
                    >
                      {item.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {item.alertCount ? (
                      <span
                        className="text-[10px] font-medium px-1.5"
                        style={{
                          fontFamily: "var(--font-mono)",
                          background: "var(--danger-bg)",
                          color: "var(--danger)",
                          border: "1px solid var(--danger-border)",
                          borderRadius: "var(--radius-sm)",
                        }}
                      >
                        {item.alertCount}
                      </span>
                    ) : item.count !== undefined ? (
                      <span
                        className="text-[11px]"
                        style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}
                      >
                        {item.count}
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer Engine Status */}
      <div
        className="p-3"
        style={{ borderTop: "1px solid var(--border-ghost)" }}
      >
        <div
          className="p-2 space-y-1.5 text-[11px]"
          style={{
            background: "var(--surface-0)",
            border: "1px solid var(--border-ghost)",
            borderRadius: "var(--radius-md)",
            fontFamily: "var(--font-mono)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
              <Terminal className="w-3 h-3" />
              Engine
            </span>
            <span className="font-medium" style={{ color: "var(--text-secondary)" }}>
              gemini-3.8-flash
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span style={{ color: "var(--text-muted)" }}>Validation</span>
            <span className="font-medium" style={{ color: "var(--success)" }}>
              RIGHT patch
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
