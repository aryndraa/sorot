import { unstable_cache } from "next/cache";
import { SOROT_CACHE_TAGS, SOROT_CACHE_TTL } from "@/lib/cache/cache-tags";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { getCategoryFallbackImage } from "@/services/public/project-supabase.service";
import type { ProjectStatus, PublicProjectSummary } from "@/types/project.types";

interface JoinedMediaRow {
  id: string;
  file_path: string;
  file_type: string;
  caption: string | null;
  created_at: string;
}

function isImageMedia(media: JoinedMediaRow): boolean {
  const normalized = media.file_type.toLowerCase();
  if (normalized === "pdf" || normalized === "application/pdf") {
    return false;
  }
  return (
    normalized === "image" ||
    normalized.startsWith("image/") ||
    /\.(jpe?g|png|webp)$/i.test(media.file_path)
  );
}

export type FetchPlannedProjectsOutcome =
  | {
      ok: true;
      projects: PublicProjectSummary[];
    }
  | {
      ok: false;
      errorMessage: string;
    };

/**
 * Queries planned public projects directly from Supabase (`public.projects` where `is_planned = true`)
 * along with agencies, regions, project_categories, and project_media under RLS.
 */
const fetchPlannedProjectsCached = unstable_cache(
  async (): Promise<Extract<FetchPlannedProjectsOutcome, { ok: true }>> => {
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
        project_media ( id, file_path, file_type, caption, created_at )
      `
      )
      .eq("is_planned", true)
      .order("start_date", { ascending: true });

    if (error) {
      console.error("[PlannedProjects] Failed to query public.projects:", error.message);
      throw new Error(
        "Gagal memuat daftar rencana proyek dari database. Silakan coba beberapa saat lagi."
      );
    }

    const projects: PublicProjectSummary[] = (data ?? []).map((row) => {
      const agencyRelation = Array.isArray(row.agencies) ? row.agencies[0] : row.agencies;
      const regionRelation = Array.isArray(row.regions) ? row.regions[0] : row.regions;
      const categoryRelation = Array.isArray(row.project_categories)
        ? row.project_categories[0]
        : row.project_categories;

      const categoryName = categoryRelation?.name ?? "Belum tersedia";
      const regionName = regionRelation?.name ?? "Belum tersedia";
      const agencyName = agencyRelation?.name ?? "Belum tersedia";

      const mediaList: JoinedMediaRow[] = Array.isArray(row.project_media)
        ? [...row.project_media].sort(
            (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )
        : [];

      const primaryImage = mediaList.find(isImageMedia);
      let imageUrl = getCategoryFallbackImage(categoryName);

      if (primaryImage?.file_path) {
        const rawPath = primaryImage.file_path.trim();
        if (
          rawPath.startsWith("http://") ||
          rawPath.startsWith("https://") ||
          rawPath.startsWith("/")
        ) {
          imageUrl = rawPath;
        } else {
          const normalizedBucketPath = rawPath.replace(/^project-media\//, "");
          const { data: publicUrlData } = supabase.storage
            .from("project-media")
            .getPublicUrl(normalizedBucketPath);
          if (publicUrlData?.publicUrl) {
            imageUrl = publicUrlData.publicUrl;
          }
        }
      }

      return {
        id: row.id,
        code: row.code,
        name: row.name,
        category: categoryName,
        region: regionName,
        agency: agencyName,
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
        imageUrl,
        isPlanned: Boolean(row.is_planned),
        updatedAt: row.updated_at,
      };
    });

    return {
      ok: true,
      projects,
    };
  },
  ["public-planned-projects"],
  {
    revalidate: SOROT_CACHE_TTL.projectsSeconds,
    tags: [
      SOROT_CACHE_TAGS.planned,
      SOROT_CACHE_TAGS.projects,
      SOROT_CACHE_TAGS.categories,
      SOROT_CACHE_TAGS.regions,
      SOROT_CACHE_TAGS.agencies,
    ],
  }
);

export async function fetchPlannedProjectsFromSupabase(): Promise<FetchPlannedProjectsOutcome> {
  try {
    return await fetchPlannedProjectsCached();
  } catch (err) {
    console.error("[PlannedProjects] Unexpected Supabase error:", err);
    return {
      ok: false,
      errorMessage:
        err instanceof Error
          ? err.message
          : "Tidak dapat terhubung ke layanan database saat ini. Silakan coba muat ulang halaman.",
    };
  }
}
