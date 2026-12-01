import { MOCK_PROJECTS } from "@/lib/constants/mock-projects";
import { BALI_REGIONS, PROJECT_CATEGORIES } from "@/lib/constants/project-status";
import type { ProjectStatus, PublicProjectSummary } from "@/types/project.types";

export const PROJECTS_BATCH_SIZE = 8;

export type ProjectSortOption =
  | "newest"
  | "oldest"
  | "progress_desc"
  | "progress_asc";

export interface PublicProjectsFilter {
  q?: string;
  region?: string;
  category?: string;
  status?: string;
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
  "planned",
  "ongoing",
  "completed",
  "delayed",
]);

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
 * Filters and sorts public Bali development projects from local mock data.
 * Client infinite scroll progressively slices batches of PROJECTS_BATCH_SIZE.
 */
export function getPublicProjects(
  filter: PublicProjectsFilter = {},
  sourceProjects: PublicProjectSummary[] = MOCK_PROJECTS
): PublicProjectsResult {
  const {
    q = "",
    region = "all",
    category = "all",
    status = "all",
    sort = "newest",
  } = filter;

  const filtered = sourceProjects.filter((project) => {
    if (!matchesSearchQuery(project, q)) return false;
    if (region !== "all" && project.region !== region) return false;
    if (category !== "all" && project.category !== category) return false;
    if (status !== "all" && project.status !== status) return false;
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
    totalProjects: sourceProjects.length,
    ongoingCount: sourceProjects.filter((item) => item.status === "ongoing").length,
    completedCount: sourceProjects.filter((item) => item.status === "completed").length,
    totalBudgetCeiling: sourceProjects.reduce((sum, item) => sum + item.budgetCeiling, 0),
  };

  return {
    items: sorted,
    totalItems: sorted.length,
    summary,
  };
}

export const PUBLIC_PROJECT_FILTER_OPTIONS = {
  regions: BALI_REGIONS,
  categories: PROJECT_CATEGORIES,
} as const;
