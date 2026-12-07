import { MOCK_BUDGET_MAP_PROJECTS } from "@/services/public/budget-map-mock-data";
import type {
  AdministrativeLevel,
  BudgetColorTier,
  BudgetMapFilter,
  BudgetMapProjectItem,
  DistrictBoundaryProperties,
  RegencyBoundaryProperties,
  RegionBudgetSummary,
} from "@/services/public/budget-map.types";
import type { ProjectStatus } from "@/types/project.types";

/**
 * Konfigurasi tier warna Sebaran Anggaran menggunakan 1 keluarga warna hijau (Emerald)
 * serta abu-abu terang khusus untuk wilayah yang belum memiliki proyek tercatat ("Tidak ada data").
 */
export const BUDGET_NO_DATA_TIER: BudgetColorTier = {
  id: "no_data",
  label: "Tidak ada data proyek",
  shortLabel: "Tidak ada data",
  minAmount: null,
  maxAmount: null,
  fillColor: "#E4E4E7",
  strokeColor: "#CBD5E1",
  hoverFillColor: "#D4D4D8",
  swatchClass: "bg-zinc-200 border-zinc-300",
};

export const BUDGET_GREEN_TIERS: BudgetColorTier[] = [
  {
    id: "under_10b",
    label: "Di bawah Rp10 miliar",
    shortLabel: "< Rp10 M",
    minAmount: 0,
    maxAmount: 10_000_000_000,
    fillColor: "#DCFCE7",
    strokeColor: "#86EFAC",
    hoverFillColor: "#BBF7D0",
    swatchClass: "bg-emerald-100 border-emerald-300",
  },
  {
    id: "from_10b_to_25b",
    label: "Rp10 – 25 miliar",
    shortLabel: "Rp10–25 M",
    minAmount: 10_000_000_000,
    maxAmount: 25_000_000_000,
    fillColor: "#86EFAC",
    strokeColor: "#4ADE80",
    hoverFillColor: "#6EE7B7",
    swatchClass: "bg-emerald-300 border-emerald-400",
  },
  {
    id: "from_25b_to_50b",
    label: "Rp25 – 50 miliar",
    shortLabel: "Rp25–50 M",
    minAmount: 25_000_000_000,
    maxAmount: 50_000_000_000,
    fillColor: "#34D399",
    strokeColor: "#10B981",
    hoverFillColor: "#10B981",
    swatchClass: "bg-emerald-400 border-emerald-500",
  },
  {
    id: "from_50b_to_100b",
    label: "Rp50 – 100 miliar",
    shortLabel: "Rp50–100 M",
    minAmount: 50_000_000_000,
    maxAmount: 100_000_000_000,
    fillColor: "#059669",
    strokeColor: "#047857",
    hoverFillColor: "#047857",
    swatchClass: "bg-emerald-600 border-emerald-700",
  },
  {
    id: "above_100b",
    label: "Di atas Rp100 miliar",
    shortLabel: "> Rp100 M",
    minAmount: 100_000_000_000,
    maxAmount: null,
    fillColor: "#064E3B",
    strokeColor: "#022C22",
    hoverFillColor: "#065F46",
    swatchClass: "bg-emerald-900 border-emerald-950",
  },
];

export const ALL_BUDGET_COLOR_TIERS: BudgetColorTier[] = [
  BUDGET_NO_DATA_TIER,
  ...BUDGET_GREEN_TIERS,
];

export function resolveBudgetColorTier(
  totalBudgetCeiling: number | null,
  hasRecordedProjects: boolean
): BudgetColorTier {
  if (
    !hasRecordedProjects ||
    totalBudgetCeiling === null ||
    !Number.isFinite(totalBudgetCeiling) ||
    totalBudgetCeiling <= 0
  ) {
    return BUDGET_NO_DATA_TIER;
  }

  if (totalBudgetCeiling < 10_000_000_000) return BUDGET_GREEN_TIERS[0]!;
  if (totalBudgetCeiling < 25_000_000_000) return BUDGET_GREEN_TIERS[1]!;
  if (totalBudgetCeiling < 50_000_000_000) return BUDGET_GREEN_TIERS[2]!;
  if (totalBudgetCeiling < 100_000_000_000) return BUDGET_GREEN_TIERS[3]!;
  return BUDGET_GREEN_TIERS[4]!;
}

export function filterBudgetMapProjects(
  projects: BudgetMapProjectItem[] = MOCK_BUDGET_MAP_PROJECTS,
  filter: BudgetMapFilter = {}
): BudgetMapProjectItem[] {
  return projects.filter((project) => {
    if (filter.year && filter.year !== "all" && String(project.budgetYear) !== filter.year) {
      return false;
    }

    if (filter.category && filter.category !== "all" && project.category !== filter.category) {
      return false;
    }

    if (
      filter.fundingSource &&
      filter.fundingSource !== "all" &&
      project.fundingSource !== filter.fundingSource
    ) {
      return false;
    }

    if (filter.status && filter.status !== "all" && project.status !== filter.status) {
      return false;
    }

    return true;
  });
}

