"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, RefreshCw, Sparkles, X } from "lucide-react";
import { NavTab } from "@/components/layout/TopNav";

interface GuidedTourModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (tab: NavTab) => void;
  onSyncGitHub: () => void;
}

interface TourStep {
  number: string;
  title: string;
  targetSelector?: string;
  tab: NavTab;
  badge: string;
  whatItIs: string;
  whatItDoes: string;
  accent: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    number: "01",
    title: "Repository Switcher (owner/repo)",
    targetSelector: '[data-tour="repo-switcher"]',
    tab: "overview",
    badge: "Top Bar · Repo Control",
    whatItIs: "Shows which GitHub repository PRPilot is currently tracking.",
    whatItDoes:
      "Click it anytime to type a new owner/repo or pick from your saved repositories. PRPilot will fetch and store that repo's real pull requests.",
    accent: "var(--yellow)",
  },
  {
    number: "02",
    title: "Sync GitHub Button",
    targetSelector: '[data-tour="sync-btn"]',
    tab: "overview",
    badge: "Top Bar · Live Fetch",
    whatItIs: "Your live bridge to the GitHub REST API (zero mock data).",
    whatItDoes:
      "Clicking 'Sync GitHub' pulls open, merged, and closed PRs, unified diff patches, PRPilot's inline review comments, and labels directly from GitHub.",
    accent: "var(--lime)",
  },
  {
    number: "03",
    title: "Search & Pill Navigation",
    targetSelector: '[data-tour="nav-pills"]',
    tab: "overview",
    badge: "Workspace Tabs",
    whatItIs: "Quickly jump between the 6 core PRPilot workspaces or filter PRs by title, author, or filename.",
    whatItDoes:
      "The badge numbers show live counts of synced PRs and total AI findings across your repository.",
    accent: "var(--mint)",
  },
  {
    number: "04",
    title: "Bento Telemetry Cards (001–004)",
    targetSelector: '[data-tour="bento-stats"]',
    tab: "overview",
    badge: "Live Metrics",
    whatItIs: "At-a-glance health summary of your repository's pull requests.",
    whatItDoes:
      "001 counts total & merged PRs, 002 counts diff-verified line findings, 003 highlights bugs & critical alerts, and 004 jumps straight to UTC audit logs.",
    accent: "var(--lavender)",
  },
  {
    number: "05",
    title: "Critical Alerts & Pull Request Feed",
    targetSelector: '[data-tour="pr-list"]',
    tab: "overview",
    badge: "Overview Feed",
    whatItIs: "Lists every synced PR with status, author, branch flow, labels, and finding counts.",
    whatItDoes:
      "Click any PR row (or any Critical Alert card above it) to open its line-by-line Code Review workbench.",
    accent: "var(--peach)",
  },
  {
    number: "06",
    title: "Code Review Workbench & Fix Actions",
    tab: "review",
    badge: "Tab · Code Review",
    whatItIs: "Line-level diff inspector where Gemini 3.8 Flash findings are anchored to exact changed lines.",
    whatItDoes:
      "Switch PRs at the top, filter by file, toggle 'Unified Diff Patch' to see green/red code lines, click 'Copy Fix' to copy the patch, or 'Post to GitHub' to reply directly on the PR.",
    accent: "var(--lime)",
  },
  {
    number: "07",
    title: "Labels & Issue Categories",
    tab: "labels",
    badge: "Tab · Labels",
    whatItIs: "Tracks approved GitHub labels: bug, security, enhancement, tests, and documentation.",
    whatItDoes:
      "PRPilot only applies pre-existing approved labels to PRs. Click any label category here to see matching pull requests.",
    accent: "var(--mint)",
  },
  {
    number: "08",
    title: "Timestamps, Audit Logs & Changelog",
    tab: "changelog",
    badge: "Tab · Timestamps & Logs",
    whatItIs: "Chronological activity log with exact ISO & local timestamps for every event.",
    whatItDoes:
      "Tracks PR analyses, bug detections, inline comments, and generates a live Markdown draft for CHANGELOG.draft.md.",
    accent: "var(--yellow)",
  },
  {
    number: "09",
    title: "Improvements & Tech Debt Backlog",
    tab: "improvements",
    badge: "Tab · Improvements",
    whatItIs: "Actionable architecture & test-coverage recommendations derived from real PR findings.",
    whatItDoes:
      "Automatically spots hotspot files with repeated issues and PRs missing test coverage so teams can plan refactoring.",
    accent: "var(--lavender)",
  },
  {
    number: "10",
    title: "Ecosystem Flashcards",
    tab: "flashcards",
    badge: "Tab · Ecosystem Cards",
    whatItIs: "Interactive flip cards explaining the full PRPilot architecture (001–006).",
    whatItDoes:
      "Click any card to flip between its high-level role and the exact Python/Next.js files and security guardrails powering it.",
    accent: "var(--lime)",
  },
];

