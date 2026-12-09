import type { PublicProjectSummary } from "@/types/project.types";
import { matchesBudgetBounds } from "@/services/public/project.service";

export type PlannedSortOption =
  | "newest"
  | "oldest"
  | "budget_desc"
  | "budget_asc";

export interface PlannedProjectsFilter {
  q?: string;
  year?: string;
  region?: string;
  category?: string;
  minBudget?: number | null;
  maxBudget?: number | null;
  sort?: PlannedSortOption;
}

export interface PlannedRegionBreakdown {
  region: string;
  count: number;
}

export interface PlannedProjectsSummary {
  totalPlanned: number;
  totalBudgetCeiling: number | null;
  regionDistribution: PlannedRegionBreakdown[];
  budgetYears: string[];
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

export function getPlannedBudgetYear(project: PublicProjectSummary): string | null {
  if (!project.startDate) return null;
  const year = new Date(project.startDate).getFullYear();
  return Number.isNaN(year) ? null : String(year);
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

export function getDynamicPlannedFilterOptions(projects: PublicProjectSummary[]) {
  const years = new Set<string>();
  const regions = new Set<string>();
  const categories = new Set<string>();

  for (const project of projects) {
    const budgetYear = getPlannedBudgetYear(project);
    if (budgetYear) years.add(budgetYear);
    if (project.region && project.region !== "Belum tersedia") regions.add(project.region);
    if (project.category && project.category !== "Belum tersedia") categories.add(project.category);
  }

  return {
    years: Array.from(years).sort((a, b) => Number(a) - Number(b)),
    regions: Array.from(regions).sort((a, b) => a.localeCompare(b, "id")),
    categories: Array.from(categories).sort((a, b) => a.localeCompare(b, "id")),
  };
}

/**
 * Filters and sorts planned projects fetched from Supabase,
 * and computes summary statistics directly from that dataset.
 */
export function getPlannedProjects(
  filter: PlannedProjectsFilter,
  sourceProjects: PublicProjectSummary[]
): PlannedProjectsResult {
  const {
    q = "",
    year = "all",
    region = "all",
    category = "all",
    minBudget = null,
    maxBudget = null,
    sort = "newest",
  } = filter;

  const filtered = sourceProjects.filter((project) => {
    if (!matchesSearchQuery(project, q)) return false;
    if (year !== "all" && getPlannedBudgetYear(project) !== year) return false;
    if (region !== "all" && project.region !== region) return false;
    if (category !== "all" && project.category !== category) return false;
    if (!matchesBudgetBounds(project.budgetCeiling, minBudget, maxBudget)) return false;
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

  const regionCounts = new Map<string, number>();
  const yearSet = new Set<string>();
  let hasPositiveBudget = false;
  let totalBudget = 0;

  for (const project of sourceProjects) {
    const reg = project.region || "Belum tersedia";
    regionCounts.set(reg, (regionCounts.get(reg) ?? 0) + 1);

    const budgetYear = getPlannedBudgetYear(project);
    if (budgetYear) yearSet.add(budgetYear);

    if (project.budgetCeiling > 0) {
      hasPositiveBudget = true;
      totalBudget += project.budgetCeiling;
    }
  }

  const regionDistribution: PlannedRegionBreakdown[] = Array.from(regionCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "id"))
    .map(([reg, count]) => ({ region: reg, count }));

  return {
    items: sorted,
    totalAllPlanned: sourceProjects.length,
    summary: {
      totalPlanned: sourceProjects.length,
      totalBudgetCeiling: hasPositiveBudget ? totalBudget : null,
      regionDistribution,
      budgetYears: Array.from(yearSet).sort((a, b) => Number(a) - Number(b)),
    },
  };
}
