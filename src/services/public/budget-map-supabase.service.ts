import { unstable_cache } from "next/cache";
import { SOROT_CACHE_TAGS, SOROT_CACHE_TTL } from "@/lib/cache/cache-tags";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { BudgetMapProjectItem } from "@/services/public/budget-map.types";
import type { ProjectStatus } from "@/types/project.types";

const fetchBudgetMapProjectsCached = unstable_cache(
  async (): Promise<BudgetMapProjectItem[]> => {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("projects")
      .select(
        `
        id,
        code,
        name,
        status,
        is_planned,
        progress,
        budget_ceiling,
        realization,
        funding_source,
        start_date,
        location_detail,
        regions!projects_region_id_fkey ( code, name ),
        project_categories!projects_category_id_fkey ( name )
      `
      )
      .order("budget_ceiling", { ascending: false });

    if (error || !data) {
      throw new Error(error?.message ?? "Failed to fetch budget map projects");
    }

    return data.map((row) => {
      const region = Array.isArray(row.regions) ? row.regions[0] : row.regions;
      const category = Array.isArray(row.project_categories)
        ? row.project_categories[0]
        : row.project_categories;
      const loc =
        row.location_detail &&
        typeof row.location_detail === "object" &&
        !Array.isArray(row.location_detail)
          ? (row.location_detail as Record<string, unknown>)
          : {};

      const startYear = row.start_date ? new Date(row.start_date).getFullYear() : 2026;
      const budgetYear = Number.isFinite(startYear) ? startYear : 2026;

      return {
        id: row.id,
        code: row.code,
        name: row.name,
        category: category?.name ?? "Lainnya",
        status: row.status as ProjectStatus,
        isPlanned: Boolean(row.is_planned),
        budgetYear,
        fundingSource: row.funding_source ?? "APBD Bali",
        budgetCeiling: row.budget_ceiling !== null ? Number(row.budget_ceiling) : null,
        realization: row.realization !== null ? Number(row.realization) : null,
        progress: Number(row.progress ?? 0),
        regencyCode:
          typeof loc.regencyCode === "string" && loc.regencyCode
            ? loc.regencyCode
            : (region?.code ?? "51.71"),
        regencyName:
          typeof loc.regencyName === "string" && loc.regencyName
            ? loc.regencyName
            : (region?.name ?? "Provinsi Bali"),
        districtCode:
          typeof loc.districtCode === "string" && loc.districtCode.trim()
            ? loc.districtCode.trim()
            : null,
        districtName:
          typeof loc.districtName === "string" && loc.districtName.trim()
            ? loc.districtName.trim()
            : null,
      };
    });
  },
  ["public-budget-map-projects"],
  {
    revalidate: SOROT_CACHE_TTL.projectsSeconds,
    tags: [
      SOROT_CACHE_TAGS.map,
      SOROT_CACHE_TAGS.projects,
      SOROT_CACHE_TAGS.categories,
      SOROT_CACHE_TAGS.regions,
    ],
  }
);

export async function fetchBudgetMapProjectsFromSupabase(): Promise<BudgetMapProjectItem[]> {
  try {
    return await fetchBudgetMapProjectsCached();
  } catch {
    return [];
  }
}
