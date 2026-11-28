export type Severity = "critical" | "high" | "medium" | "low" | "info";

export type FindingCategory =
  | "bug"
  | "security"
  | "style"
  | "documentation"
  | "tests"
  | "enhancement"
  | "ui-fix";

export type PRStatus = "open" | "merged" | "closed";

export interface Finding {
  id: string;
  filename: string;
  line: number;
  severity: Severity;
  category: FindingCategory;
  explanation: string;
  suggestedFix: string;
  impact?: string;
  ruleId?: string;
  codeSnippet?: {
    original: string;
    suggested: string;
  };
  confidence: number;
  heuristic: boolean;
  assignedLabels: string[];
  createdAt: string;
}

export interface PullRequestFile {
  filename: string;
  additions: number;
  deletions: number;
  status: "modified" | "added" | "deleted" | "renamed";
  patch?: string;
  hasBugs: boolean;
  bugLineNumbers: number[];
}

export interface PullRequest {
  id: string;
  number: number;
  title: string;
  author: string;
  headBranch: string;
  baseBranch: string;
  headSha: string;
  status: PRStatus;
  hasBugs: boolean;
  totalFindings: number;
  criticalCount: number;
  bugCount: number;
  labels: string[];
  findings: Finding[];
  summary: string;
  testWarning?: string | null;
  docsWarning?: string | null;
  htmlUrl?: string;
  filesChanged: PullRequestFile[];
  createdAt: string;
  analyzedAt: string;
}

export interface ChangelogRecord {
  id: string;
  prNumber: number;
  title: string;
  author: string;
  group: "Features" | "Fixes" | "Maintenance";
  actionType:
    | "PR_ANALYZED"
    | "INLINE_COMMENT_POSTED"
    | "LABELS_APPLIED"
    | "CHANGELOG_DRAFTED"
    | "BUG_DETECTED"
    | "GITHUB_SYNCED";
  description: string;
  timestamp: string; // Exact ISO Date and Time
  details?: {
    filename?: string;
    line?: number;
    labels?: string[];
    severity?: Severity;
  };
}

export interface FutureImprovement {
  id: string;
  title: string;
  category: "Architecture" | "Refactoring" | "Performance" | "Technical Debt";
  description: string;
  impact: "High" | "Medium" | "Low";
  effort: "High" | "Medium" | "Low";
  status: "Suggested" | "In Backlog" | "In Progress" | "Completed";
  aiReasoning: string;
  recommendedActions: string[];
  relatedFiles?: string[];
  createdAt: string;
}

export interface LabelCategory {
  name: string;
  description: string;
  count: number;
}

export interface RepoConfig {
  repository: string;
  savedRepositories: string[];
  lastSyncedAt: string | null;
}

export interface DashboardData {
  pullRequests: PullRequest[];
  changelogRecords: ChangelogRecord[];
  improvements: FutureImprovement[];
  labelCategories: LabelCategory[];
  repoConfig: RepoConfig;
}
