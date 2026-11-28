"use client";

import React, { useCallback, useEffect, useState } from "react";
import { TopNav, NavTab } from "@/components/layout/TopNav";
import { BentoOverview } from "@/components/dashboard/BentoOverview";
import { CodeReviewDetail } from "@/components/review/CodeReviewDetail";
import { LabelsManagement } from "@/components/issues/LabelsManagement";
import { ChangelogTimeline } from "@/components/changelog/ChangelogTimeline";
import { FutureImprovementsPanel } from "@/components/improvements/FutureImprovementsPanel";
import { EcosystemFlashcards } from "@/components/onboarding/EcosystemFlashcards";
import { GuidedTourModal } from "@/components/onboarding/GuidedTourModal";
import { DashboardData, PullRequest } from "@/types";

const EMPTY_DATA: DashboardData = {
  pullRequests: [],
  changelogRecords: [],
  improvements: [],
  labelCategories: [],
  repoConfig: {
    repository: "akankshatanugupta215-sudo/PR-PILOT",
    savedRepositories: ["akankshatanugupta215-sudo/PR-PILOT"],
    lastSyncedAt: null,
  },
};

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<NavTab>("overview");
  const [selectedPR, setSelectedPR] = useState<PullRequest | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [data, setData] = useState<DashboardData>(EMPTY_DATA);
  const [loading, setLoading] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [tourOpen, setTourOpen] = useState<boolean>(false);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/prs", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as DashboardData;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const seenTour = typeof window !== "undefined" && window.localStorage.getItem("prpilot_tour_seen");
    if (!seenTour) {
      setTourOpen(true);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("prpilot_tour_seen", "1");
      }
    }
  }, [loadData]);

  const handleSyncGitHub = async (repoOverride?: string) => {
    setSyncing(true);
    setSyncError(null);
    try {
      const res = await fetch("/api/github/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repository: repoOverride || data.repoConfig.repository,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setSyncError(json.error || "Failed to sync from GitHub");
        return;
      }
      setData({
        pullRequests: json.pullRequests || [],
        changelogRecords: json.changelogRecords || [],
        improvements: json.improvements || [],
        labelCategories: json.labelCategories || [],
        repoConfig: json.repoConfig || data.repoConfig,
      });
    } catch (err: unknown) {
      setSyncError(err instanceof Error ? err.message : "Network error");
    } finally {
      setSyncing(false);
    }
  };

  const totalFindingsCount = data.pullRequests.reduce((acc, pr) => acc + pr.totalFindings, 0);

  const handleSelectPR = (pr: PullRequest) => {
    setSelectedPR(pr);
    setActiveTab("review");
  };

  const handleTabChange = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab !== "review") {
      setSelectedPR(null);
    } else if (!selectedPR && data.pullRequests.length > 0) {
      const firstWithFindings = data.pullRequests.find((p) => p.totalFindings > 0);
      setSelectedPR(firstWithFindings || data.pullRequests[0]);
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--canvas)", color: "var(--text-primary)" }}>
      <TopNav
        activeTab={activeTab}
        onTabChange={handleTabChange}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        repository={data.repoConfig.repository}
        savedRepositories={data.repoConfig.savedRepositories || [data.repoConfig.repository]}
        syncing={syncing}
        onSyncGitHub={handleSyncGitHub}
        onStartTour={() => setTourOpen(true)}
        prCount={data.pullRequests.length}
        bugCount={totalFindingsCount}
      />

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div
            className="rounded-3xl border p-12 text-center text-sm font-mono"
            style={{ background: "var(--surface-0)", borderColor: "var(--border-default)", color: "var(--text-muted)" }}
          >
            Loading live PRPilot telemetry...
          </div>
        ) : activeTab === "overview" ? (
          <BentoOverview
            pullRequests={data.pullRequests}
            repoConfig={data.repoConfig}
            searchQuery={searchQuery}
            syncing={syncing}
            syncError={syncError}
            onSyncGitHub={handleSyncGitHub}
            onSelectPR={handleSelectPR}
            onNavigate={handleTabChange}
            onStartTour={() => setTourOpen(true)}
          />
        ) : activeTab === "review" ? (
          selectedPR || data.pullRequests[0] ? (
            <CodeReviewDetail
              pr={selectedPR || data.pullRequests[0]}
              allPullRequests={data.pullRequests}
              onSelectPR={(pr) => setSelectedPR(pr)}
              onBack={() => {
                setSelectedPR(null);
                setActiveTab("overview");
              }}
            />
          ) : (
            <div
              className="rounded-3xl border p-10 text-center space-y-3"
              style={{ background: "var(--surface-0)", borderColor: "var(--border-default)" }}
            >
              <p className="font-display text-lg font-bold">No Pull Requests Available</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Sync your GitHub repository from the top bar to inspect line-level code reviews.
              </p>
            </div>
          )
        ) : activeTab === "labels" ? (
          <LabelsManagement
            pullRequests={data.pullRequests}
            labelCategories={data.labelCategories}
            onSelectPR={handleSelectPR}
          />
        ) : activeTab === "changelog" ? (
          <ChangelogTimeline records={data.changelogRecords} />
        ) : activeTab === "improvements" ? (
          <FutureImprovementsPanel improvements={data.improvements} />
        ) : activeTab === "flashcards" ? (
          <EcosystemFlashcards />
        ) : null}
      </main>

      <GuidedTourModal
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        onNavigate={handleTabChange}
        onSyncGitHub={() => handleSyncGitHub()}
      />
    </div>
  );
}
