import { unstable_cache } from "next/cache";
import { SOROT_CACHE_TAGS, SOROT_CACHE_TTL } from "@/lib/cache/cache-tags";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import { getCategoryFallbackImage } from "@/services/public/project-supabase.service";
import type { ProjectStatus, PublicProjectSummary } from "@/types/project.types";

export interface HomepageSectorAllocation {
  sector: string;
  projectCount: number;
  amount: number;
  percentage: number;
}

export interface HomepageBudgetSummary {
  reportingYear: number;
  monthLabel: string;
  periodRange: string;
  totalBudgetCeiling: number | null;
  monthlyRealization: number | null;
  cumulativeAbsorptionRate: number | null;
  averagePhysicalProgress: number | null;
  sectors: HomepageSectorAllocation[];
  hasProjects: boolean;
}

export interface HomepageStatisticsData {
  totalProjects: number;
  ongoingProjects: number;
  completedProjects: number;
  riskProjects: number;
  reportingYear: number;
}

export interface HomepageCompletedPhoto {
  id: string;
  url: string;
  projectName: string;
}

export interface HomepageData {
  statistics: HomepageStatisticsData;
  latestProjects: PublicProjectSummary[];
  mapProjects: PublicProjectSummary[];
  completedProjectPhotos: HomepageCompletedPhoto[];
  budgetReport: HomepageBudgetSummary;
}

export type FetchHomepageOutcome =
  | { ok: true; data: HomepageData }
  | { ok: false; errorMessage: string };

interface JoinedMediaRow {
  id: string;
  file_path: string;
  file_type: string;
  created_at: string;
}

function isImageMedia(fileType: string, filePath: string): boolean {
  const normalized = fileType.toLowerCase();
  if (normalized === "pdf" || normalized === "application/pdf") return false;
  return (
    normalized === "image" ||
    normalized.startsWith("image/") ||
    /\.(jpe?g|png|webp)$/i.test(filePath)
  );
}

function resolveProjectMediaUrl(
  supabase: ReturnType<typeof createSupabasePublicClient>,
  filePath: string
): string {
  const raw = filePath.trim();
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("/")) {
    return raw;
  }
  const normalizedBucketPath = raw.replace(/^project-media\//, "");
  const { data } = supabase.storage
    .from("project-media")
    .getPublicUrl(normalizedBucketPath);
  return data.publicUrl;
}

function getMakassarCurrentPeriod(): {
  year: number;
  monthLabel: string;
  periodRange: string;
} {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Makassar",
    year: "numeric",
    month: "numeric",
  }).formatToParts(now);

  const year = Number(parts.find((p) => p.type === "year")?.value ?? now.getFullYear());
  const month = Number(parts.find((p) => p.type === "month")?.value ?? now.getMonth() + 1);
  const lastDay = new Date(year, month, 0).getDate();

  const monthName = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Makassar",
    month: "long",
  }).format(now);

  const capitalizedMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1);
  return {
    year,
    monthLabel: `${capitalizedMonth} ${year}`,
    periodRange: `1 – ${lastDay} ${capitalizedMonth} ${year}`,
  };
}

function hasValidBaliCoordinates(lat: number | null, lng: number | null): boolean {
  if (lat === null || lng === null) return false;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (lat === 0 && lng === 0) return false;
  return lat >= -9.3 && lat <= -7.7 && lng >= 114.0 && lng <= 116.1;
}

/**
 * Queries live public project data from Supabase (`public.projects` + relations)
 * for the SOROT Homepage in a single round-trip. Never substitutes mock data on failure.
 */