function CutePilotBot({ accent }: { accent: string }) {
  return (
    <div className="relative shrink-0 select-none" aria-hidden="true">
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Antenna */}
        <line x1="32" y1="6" x2="32" y2="15" stroke="#111111" strokeWidth="3" strokeLinecap="round" />
        <circle cx="32" cy="6" r="4" fill={accent} stroke="#111111" strokeWidth="2.5" />
        {/* Ears */}
        <rect x="6" y="26" width="6" height="14" rx="3" fill={accent} stroke="#111111" strokeWidth="2.5" />
        <rect x="52" y="26" width="6" height="14" rx="3" fill={accent} stroke="#111111" strokeWidth="2.5" />
        {/* Head */}
        <rect x="11" y="15" width="42" height="36" rx="14" fill="#111111" />
        {/* Visor */}
        <rect x="17" y="23" width="30" height="16" rx="8" fill="#232320" stroke="rgba(255,255,255,0.12)" />
        {/* Cute Glowing Eyes */}
        <circle cx="25" cy="31" r="3.5" fill="#D4FF2B" />
        <circle cx="39" cy="31" r="3.5" fill="#D4FF2B" />
        <circle cx="26" cy="29.8" r="1.2" fill="#FFFFFF" />
        <circle cx="40" cy="29.8" r="1.2" fill="#FFFFFF" />
        {/* Cute Smile */}
        <path d="M27 43C29.5 45.5 34.5 45.5 37 43" stroke="#D4FF2B" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span
        className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold px-2 py-0.5 rounded-full whitespace-nowrap border"
        style={{ background: accent, color: "#111111", borderColor: "#111111" }}
      >
        PILOT BOT
      </span>
    </div>
  );
}

export function GuidedTourModal({
  open,
  onClose,
  onNavigate,
  onSyncGitHub,
}: GuidedTourModalProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const step = TOUR_STEPS[stepIndex];
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  useEffect(() => {
    if (!open) return;
    onNavigate(step.tab);
  }, [open, step.tab, onNavigate]);

  useEffect(() => {
    if (!open) return;

    const updateRect = () => {
      if (!step.targetSelector) {
        setRect(null);
        return;
      }
      const el = document.querySelector(step.targetSelector);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        const r = el.getBoundingClientRect();
        setRect(r);
      } else {
        setRect(null);
      }
    };

    const timer = setTimeout(updateRect, 140);
    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect, true);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect, true);
    };
  }, [open, stepIndex, step.targetSelector]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      {/* Soft Backdrop */}
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[1px] pointer-events-auto"
        onClick={onClose}
      />

      {/* Live Spotlight Ring around Target Element */}
      {rect && (
        <div
          className="fixed pointer-events-none transition-all duration-300 rounded-2xl"
          style={{
            top: Math.max(4, rect.top - 6),
            left: Math.max(4, rect.left - 6),
            width: rect.width + 12,
            height: rect.height + 12,
            border: "3px solid #D4FF2B",
            boxShadow: "0 0 0 9999px rgba(17, 17, 17, 0.45), 0 0 24px rgba(212, 255, 43, 0.55)",
            zIndex: 51,
          }}
        />
      )}

      {/* Cute Bot Guide Card */}
      <div
        className="fixed bottom-5 right-5 left-5 sm:left-auto sm:w-[480px] pointer-events-auto rounded-3xl border p-5 sm:p-6 shadow-2xl space-y-4"
        style={{
          background: "var(--surface-0)",
          borderColor: "var(--border-strong)",
          zIndex: 52,
        }}
      >
        {/* Top Row: Step Badge + Close */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="text-[11px] font-mono font-bold px-3 py-1 rounded-md"
              style={{ background: step.accent, color: "var(--ink)" }}
            >
              STEP {step.number} / {TOUR_STEPS.length}
            </span>
            <span className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>
              {step.badge}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer"
            aria-label="Close guide tour"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Bot + Speech Content */}
        <div className="flex items-start gap-4">
          <CutePilotBot accent={step.accent} />

          <div className="space-y-2 min-w-0 flex-1">
            <h3 className="font-display text-lg font-bold leading-snug">{step.title}</h3>
            <div
              className="rounded-2xl border p-3.5 space-y-2 text-xs leading-relaxed"
              style={{ background: "var(--canvas)", borderColor: "var(--border-ghost)" }}
            >
              <p style={{ color: "var(--text-primary)" }}>
                <strong className="font-mono">What it is:</strong> {step.whatItIs}
              </p>
              <p style={{ color: "var(--text-secondary)" }}>
                <strong className="font-mono">How it works:</strong> {step.whatItDoes}
              </p>
            </div>
          </div>
        </div>

        {/* Step Dots */}
        <div className="flex items-center gap-1.5 pt-1">
          {TOUR_STEPS.map((s, idx) => (
            <button
              key={s.number}
              onClick={() => setStepIndex(idx)}
              className="h-2 rounded-full transition-all cursor-pointer"
              style={{
                width: idx === stepIndex ? "24px" : "8px",
                background: idx === stepIndex ? "var(--ink)" : "var(--surface-2)",
              }}
              aria-label={`Jump to step ${idx + 1}: ${s.title}`}
            />
          ))}
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            disabled={stepIndex === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer disabled:opacity-40"
            style={{ background: "var(--canvas)", borderColor: "var(--border-default)" }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2">
            {stepIndex === 1 && (
              <button
                onClick={() => {
                  onSyncGitHub();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                style={{ background: "var(--lime)", color: "var(--ink)" }}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Try Sync Now</span>
              </button>
            )}
            <button
              onClick={() => {
                if (isLast) {
                  onClose();
                } else {
                  setStepIndex((i) => i + 1);
                }
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold cursor-pointer"
              style={{ background: "var(--ink)", color: "#ffffff" }}
            >
              {isLast ? (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Finish Tour</span>
                </>
              ) : (
                <>
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
