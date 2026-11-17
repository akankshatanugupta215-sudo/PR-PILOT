"use client";

import React, { useState } from "react";
import { Sidebar, NavTab } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { StatsOverview } from "@/components/dashboard/StatsOverview";
import { PRListTable } from "@/components/dashboard/PRListTable";
import { CodeReviewDetail } from "@/components/review/CodeReviewDetail";
import { LabelsManagement } from "@/components/issues/LabelsManagement";
import { ChangelogTimeline } from "@/components/changelog/ChangelogTimeline";
import { FutureImprovementsPanel } from "@/components/improvements/FutureImprovementsPanel";
import {
  MOCK_PULL_REQUESTS,
  MOCK_CHANGELOG_RECORDS,
  MOCK_FUTURE_IMPROVEMENTS,
  MOCK_LABELS,
} from "@/lib/mock-data";
import { PullRequest } from "@/types";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<NavTab>("overview");
  const [selectedPR, setSelectedPR] = useState<PullRequest | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [pullRequests] = useState<PullRequest[]>(MOCK_PULL_REQUESTS);
  const changelogRecords = MOCK_CHANGELOG_RECORDS;
  const improvements = MOCK_FUTURE_IMPROVEMENTS;
  const labelCategories = MOCK_LABELS;

  const totalBugs = pullRequests.reduce((acc, pr) => acc + pr.bugCount, 0);
  const criticalBugs = pullRequests.reduce((acc, pr) => acc + pr.criticalCount, 0);

  const handleSelectPR = (pr: PullRequest) => {
    setSelectedPR(pr);
    setActiveTab("review");
  };

  const handleTabChange = (tab: NavTab) => {
    setActiveTab(tab);
    if (tab !== "review") {
      setSelectedPR(null);
    } else if (!selectedPR && pullRequests.length > 0) {
      setSelectedPR(pullRequests[0]);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: "var(--canvas)", color: "var(--text-primary)", fontFamily: "var(--font-body)" }}>
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        prCount={pullRequests.length}
        bugCount={totalBugs}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 relative overflow-hidden">
        {/* Subtle Ambient Glow Orbs */}
        <div
          className="pointer-events-none absolute -top-40 right-10 w-[550px] h-[550px] rounded-full blur-[130px] opacity-[0.09]"
          style={{ background: "radial-gradient(circle, #6366f1 0%, #3b82f6 50%, transparent 80%)" }}
        />
        <div
          className="pointer-events-none absolute top-[35%] -left-36 w-[480px] h-[480px] rounded-full blur-[140px] opacity-[0.07]"
          style={{ background: "radial-gradient(circle, #06b6d4 0%, #818cf8 60%, transparent 80%)" }}
        />

        <Navbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          totalBugs={totalBugs}
          criticalBugs={criticalBugs}
          totalPRs={pullRequests.length}
        />

        <main className="flex-1 px-8 py-7 max-w-7xl w-full mx-auto space-y-6">
          {selectedPR && activeTab === "review" ? (
            <CodeReviewDetail
              pr={selectedPR}
              onBack={() => {
                setSelectedPR(null);
                setActiveTab("overview");
              }}
            />
          ) : activeTab === "overview" ? (
            <div className="space-y-4">
              <StatsOverview pullRequests={pullRequests} />
              <PRListTable
                pullRequests={pullRequests}
                onSelectPR={handleSelectPR}
                searchQuery={searchQuery}
              />
            </div>
          ) : activeTab === "review" ? (
            <div className="space-y-4">
              {pullRequests.length > 0 && (
                <CodeReviewDetail
                  pr={pullRequests[0]}
                  onBack={() => setActiveTab("overview")}
                />
              )}
            </div>
          ) : activeTab === "labels" ? (
            <LabelsManagement
              pullRequests={pullRequests}
              labelCategories={labelCategories}
              onSelectPR={handleSelectPR}
            />
          ) : activeTab === "changelog" ? (
            <ChangelogTimeline records={changelogRecords} />
          ) : activeTab === "improvements" ? (
            <FutureImprovementsPanel improvements={improvements} />
          ) : null}
        </main>
      </div>
    </div>
  );
}
