import fs from "node:fs";
import path from "node:path";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import {
  ChangelogRecord,
  DashboardData,
  FutureImprovement,
  LabelCategory,
  PullRequest,
  RepoConfig,
} from "@/types";

export interface StoreState {
  pullRequests: PullRequest[];
  changelogRecords: ChangelogRecord[];
  improvements: FutureImprovement[];
  repoConfig: RepoConfig;
}

const DATA_DIR = path.join(process.cwd(), ".prpilot-data");
const STORE_FILE = path.join(DATA_DIR, "store.json");
const DEFAULT_REPO = process.env.GITHUB_REPOSITORY || "akankshatanugupta215-sudo/PR-PILOT";

const DEFAULT_STATE: StoreState = {
  pullRequests: [],
  changelogRecords: [],
  improvements: [],
  repoConfig: {
    repository: DEFAULT_REPO,
    savedRepositories: [DEFAULT_REPO],
    lastSyncedAt: null,
  },
};

let memoryStore: StoreState | null = null;

function getSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

const LABEL_DESCRIPTIONS: Record<string, string> = {
  bug: "Identified logic errors, crashes, or unintended behaviors",
  security: "Authentication flaws, secret leaks, or untrusted payload injections",
  enhancement: "New features, performance enhancements, and API improvements",
  documentation: "README, docstrings, or architecture documentation updates",
  tests: "Unit/integration test coverage and regression checks",
  style: "Code formatting, naming conventions, and maintainability",
  critical: "High-priority bugs or vulnerabilities requiring immediate attention",
};

export async function readStore(): Promise<StoreState> {
  const sb = getSupabase();
  if (sb) {
    try {
      const [cfgRes, prsRes, logsRes, impRes] = await Promise.all([
        sb.from("prpilot_config").select("*").eq("id", "default").maybeSingle(),
        sb.from("prpilot_pull_requests").select("data").order("pr_number", { ascending: false }),
        sb.from("prpilot_audit_logs").select("data").order("created_at", { ascending: false }).limit(200),
        sb.from("prpilot_improvements").select("data"),
      ]);

      const cfgRow = cfgRes.data;
      const repoConfig: RepoConfig = cfgRow
        ? {
            repository: cfgRow.repository || DEFAULT_REPO,
            savedRepositories:
              Array.isArray(cfgRow.saved_repositories) && cfgRow.saved_repositories.length > 0
                ? cfgRow.saved_repositories
                : [cfgRow.repository || DEFAULT_REPO],
            lastSyncedAt: cfgRow.last_synced_at || null,
          }
        : structuredClone(DEFAULT_STATE.repoConfig);

      const state: StoreState = {
        pullRequests: (prsRes.data || []).map((r) => r.data as PullRequest),
        changelogRecords: (logsRes.data || []).map((r) => r.data as ChangelogRecord),
        improvements: (impRes.data || []).map((r) => r.data as FutureImprovement),
        repoConfig,
      };
      memoryStore = state;
      return state;
    } catch {
      // Fallback to local file / memory if Supabase query fails
    }
  }

  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, "utf-8");
      const parsed = JSON.parse(raw) as Partial<StoreState>;
      const repoCfg = parsed.repoConfig || DEFAULT_STATE.repoConfig;
      memoryStore = {
        pullRequests: parsed.pullRequests || [],
        changelogRecords: parsed.changelogRecords || [],
        improvements: parsed.improvements || [],
        repoConfig: {
          repository: repoCfg.repository || DEFAULT_REPO,
          savedRepositories:
            repoCfg.savedRepositories && repoCfg.savedRepositories.length > 0
              ? repoCfg.savedRepositories
              : [repoCfg.repository || DEFAULT_REPO],
          lastSyncedAt: repoCfg.lastSyncedAt || null,
        },
      };
      return memoryStore;
    }
  } catch {
    // Fallback to in-memory default
  }
  memoryStore = structuredClone(DEFAULT_STATE);
  return memoryStore;
}

export async function writeStore(state: StoreState): Promise<void> {
  memoryStore = state;

  const sb = getSupabase();
  if (sb) {
    try {
      const repo = state.repoConfig.repository || DEFAULT_REPO;
      await sb.from("prpilot_config").upsert({
        id: "default",
        repository: repo,
        saved_repositories: state.repoConfig.savedRepositories || [repo],
        last_synced_at: state.repoConfig.lastSyncedAt,
        updated_at: new Date().toISOString(),
      });

      if (state.pullRequests.length > 0) {
        await sb.from("prpilot_pull_requests").upsert(
          state.pullRequests.map((pr) => ({
            id: `${repo}#${pr.number}`,
            pr_number: pr.number,
            repository: repo,
            data: pr,
            analyzed_at: pr.analyzedAt || new Date().toISOString(),
          }))
        );
      }

      if (state.changelogRecords.length > 0) {
        await sb.from("prpilot_audit_logs").upsert(
          state.changelogRecords.slice(0, 100).map((log) => ({
            id: log.id,
            pr_number: log.prNumber,
            repository: repo,
            data: log,
            created_at: log.timestamp || new Date().toISOString(),
          }))
        );
      }

      if (state.improvements.length > 0) {
        await sb.from("prpilot_improvements").upsert(
          state.improvements.map((imp) => ({
            id: `${repo}:${imp.id}`,
            repository: repo,
            data: imp,
            created_at: imp.createdAt || new Date().toISOString(),
          }))
        );
      }
      return;
    } catch {
      // Fallback to local disk if Supabase write fails
    }
  }

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(state, null, 2), "utf-8");
  } catch {
    // Read-only filesystem fallback keeps memoryStore
  }
}

