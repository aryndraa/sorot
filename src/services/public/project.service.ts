import type { ProjectStatus, PublicProjectSummary } from "@/types/project.types";

export const PROJECTS_BATCH_SIZE = 12;

export type ProjectSortOption =
  | "newest"
  | "oldest"
  | "progress_desc"
  | "progress_asc";

export interface BudgetBounds {
  minBound: number;
  maxBound: number;
  step: number;
}

export interface PublicProjectsFilter {
  q?: string;
  region?: string;
  category?: string;
  status?: string;
  minBudget?: number | null;
  maxBudget?: number | null;
  sort?: ProjectSortOption;
}

export interface PublicProjectsSummaryMetrics {
  totalProjects: number;
  ongoingCount: number;
  completedCount: number;
  totalBudgetCeiling: number;
}

export interface PublicProjectsResult {
  items: PublicProjectSummary[];
  totalItems: number;
  summary: PublicProjectsSummaryMetrics;
}

const VALID_STATUSES: ReadonlySet<ProjectStatus> = new Set([
  "ongoing",
  "completed",
  "delayed",
]);

export function normalizeBudgetParam(raw?: string): number | null {
  if (!raw) return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.round(parsed);
}

export function getBudgetBounds(projects: PublicProjectSummary[]): BudgetBounds {
  const highest = projects.reduce(
    (max, item) => (item.budgetCeiling > max ? item.budgetCeiling : max),
    0
  );

  if (highest <= 0) {
    return { minBound: 0, maxBound: 50_000_000_000, step: 1_000_000_000 };
  }

  const step = highest <= 10_000_000_000 ? 500_000_000 : 1_000_000_000;
  const maxBound = Math.ceil(highest / step) * step;

  return { minBound: 0, maxBound, step };
}

export function matchesBudgetBounds(
  budgetCeiling: number,
  minBudget: number | null,
  maxBudget: number | null
): boolean {
  if (minBudget !== null && budgetCeiling < minBudget) return false;
  if (maxBudget !== null && budgetCeiling > maxBudget) return false;
  return true;
}

const VALID_SORTS: ReadonlySet<ProjectSortOption> = new Set([
  "newest",
  "oldest",
  "progress_desc",
  "progress_asc",
]);

function matchesSearchQuery(project: PublicProjectSummary, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;

  const searchableFields = [
    project.name,
    project.region,
    project.agency,
    project.description,
    project.code,
    project.category,
  ];

  return searchableFields.some((field) => field.toLowerCase().includes(normalized));
}

export function normalizeSortOption(sort?: string): ProjectSortOption {
  if (sort && VALID_SORTS.has(sort as ProjectSortOption)) {
    return sort as ProjectSortOption;
  }
  return "newest";
}

export function normalizeStatusFilter(status?: string): string {
  if (status && VALID_STATUSES.has(status as ProjectStatus)) {
    return status;
  }
  return "all";
}

/**
 * Filters and sorts projects fetched dynamically from Supabase.
 * Does not use or fall back to any mock dataset.
 */
export function getPublicProjects(
  filter: PublicProjectsFilter,
  sourceProjects: PublicProjectSummary[]
): PublicProjectsResult {
  const {
    q = "",
    region = "all",
    category = "all",
    status = "all",
    minBudget = null,
    maxBudget = null,
    sort = "newest",
  } = filter;

  const activeProjects = sourceProjects.filter(
    (project) => project.status !== "planned" && !project.isPlanned
  );

  const filtered = activeProjects.filter((project) => {
    if (!matchesSearchQuery(project, q)) return false;
    if (region !== "all" && project.region !== region) return false;
    if (category !== "all" && project.category !== category) return false;
    if (status !== "all" && project.status !== status) return false;
    if (!matchesBudgetBounds(project.budgetCeiling, minBudget, maxBudget)) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sort) {
      case "oldest":
        return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
      case "progress_desc":
        return b.progress - a.progress;
      case "progress_asc":
        return a.progress - b.progress;
      case "newest":
      default:
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    }
  });

  const summary: PublicProjectsSummaryMetrics = {
    totalProjects: activeProjects.length,
    ongoingCount: activeProjects.filter((item) => item.status === "ongoing").length,
    completedCount: activeProjects.filter((item) => item.status === "completed").length,
    totalBudgetCeiling: activeProjects.reduce((sum, item) => sum + item.budgetCeiling, 0),
  };

  return {
    items: sorted,
    totalItems: sorted.length,
    summary,
  };
}
