"use client";

import React, { useState } from "react";
import {
  Clock,
  Compass,
  GitBranch,
  Layers,
  RefreshCw,
  Search,
  Sparkles,
  Tag,
  Terminal,
} from "lucide-react";

export type NavTab =
  | "overview"
  | "review"
  | "labels"
  | "changelog"
  | "improvements"
  | "flashcards";

interface TopNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  repository: string;
  savedRepositories: string[];
  syncing: boolean;
  onSyncGitHub: (repo?: string) => void;
  onStartTour: () => void;
  prCount: number;
  bugCount: number;
}

export function TopNav({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  repository,
  savedRepositories,
  syncing,
  onSyncGitHub,
  onStartTour,
  prCount,
  bugCount,
}: TopNavProps) {
  const [repoInput, setRepoInput] = useState(repository);
  const [showRepoEdit, setShowRepoEdit] = useState(false);

  const tabs: Array<{ id: NavTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: "overview", label: "Overview", icon: <Layers className="w-3.5 h-3.5" />, badge: prCount },
    { id: "review", label: "Code Review", icon: <Terminal className="w-3.5 h-3.5" />, badge: bugCount },
    { id: "labels", label: "Labels", icon: <Tag className="w-3.5 h-3.5" /> },
    { id: "changelog", label: "Timestamps & Logs", icon: <Clock className="w-3.5 h-3.5" /> },
    { id: "improvements", label: "Improvements", icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: "flashcards", label: "Ecosystem Cards", icon: <Compass className="w-3.5 h-3.5" /> },
  ];

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        background: "rgba(245, 245, 242, 0.92)",
        borderColor: "var(--border-default)",
      }}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-3.5 flex flex-col gap-3">
        {/* Top Row: Brand + Search + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center font-display font-bold text-sm shrink-0"
              style={{ background: "var(--ink)", color: "var(--lime)" }}
            >
              PR
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-display font-bold text-base tracking-tight">PRPilot</span>
                <span
                  className="text-[10px] font-mono px-2.5 py-0.5 rounded-md font-bold tracking-wider"
                  style={{ background: "var(--lime)", color: "var(--ink)" }}
                >
                  LIVE
                </span>
              </div>
              <button
                data-tour="repo-switcher"
                onClick={() => setShowRepoEdit((v) => !v)}
                className="flex items-center gap-1.5 text-xs font-mono hover:underline mt-0.5 cursor-pointer"
                style={{ color: "var(--text-muted)" }}
                title="Click to switch GitHub repository"
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>{repository}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              data-tour="search-box"
              className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full border"
              style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
            >
              <Search className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--text-muted)" }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search PRs, files..."
                className="bg-transparent text-xs outline-none w-40"
                style={{ color: "var(--text-primary)" }}
              />
            </div>

            <button
              onClick={onStartTour}
              className="px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer"
              style={{
                background: "var(--surface-0)",
                borderColor: "var(--border-default)",
                color: "var(--text-primary)",
              }}
            >
              Guide Tour
            </button>

            <button
              data-tour="sync-btn"
              onClick={() => onSyncGitHub()}
              disabled={syncing}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-transform active:scale-95 cursor-pointer disabled:opacity-60"
              style={{ background: "var(--lime)", color: "var(--ink)" }}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
              <span>{syncing ? "Syncing..." : "Sync GitHub"}</span>
            </button>
          </div>
        </div>

        {/* Bottom Row: Clean Pill Navigation */}
        <nav
          data-tour="nav-pills"
          className="flex items-center gap-1.5 p-1.5 rounded-full border overflow-x-auto self-start max-w-full"
          style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all whitespace-nowrap cursor-pointer"
                style={{
                  background: active ? "var(--ink)" : "transparent",
                  color: active ? "#ffffff" : "var(--text-secondary)",
                }}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {typeof tab.badge === "number" && tab.badge > 0 && (
                  <span
                    className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full"
                    style={{
                      background: active ? "var(--lime)" : "var(--surface-1)",
                      color: "var(--ink)",
                    }}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Multi-Repo Switcher Drawer */}
      {showRepoEdit && (
        <div
          className="border-t px-5 sm:px-8 py-3"
          style={{ background: "var(--surface-0)", borderColor: "var(--border-ghost)" }}
        >
          <div className="max-w-[1440px] mx-auto space-y-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setShowRepoEdit(false);
                onSyncGitHub(repoInput);
              }}
              className="flex flex-wrap items-center gap-2.5"
            >
              <span className="text-xs font-mono" style={{ color: "var(--text-secondary)" }}>
                GitHub Repository (owner/repo):
              </span>
              <input
                type="text"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                placeholder="owner/repo"
                className="px-4 py-2 rounded-full text-xs font-mono border outline-none w-72"
                style={{ background: "var(--canvas)", borderColor: "var(--border-default)" }}
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                style={{ background: "var(--ink)", color: "#ffffff" }}
              >
                Fetch Live PRs
              </button>
            </form>

            {savedRepositories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
                  Saved repos:
                </span>
                {savedRepositories.map((repo) => (
                  <button
                    key={repo}
                    onClick={() => {
                      setRepoInput(repo);
                      setShowRepoEdit(false);
                      onSyncGitHub(repo);
                    }}
                    className="px-3 py-1 rounded-full text-[11px] font-mono border cursor-pointer"
                    style={{
                      background: repo === repository ? "var(--lime)" : "var(--canvas)",
                      borderColor: "var(--border-default)",
                    }}
                  >
                    {repo}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