export async function clearStore(): Promise<StoreState> {
  const empty = structuredClone(DEFAULT_STATE);
  const sb = getSupabase();
  if (sb) {
    try {
      await Promise.all([
        sb.from("prpilot_pull_requests").delete().neq("id", ""),
        sb.from("prpilot_audit_logs").delete().neq("id", ""),
        sb.from("prpilot_improvements").delete().neq("id", ""),
      ]);
    } catch {
      // ignore
    }
  }
  await writeStore(empty);
  return empty;
}

export function computeLabelCategories(pullRequests: PullRequest[]): LabelCategory[] {
  const counts = new Map<string, number>();
  for (const key of Object.keys(LABEL_DESCRIPTIONS)) {
    counts.set(key, 0);
  }
  for (const pr of pullRequests) {
    for (const label of pr.labels) {
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    for (const f of pr.findings) {
      counts.set(f.category, (counts.get(f.category) || 0) + 1);
      if (f.severity === "critical") {
        counts.set("critical", (counts.get("critical") || 0) + 1);
      }
    }
  }
  return Array.from(counts.entries()).map(([name, count]) => ({
    name,
    description: LABEL_DESCRIPTIONS[name] || "Repository label category",
    count,
  }));
}

export function deriveImprovements(pullRequests: PullRequest[]): FutureImprovement[] {
  const derived: FutureImprovement[] = [];
  const filesWithFindings = new Map<string, number>();
  let missingTestsCount = 0;
  let securityFindingsCount = 0;

  for (const pr of pullRequests) {
    if (pr.testWarning) missingTestsCount += 1;
    for (const f of pr.findings) {
      filesWithFindings.set(f.filename, (filesWithFindings.get(f.filename) || 0) + 1);
      if (f.category === "security" || f.severity === "critical") {
        securityFindingsCount += 1;
      }
    }
  }

  const hotFiles = Array.from(filesWithFindings.entries())
    .filter(([, count]) => count >= 2)
    .map(([file]) => file);

  if (hotFiles.length > 0) {
    derived.push({
      id: "imp-hotspots",
      title: `Refactor high-finding modules (${hotFiles.length} hotspot file${hotFiles.length > 1 ? "s" : ""})`,
      category: "Refactoring",
      description: `Multiple PRPilot findings clustered in ${hotFiles.slice(0, 3).join(", ")}. Splitting responsibilities and adding unit invariants will reduce review churn.`,
      impact: "High",
      effort: "Medium",
      status: "Suggested",
      aiReasoning: `Observed >=2 findings per file across recent pull requests.`,
      recommendedActions: [
        "Extract pure validation helpers into dedicated modules",
        "Add boundary unit tests for edge-case inputs",
      ],
      relatedFiles: hotFiles.slice(0, 5),
      createdAt: new Date().toISOString(),
    });
  }

  if (missingTestsCount > 0) {
    derived.push({
      id: "imp-test-coverage",
      title: `Enforce automated test coverage on ${missingTestsCount} PR${missingTestsCount > 1 ? "s" : ""}`,
      category: "Technical Debt",
      description: `PRPilot flagged ${missingTestsCount} pull request(s) where source code changed without accompanying test updates.`,
      impact: "High",
      effort: "Low",
      status: "Suggested",
      aiReasoning: "Heuristic test coverage warning triggered during PR review.",
      recommendedActions: [
        "Require pytest / vitest checks in branch protection",
        "Pair every bug fix with a regression test",
      ],
      createdAt: new Date().toISOString(),
    });
  }

  if (securityFindingsCount > 0) {
    derived.push({
      id: "imp-security-hardening",
      title: `Harden security boundaries (${securityFindingsCount} critical/security finding${securityFindingsCount > 1 ? "s" : ""})`,
      category: "Architecture",
      description: `Security or critical severity issues were detected in recent PRs. Audit input validation and secret boundaries.`,
      impact: "High",
      effort: "Medium",
      status: "In Backlog",
      aiReasoning: "Critical or security-categorized findings surfaced by Gemini 3.8 Flash.",
      recommendedActions: [
        "Add strict schema validation at all external boundaries",
        "Verify fork PR secret isolation in GitHub Actions",
      ],
      createdAt: new Date().toISOString(),
    });
  }

  return derived;
}

export async function getDashboardData(): Promise<DashboardData> {
  const state = await readStore();
  const improvements =
    state.improvements.length > 0
      ? state.improvements
      : deriveImprovements(state.pullRequests);

  return {
    pullRequests: [...state.pullRequests].sort((a, b) => b.number - a.number),
    changelogRecords: [...state.changelogRecords].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ),
    improvements,
    labelCategories: computeLabelCategories(state.pullRequests),
    repoConfig: state.repoConfig,
  };
}