export function getBudgetFilterOptions(
  projects: BudgetMapProjectItem[] = MOCK_BUDGET_MAP_PROJECTS
): {
  years: string[];
  categories: string[];
  fundingSources: string[];
  statuses: ProjectStatus[];
} {
  const years = new Set<string>();
  const categories = new Set<string>();
  const fundingSources = new Set<string>();
  const statuses = new Set<ProjectStatus>();

  for (const item of projects) {
    if (Number.isFinite(item.budgetYear)) years.add(String(item.budgetYear));
    if (item.category) categories.add(item.category);
    if (item.fundingSource) fundingSources.add(item.fundingSource);
    if (item.status) statuses.add(item.status);
  }

  return {
    years: Array.from(years).sort((a, b) => b.localeCompare(a)),
    categories: Array.from(categories).sort((a, b) => a.localeCompare(b, "id")),
    fundingSources: Array.from(fundingSources).sort((a, b) => a.localeCompare(b, "id")),
    statuses: Array.from(statuses),
  };
}

function buildSummaryForRegion(params: {
  code: string;
  name: string;
  shortName: string;
  level: AdministrativeLevel;
  parentRegencyCode: string | null;
  parentRegencyName: string | null;
  projects: BudgetMapProjectItem[];
}): RegionBudgetSummary {
  const { code, name, shortName, level, parentRegencyCode, parentRegencyName, projects } = params;

  // Deduplicate by project ID to guarantee zero double-counting
  const uniqueMap = new Map<string, BudgetMapProjectItem>();
  for (const item of projects) {
    uniqueMap.set(item.id, item);
  }
  const uniqueProjects = Array.from(uniqueMap.values()).sort(
    (a, b) => (b.budgetCeiling ?? 0) - (a.budgetCeiling ?? 0)
  );

  const projectCount = uniqueProjects.length;
  let ceilingSum = 0;
  let validBudgetProjectCount = 0;
  let realizationSum = 0;
  let validRealizationCount = 0;
  let unassignedDistrictProjectCount = 0;

  for (const item of uniqueProjects) {
    if (level !== "district" && !item.districtCode) {
      unassignedDistrictProjectCount += 1;
    }

    if (
      item.budgetCeiling !== null &&
      Number.isFinite(item.budgetCeiling) &&
      item.budgetCeiling > 0
    ) {
      ceilingSum += item.budgetCeiling;
      validBudgetProjectCount += 1;
    }

    if (item.realization !== null && Number.isFinite(item.realization) && item.realization >= 0) {
      realizationSum += item.realization;
      validRealizationCount += 1;
    }
  }

  const hasData = projectCount > 0 && validBudgetProjectCount > 0;
  const totalBudgetCeiling = hasData ? ceilingSum : null;
  const totalRealization = hasData && validRealizationCount > 0 ? realizationSum : null;
  const absorptionRate =
    totalBudgetCeiling !== null && totalBudgetCeiling > 0 && totalRealization !== null
      ? Math.round((totalRealization / totalBudgetCeiling) * 1000) / 10
      : null;

  return {
    code,
    name,
    shortName,
    level,
    parentRegencyCode,
    parentRegencyName,
    hasData,
    projectCount,
    validBudgetProjectCount,
    unassignedDistrictProjectCount,
    totalBudgetCeiling,
    totalRealization,
    absorptionRate,
    tier: resolveBudgetColorTier(totalBudgetCeiling, hasData),
    projects: uniqueProjects,
  };
}

/**
 * Menghitung ringkasan anggaran untuk seluruh 9 kabupaten/kota di Bali.
 * Wilayah tanpa proyek tercatat diberi `hasData: false` dan warna abu-abu (bukan Rp0).
 */
export function aggregateRegencyBudgets(
  regencies: RegencyBoundaryProperties[],
  filteredProjects: BudgetMapProjectItem[]
): Record<string, RegionBudgetSummary> {
  const byRegency = new Map<string, BudgetMapProjectItem[]>();
  for (const item of filteredProjects) {
    const list = byRegency.get(item.regencyCode) ?? [];
    list.push(item);
    byRegency.set(item.regencyCode, list);
  }

  const result: Record<string, RegionBudgetSummary> = {};
  for (const reg of regencies) {
    result[reg.code] = buildSummaryForRegion({
      code: reg.code,
      name: reg.name,
      shortName: reg.shortName,
      level: reg.level,
      parentRegencyCode: null,
      parentRegencyName: null,
      projects: byRegency.get(reg.code) ?? [],
    });
  }

  return result;
}

/**
 * Menghitung ringkasan anggaran untuk kecamatan-kecamatan di dalam satu kabupaten/kota terpilih.
 * Proyek tingkat kabupaten yang tidak memiliki `districtCode` TIDAK dibagi rata ke kecamatan.
 */
export function aggregateDistrictBudgetsForRegency(
  districts: DistrictBoundaryProperties[],
  regencyCode: string,
  filteredProjects: BudgetMapProjectItem[]
): Record<string, RegionBudgetSummary> {
  const targetDistricts = districts.filter((d) => d.regencyCode === regencyCode);
  const byDistrict = new Map<string, BudgetMapProjectItem[]>();

  for (const item of filteredProjects) {
    if (item.regencyCode !== regencyCode || !item.districtCode) continue;
    const list = byDistrict.get(item.districtCode) ?? [];
    list.push(item);
    byDistrict.set(item.districtCode, list);
  }

  const result: Record<string, RegionBudgetSummary> = {};
  for (const dist of targetDistricts) {
    result[dist.code] = buildSummaryForRegion({
      code: dist.code,
      name: dist.name,
      shortName: dist.shortName,
      level: "district",
      parentRegencyCode: dist.regencyCode,
      parentRegencyName: dist.regencyName,
      projects: byDistrict.get(dist.code) ?? [],
    });
  }

  return result;
}