const fetchHomepageDataCached = unstable_cache(
  async (): Promise<Extract<FetchHomepageOutcome, { ok: true }>> => {
    const period = getMakassarCurrentPeriod();
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("projects")
      .select(
        `
        id,
        code,
        name,
        description,
        status,
        progress,
        budget_ceiling,
        realization,
        contractor,
        start_date,
        end_date,
        latitude,
        longitude,
        funding_source,
        is_planned,
        created_at,
        updated_at,
        agencies!projects_agency_id_fkey ( id, name ),
        regions!projects_region_id_fkey ( id, name ),
        project_categories!projects_category_id_fkey ( id, name ),
        project_media ( id, file_path, file_type, created_at )
      `
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[Homepage] Failed to query public.projects:", error.message);
      throw new Error("Gagal memuat data pembangunan dari database Supabase.");
    }

    const rows = data ?? [];
    const activeRows = rows.filter((row) => !row.is_planned);

    const mapRowToSummary = (row: (typeof rows)[number]): PublicProjectSummary => {
      const agencyRel = Array.isArray(row.agencies) ? row.agencies[0] : row.agencies;
      const regionRel = Array.isArray(row.regions) ? row.regions[0] : row.regions;
      const categoryRel = Array.isArray(row.project_categories)
        ? row.project_categories[0]
        : row.project_categories;
      const categoryName = categoryRel?.name ?? "Lainnya";

      const mediaList: JoinedMediaRow[] = Array.isArray(row.project_media)
        ? [...row.project_media].sort(
            (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )
        : [];
      const primaryImage = mediaList.find((m) => isImageMedia(m.file_type, m.file_path));

      return {
        id: row.id,
        code: row.code,
        name: row.name,
        category: categoryName,
        region: regionRel?.name ?? "Provinsi Bali",
        agency: agencyRel?.name ?? "Instansi Pelaksana",
        budgetCeiling: Number(row.budget_ceiling ?? 0),
        realization: Number(row.realization ?? 0),
        progress: Number(row.progress ?? 0),
        status: row.status as ProjectStatus,
        contractor: row.contractor ?? "",
        startDate: row.start_date,
        endDate: row.end_date,
        latitude: row.latitude ?? 0,
        longitude: row.longitude ?? 0,
        fundingSource: row.funding_source ?? "",
        description: row.description ?? "",
        imageUrl: primaryImage
          ? resolveProjectMediaUrl(supabase, primaryImage.file_path)
          : getCategoryFallbackImage(categoryName),
        isPlanned: Boolean(row.is_planned),
        updatedAt: row.updated_at,
      };
    };

    const latestProjects = activeRows.map(mapRowToSummary);
    const mapProjects = rows
      .filter((row) => hasValidBaliCoordinates(row.latitude, row.longitude))
      .map(mapRowToSummary);

    // Collect actual project_media images from registered projects, prioritizing status === 'completed'
    const sortedForMedia = [...rows].sort((a, b) => {
      const aCompleted = a.status === "completed" ? 0 : 1;
      const bCompleted = b.status === "completed" ? 0 : 1;
      return aCompleted - bCompleted;
    });

    const completedProjectPhotos: HomepageCompletedPhoto[] = [];
    for (const row of sortedForMedia) {
      const mediaList: JoinedMediaRow[] = Array.isArray(row.project_media)
        ? [...row.project_media].sort(
            (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )
        : [];
      for (const m of mediaList) {
        if (isImageMedia(m.file_type, m.file_path)) {
          completedProjectPhotos.push({
            id: m.id,
            url: resolveProjectMediaUrl(supabase, m.file_path),
            projectName: row.name,
          });
        }
      }
    }

    const statistics: HomepageStatisticsData = {
      totalProjects: activeRows.length,
      ongoingProjects: activeRows.filter((row) => row.status === "ongoing").length,
      completedProjects: activeRows.filter((row) => row.status === "completed").length,
      riskProjects: rows.filter((row) => {
        if (row.is_planned || row.status === "planned" || !row.start_date || !row.end_date) {
          return false;
        }
        return (
          calculateProjectRisk({
            startDate: row.start_date,
            endDate: row.end_date,
            actualProgress: Number(row.progress ?? 0),
            budgetCeiling: Number(row.budget_ceiling ?? 0),
            realization: Number(row.realization ?? 0),
          }).riskLevel === "high"
        );
      }).length,
      reportingYear: period.year,
    };

    const hasProjects = activeRows.length > 0;
    const totalBudgetCeiling = hasProjects
      ? activeRows.reduce((acc, row) => acc + Number(row.budget_ceiling ?? 0), 0)
      : null;
    const cumulativeRealization = hasProjects
      ? activeRows.reduce((acc, row) => acc + Number(row.realization ?? 0), 0)
      : null;
    const cumulativeAbsorptionRate =
      totalBudgetCeiling !== null && totalBudgetCeiling > 0 && cumulativeRealization !== null
        ? Math.round((cumulativeRealization / totalBudgetCeiling) * 1000) / 10
        : null;
    const averagePhysicalProgress = hasProjects
      ? Math.round(
          (activeRows.reduce((acc, row) => acc + Number(row.progress ?? 0), 0) /
            activeRows.length) *
            10
        ) / 10
      : null;

    // Group budget allocation by sector/category without duplicating joined rows
    const sectorMap = new Map<string, { projectCount: number; amount: number }>();
    for (const row of activeRows) {
      const categoryRel = Array.isArray(row.project_categories)
        ? row.project_categories[0]
        : row.project_categories;
      const sectorName = categoryRel?.name ?? "Lainnya";
      const current = sectorMap.get(sectorName) ?? { projectCount: 0, amount: 0 };
      sectorMap.set(sectorName, {
        projectCount: current.projectCount + 1,
        amount: current.amount + Number(row.budget_ceiling ?? 0),
      });
    }

    const sectors: HomepageSectorAllocation[] = Array.from(sectorMap.entries())
      .map(([sector, info]) => ({
        sector,
        projectCount: info.projectCount,
        amount: info.amount,
        percentage:
          totalBudgetCeiling && totalBudgetCeiling > 0
            ? Math.round((info.amount / totalBudgetCeiling) * 1000) / 10
            : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 4);

    return {
      ok: true,
      data: {
        statistics,
        latestProjects,
        mapProjects,
        completedProjectPhotos,
        budgetReport: {
          reportingYear: period.year,
          monthLabel: period.monthLabel,
          periodRange: period.periodRange,
          totalBudgetCeiling,
          monthlyRealization: null, // Schema does not yet have a dated transaction/realization table
          cumulativeAbsorptionRate,
          averagePhysicalProgress,
          sectors,
          hasProjects,
        },
      },
    };
  },
  ["public-homepage-data"],
  {
    revalidate: SOROT_CACHE_TTL.projectsSeconds,
    tags: [
      SOROT_CACHE_TAGS.homepage,
      SOROT_CACHE_TAGS.projects,
      SOROT_CACHE_TAGS.categories,
      SOROT_CACHE_TAGS.regions,
      SOROT_CACHE_TAGS.agencies,
      SOROT_CACHE_TAGS.news,
    ],
  }
);

export async function fetchHomepageDataFromSupabase(): Promise<FetchHomepageOutcome> {
  try {
    return await fetchHomepageDataCached();
  } catch (err) {
    console.error("[Homepage] Unexpected Supabase error:", err);
    return {
      ok: false,
      errorMessage:
        err instanceof Error
          ? err.message
          : "Terjadi gangguan koneksi saat memuat data pembangunan Bali.",
    };
  }
}
