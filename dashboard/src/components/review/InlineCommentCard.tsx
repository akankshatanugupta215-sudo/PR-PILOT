"use client";

import React, { useState } from "react";
import { Finding } from "@/types";
import { Check, Copy, Send, Sparkles, Terminal } from "lucide-react";
import { FormattedText } from "@/components/ui/FormattedText";

interface InlineCommentCardProps {
  finding: Finding;
  prNumber?: number;
}

export function InlineCommentCard({ finding, prNumber }: InlineCommentCardProps) {
  const [copied, setCopied] = useState(false);
  const [posting, setPosting] = useState(false);
  const [postResult, setPostResult] = useState<{ ok: boolean; text: string } | null>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(finding.suggestedFix);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePostToGitHub = async () => {
    if (!prNumber) return;
    setPosting(true);
    setPostResult(null);
    try {
      const res = await fetch("/api/github/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "post_suggestion",
          prNumber,
          filename: finding.filename,
          line: finding.line,
          suggestedFix: finding.suggestedFix,
          explanation: finding.explanation,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setPostResult({ ok: false, text: json.error || "Failed to post suggestion" });
      } else {
        setPostResult({ ok: true, text: "Posted suggestion to GitHub PR!" });
      }
    } catch (err: unknown) {
      setPostResult({
        ok: false,
        text: err instanceof Error ? err.message : "Network error",
      });
    } finally {
      setPosting(false);
    }
  };

  const severityColors: Record<string, { bg: string; color: string }> = {
    critical: { bg: "var(--danger-bg)", color: "var(--danger)" },
    high: { bg: "var(--danger-bg)", color: "var(--danger)" },
    medium: { bg: "var(--warning-bg)", color: "var(--warning)" },
    low: { bg: "var(--info-bg)", color: "var(--info)" },
    info: { bg: "var(--surface-1)", color: "var(--text-secondary)" },
  };
  const sev = severityColors[finding.severity] || severityColors.info;

  return (
    <div
      className="rounded-2xl border overflow-hidden my-3"
      style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
    >
      {/* Header with comfortable badge padding */}
      <div
        className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 border-b text-xs"
        style={{ background: "var(--canvas)", borderColor: "var(--border-ghost)" }}
      >
        <div className="flex items-center gap-2.5 font-mono">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: sev.color }} />
          <span className="font-semibold">PRPilot Reviewer</span>
          <span style={{ color: "var(--text-muted)" }}>·</span>
          <span style={{ color: "var(--text-secondary)" }}>
            {finding.filename}:<strong>L{finding.line}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono">
          <span
            className="text-[11px] uppercase font-bold px-2.5 py-1 rounded-md"
            style={{ background: sev.bg, color: sev.color }}
          >
            {finding.severity}
          </span>
          <span
            className="text-[11px] px-2.5 py-1 rounded-md border"
            style={{ borderColor: "var(--border-default)", background: "var(--surface-0)" }}
          >
            {finding.category}
          </span>
          <span
            className="text-[11px] px-2.5 py-1 rounded-md font-medium"
            style={{
              background: finding.heuristic ? "var(--warning-bg)" : "var(--mint)",
              color: "var(--ink)",
            }}
          >
            {finding.heuristic ? "Heuristic" : "Diff-Verified"}
          </span>
          <span className="text-[11px] px-1" style={{ color: "var(--text-muted)" }}>
            {(finding.confidence * 100).toFixed(0)}% conf
          </span>
        </div>
      </div>

      {/* Explanation & Impact */}
      <div className="p-5 space-y-3.5">
        <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--text-primary)" }}>
          <FormattedText text={finding.explanation} />
        </p>

        <div
          className="text-xs px-3.5 py-2.5 rounded-xl border"
          style={{
            background: "var(--canvas)",
            borderColor: "var(--border-ghost)",
            color: "var(--text-secondary)",
          }}
        >
          <strong className="font-mono">What happens &amp; what the fix does:</strong>{" "}
          <FormattedText
            text={
              finding.impact ||
              `Applying the suggested fix on ${finding.filename} line ${finding.line} resolves this ${finding.severity} ${finding.category} issue before merge.`
            }
          />
        </div>

        {/* Suggested Fix Box */}
        <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--border-default)" }}>
          <div
            className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b text-xs font-mono"
            style={{ background: "var(--surface-1)", borderColor: "var(--border-ghost)" }}
          >
            <span className="flex items-center gap-2 font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Suggested Fix &amp; Improvement (Line {finding.line})
            </span>
            <div className="flex items-center gap-2">
              {prNumber && (
                <button
                  onClick={handlePostToGitHub}
                  disabled={posting}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold border cursor-pointer disabled:opacity-60"
                  style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
                >
                  <Send className="w-3 h-3" />
                  <span>{posting ? "Posting..." : "Post to GitHub"}</span>
                </button>
              )}
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors"
                style={{
                  background: copied ? "var(--mint)" : "var(--ink)",
                  color: copied ? "var(--ink)" : "#ffffff",
                }}
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? "Copied" : "Copy Fix"}</span>
              </button>
            </div>
          </div>

          {finding.codeSnippet?.original && (
            <div
              className="px-4 py-2.5 font-mono text-xs border-b overflow-x-auto"
              style={{
                background: "var(--danger-bg)",
                color: "var(--danger)",
                borderColor: "var(--border-ghost)",
              }}
            >
              <span className="select-none mr-2 font-bold">-</span>
              {finding.codeSnippet.original}
            </div>
          )}

          <pre
            className="px-4 py-3 font-mono text-xs overflow-x-auto whitespace-pre-wrap"
            style={{ background: "var(--success-bg)", color: "var(--success)" }}
          >
            <span className="select-none mr-2 font-bold">+</span>
            {finding.suggestedFix}
          </pre>
        </div>

        {postResult && (
          <div
            className="text-xs font-mono px-3.5 py-2 rounded-xl"
            style={{
              background: postResult.ok ? "var(--success-bg)" : "var(--danger-bg)",
              color: postResult.ok ? "var(--success)" : "var(--danger)",
            }}
          >
            {postResult.text}
          </div>
        )}

        <div className="flex items-center gap-1.5 text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
          <Terminal className="w-3 h-3" />
          <span>Anchored to validated RIGHT patch line {finding.line}</span>
        </div>
      </div>
    </div>
  );
}
