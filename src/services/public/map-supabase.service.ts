import { unstable_cache } from "next/cache";
import { SOROT_CACHE_TAGS, SOROT_CACHE_TTL } from "@/lib/cache/cache-tags";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { getCategoryFallbackImage } from "@/services/public/project-supabase.service";
import type { ProjectGeoFeature, ProjectGeoFeatureCollection } from "@/services/public/map.service";
import type { ProjectStatus } from "@/types/project.types";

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

export type FetchMapProjectsOutcome =
  | {
      ok: true;
      collection: ProjectGeoFeatureCollection;
      totalProjectsCount: number;
      unmappedProjectsCount: number;
    }
  | {
      ok: false;
      errorMessage: string;
    };

/**
 * Queries public projects directly from Supabase (`public.projects`) along with
 * region, category, and media relations for the interactive Bali map.
 * Projects without valid latitude/longitude are counted in unmappedProjectsCount
 * and never given fabricated coordinates.
 */
const fetchMapProjectsCached = unstable_cache(
  async (): Promise<Extract<FetchMapProjectsOutcome, { ok: true }>> => {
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
        start_date,
        end_date,
        latitude,
        longitude,
        is_planned,
        regions!projects_region_id_fkey ( id, name ),
        project_categories!projects_category_id_fkey ( id, name ),
        project_media ( id, file_path, file_type, caption, created_at )
      `
      )
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("[PublicMap] Failed to query public.projects:", error.message);
      throw new Error(
        "Gagal memuat data sebaran proyek dari database. Silakan coba beberapa saat lagi."
      );
    }

    const rows = data ?? [];
    const features: ProjectGeoFeature[] = [];
    let unmappedProjectsCount = 0;

    for (const row of rows) {
      const hasValidCoords =
        row.latitude !== null &&
        row.longitude !== null &&
        Number.isFinite(row.latitude) &&
        Number.isFinite(row.longitude);

      if (!hasValidCoords) {
        unmappedProjectsCount += 1;
        continue;
      }

      const regionRelation = Array.isArray(row.regions) ? row.regions[0] : row.regions;
      const categoryRelation = Array.isArray(row.project_categories)
        ? row.project_categories[0]
        : row.project_categories;

      const categoryName = categoryRelation?.name ?? "Belum tersedia";
      const regionName = regionRelation?.name ?? "Belum tersedia";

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

      features.push({
        type: "Feature",
        id: row.id,
        geometry: {
          type: "Point",
          coordinates: [row.longitude as number, row.latitude as number],
        },
        properties: {
          id: row.id,
          code: row.code,
          name: row.name,
          category: categoryName,
          region: regionName,
          status: row.status as ProjectStatus,
          progress: Number(row.progress ?? 0),
          budgetCeiling: Number(row.budget_ceiling ?? 0),
          description: row.description ?? "",
          imageUrl,
          startDate: row.start_date,
          endDate: row.end_date,
          isPlanned: Boolean(row.is_planned),
        },
      });
    }

    return {
      ok: true,
      collection: {
        type: "FeatureCollection",
        features,
      },
      totalProjectsCount: rows.length,
      unmappedProjectsCount,
    };
  },
  ["public-map-projects"],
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

export async function fetchMapProjectsFromSupabase(): Promise<FetchMapProjectsOutcome> {
  try {
    return await fetchMapProjectsCached();
  } catch (err) {
    console.error("[PublicMap] Unexpected Supabase error:", err);
    return {
      ok: false,
      errorMessage:
        err instanceof Error
          ? err.message
          : "Tidak dapat terhubung ke layanan database saat ini. Silakan coba muat ulang halaman.",
    };
  }
}
