import { MOCK_PROJECTS } from "@/lib/constants/mock-projects";
import type { PublicProjectSummary } from "@/types/project.types";

export type PlannedSortOption =
  | "newest"
  | "oldest"
  | "budget_desc"
  | "budget_asc";

export interface PlannedProjectsFilter {
  q?: string;
  region?: string;
  category?: string;
  sort?: PlannedSortOption;
}

export interface PlannedYearBreakdown {
  year: string;
  count: number;
}

export interface PlannedProjectsSummary {
  totalPlanned: number;
  totalEstimatedBudget: number;
  byYear: PlannedYearBreakdown[];
}

export interface PlannedProjectsResult {
  items: PublicProjectSummary[];
  totalAllPlanned: number;
  summary: PlannedProjectsSummary;
}

const VALID_PLANNED_SORTS: ReadonlySet<PlannedSortOption> = new Set([
  "newest",
  "oldest",
  "budget_desc",
  "budget_asc",
]);

export function normalizePlannedSortOption(sort?: string): PlannedSortOption {
  if (sort && VALID_PLANNED_SORTS.has(sort as PlannedSortOption)) {
    return sort as PlannedSortOption;
  }
  return "newest";
}

export function getPlannedBudgetYear(project: PublicProjectSummary): string {
  const year = new Date(project.startDate).getFullYear();
  return Number.isNaN(year) ? "2027" : String(year);
}

export function getAllPlannedSourceProjects(
  sourceProjects: PublicProjectSummary[] = MOCK_PROJECTS
): PublicProjectSummary[] {
  return sourceProjects.filter((project) => project.isPlanned || project.status === "planned");
}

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

/**
 * Filters and sorts planned development projects by search query, region, and category,
 * and computes summary statistics directly from the available planned dataset.
 */
export function getPlannedProjects(
  filter: PlannedProjectsFilter = {},
  sourceProjects: PublicProjectSummary[] = MOCK_PROJECTS
): PlannedProjectsResult {
  const { q = "", region = "all", category = "all", sort = "newest" } = filter;
  const allPlanned = getAllPlannedSourceProjects(sourceProjects);

  const filtered = allPlanned.filter((project) => {
    if (!matchesSearchQuery(project, q)) return false;
    if (region !== "all" && project.region !== region) return false;
    if (category !== "all" && project.category !== category) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (sort) {
      case "oldest":
        return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
      case "budget_desc":
        return b.budgetCeiling - a.budgetCeiling;
      case "budget_asc":
        return a.budgetCeiling - b.budgetCeiling;
      case "newest":
      default:
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    }
  });

  const yearCounts = new Map<string, number>();
  for (const project of allPlanned) {
    const budgetYear = getPlannedBudgetYear(project);
    yearCounts.set(budgetYear, (yearCounts.get(budgetYear) ?? 0) + 1);
  }

  const byYear: PlannedYearBreakdown[] = Array.from(yearCounts.entries())
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([yr, count]) => ({ year: yr, count }));

  return {
    items: sorted,
    totalAllPlanned: allPlanned.length,
    summary: {
      totalPlanned: allPlanned.length,
      totalEstimatedBudget: allPlanned.reduce((sum, item) => sum + item.budgetCeiling, 0),
      byYear,
    },
  };
}
