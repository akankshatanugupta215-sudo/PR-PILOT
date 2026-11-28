"use client";

import React, { useState } from "react";
import {
  Bot,
  FileDiff,
  GitBranch,
  LayoutDashboard,
  RotateCw,
  ScrollText,
  ShieldAlert,
} from "lucide-react";

interface Flashcard {
  code: string;
  title: string;
  tag: string;
  color: string;
  frontSummary: string;
  backDetails: string[];
  files: string[];
  icon: React.ReactNode;
}

const FLASHCARDS: Flashcard[] = [
  {
    code: "001",
    title: "Safe GitHub Actions Trigger",
    tag: "CI / Security",
    color: "var(--yellow)",
    frontSummary:
      "Runs on pull_request (opened, reopened, synchronize) without ever checking out untrusted PR code.",
    backDetails: [
      "Uses pull_request instead of pull_request_target so forked PRs cannot access repository secrets.",
      "Checks out only default_branch with persist-credentials: false.",
      "Requests minimal permissions: contents: read, pull-requests: write, issues: write.",
    ],
    files: [".github/workflows/prpilot-review.yml", "prpilot/review.py"],
    icon: <GitBranch className="w-5 h-5" />,
  },
  {
    code: "002",
    title: "GitHub REST Client & Retry Guard",
    tag: "Integration",
    color: "var(--mint)",
    frontSummary:
      "Fetches PR metadata, changed files, reviews, and labels with bounded exponential backoff.",
    backDetails: [
      "Paginates /pulls/{number}/files and /labels cleanly.",
      "Retries transient 429, 500, 502, 503, 504 and URLError responses up to 3 times.",
      "Checks github-actions[bot] <!-- prpilot: --> markers to prevent duplicate reviews on the same SHA.",
    ],
    files: ["prpilot/github.py", "prpilot/review.py"],
    icon: <ShieldAlert className="w-5 h-5" />,
  },
  {
    code: "003",
    title: "Gemini 3.8 Flash Structured AI",
    tag: "AI Engine",
    color: "var(--lavender)",
    frontSummary:
      "Calls Google GenAI SDK with strict REVIEW_SCHEMA JSON output and model availability verification.",
    backDetails: [
      "Verifies gemini-3.8-flash is available to the API key before generating content.",
      "Treats PR titles, bodies, and diffs as untrusted data to resist prompt injection.",
      "Outputs severity, category, filename, line, explanation, suggested_fix, confidence, and heuristic.",
    ],
    files: ["prpilot/gemini.py", "prpilot/models.py"],
    icon: <Bot className="w-5 h-5" />,
  },
  {
    code: "004",
    title: "Strict Diff Line Validator",
    tag: "Accuracy",
    color: "var(--lime)",
    frontSummary:
      "Parses unified diff hunks and withholds any AI finding whose line is not an actual added RIGHT line.",
    backDetails: [
      "Prevents GitHub 422 Unprocessable Entity errors caused by hallucinated line numbers.",
      "Marks missing test or documentation updates as heuristic warnings, never verified failures.",
      "Applies only pre-existing approved labels: bug, enhancement, documentation, tests, security.",
    ],
    files: ["prpilot/diff.py", "tests/test_diff.py"],
    icon: <FileDiff className="w-5 h-5" />,
  },
  {
    code: "005",
    title: "Human-Gated Draft Changelog",
    tag: "Release",
    color: "var(--peach)",
    frontSummary:
      "On merged PRs, drafts categorized entries in CHANGELOG.draft.md behind a protected environment.",
    backDetails: [
      "Requires human approval in the prpilot-release-notes GitHub Environment.",
      "Classifies merged PRs into Features, Fixes, or Maintenance.",
      "Never publishes release notes automatically.",
    ],
    files: [".github/workflows/prpilot-changelog.yml", "prpilot/changelog.py"],
    icon: <ScrollText className="w-5 h-5" />,
  },
  {
    code: "006",
    title: "Live Dashboard & /api/ingest",
    tag: "Observability",
    color: "#ffffff",
    frontSummary:
      "Receives real-time review payloads from Actions and syncs live GitHub PRs with line-level diffs.",
    backDetails: [
      "Python dashboard_client.py dispatches findings, file patches, and timestamps to /api/ingest.",
      "Dashboard also supports on-demand GitHub REST sync via /api/github/sync.",
      "Tracks exact UTC & local timestamps across every review and changelog event.",
    ],
    files: ["prpilot/dashboard_client.py", "dashboard/src/app/api/ingest/route.ts"],
    icon: <LayoutDashboard className="w-5 h-5" />,
  },
];

export function EcosystemFlashcards() {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});

  const toggle = (code: string) => {
    setFlipped((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  return (
    <div className="space-y-6">
      <div
        className="p-6 sm:p-8 rounded-3xl border flex flex-col md:flex-row md:items-end justify-between gap-4"
        style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
      >
        <div className="space-y-2 max-w-2xl">
          <span
            className="inline-block text-[11px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full"
            style={{ background: "var(--lime)", color: "var(--ink)", fontWeight: 700 }}
          >
            Interactive Architecture
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            PRPilot Ecosystem Flashcards
          </h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Click any card to flip between the high-level role and the exact implementation mechanics &amp; source files.
          </p>
        </div>
        <button
          onClick={() => setFlipped({})}
          className="px-4 py-2 rounded-full text-xs font-semibold border self-start md:self-auto cursor-pointer"
          style={{ borderColor: "var(--border-default)", background: "var(--canvas)" }}
        >
          Reset All Cards
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {FLASHCARDS.map((card) => {
          const isFlipped = Boolean(flipped[card.code]);
          return (
            <div
              key={card.code}
              onClick={() => toggle(card.code)}
              className="rounded-3xl border p-6 flex flex-col justify-between min-h-[290px] cursor-pointer transition-all hover:-translate-y-0.5"
              style={{
                background: isFlipped ? "var(--ink)" : card.color,
                color: isFlipped ? "#ffffff" : "var(--ink)",
                borderColor: "var(--border-default)",
              }}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs font-mono font-bold px-2.5 py-1 rounded-full"
                    style={{
                      background: isFlipped ? "rgba(255,255,255,0.14)" : "rgba(17,17,17,0.08)",
                    }}
                  >
                    {card.code} · {card.tag}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-mono opacity-80">
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>{isFlipped ? "Back" : "Flip"}</span>
                  </div>
                </div>

                {!isFlipped ? (
                  <>
                    <div className="flex items-center gap-2.5 pt-2">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{ background: "rgba(17,17,17,0.08)" }}
                      >
                        {card.icon}
                      </div>
                      <h3 className="font-display text-lg font-bold leading-snug">{card.title}</h3>
                    </div>
                    <p className="text-sm leading-relaxed opacity-85">{card.frontSummary}</p>
                  </>
                ) : (
                  <div className="space-y-3 pt-1">
                    <h3 className="font-display text-base font-bold" style={{ color: "var(--lime)" }}>
                      {card.title} — Mechanics
                    </h3>
                    <ul className="space-y-2 text-xs leading-relaxed text-white/85">
                      {card.backDetails.map((d, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span style={{ color: "var(--lime)" }}>•</span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div
                className="pt-4 mt-4 border-t flex flex-wrap gap-1.5"
                style={{
                  borderColor: isFlipped ? "rgba(255,255,255,0.14)" : "rgba(17,17,17,0.1)",
                }}
              >
                {card.files.map((file) => (
                  <code
                    key={file}
                    className="text-[10px] font-mono px-2 py-0.5 rounded-full"
                    style={{
                      background: isFlipped ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.65)",
                    }}
                  >
                    {file}
                  </code>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
