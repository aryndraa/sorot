import { unstable_cache } from "next/cache";
import { SOROT_CACHE_TAGS, SOROT_CACHE_TTL } from "@/lib/cache/cache-tags";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { PublicProjectSummary } from "@/types/project.types";

const DEFAULT_FALLBACK_IMAGE = "/assets/images/hero-bali-infra.jpg";

export function getCategoryFallbackImage(categoryName: string): string {
  switch (categoryName) {
    case "Jalan & Jembatan":
      return "/assets/images/project-road-bali.jpg";
    case "Drainase":
    case "Air Bersih & Sanitasi":
    case "Irigasi & Sumber Daya Air":
      return "/assets/images/project-drainage-bali.jpg";
    case "Pendidikan & Kesehatan":
      return "/assets/images/project-facility-bali.jpg";
    default:
      return DEFAULT_FALLBACK_IMAGE;
  }
}

interface JoinedMediaRow {
  file_path: string;
  file_type: string;
  created_at: string;
}

const MAX_LISTING_DESCRIPTION_LENGTH = 240;
const MAX_CACHE_PAYLOAD_BYTES = 1_800_000; // Safe margin below Next.js 2 MB unstable_cache limit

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

export type FetchPublicProjectsOutcome =
  | {
      ok: true;
      projects: PublicProjectSummary[];
      regionOptions: string[];
      categoryOptions: string[];
    }
  | {
      ok: false;
      errorMessage: string;
    };

function resolveSafeListingImageUrl(
  supabase: ReturnType<typeof createSupabasePublicClient>,
  rawCoverUrl: string,
  primaryImage: JoinedMediaRow | undefined,
  categoryName: string
): string {
  // Never store Base64 `data:` URIs in Next.js Data Cache (can exceed 2 MB limit).
  if (
    rawCoverUrl &&
    !rawCoverUrl.startsWith("data:") &&
    (rawCoverUrl.startsWith("http://") ||
      rawCoverUrl.startsWith("https://") ||
      rawCoverUrl.startsWith("/"))
  ) {
    return rawCoverUrl;
  }

  if (primaryImage?.file_path) {
    const rawPath = primaryImage.file_path.trim();
    if (rawPath && !rawPath.startsWith("data:")) {
      if (
        rawPath.startsWith("http://") ||
        rawPath.startsWith("https://") ||
        rawPath.startsWith("/")
      ) {
        return rawPath;
      }
      const normalizedBucketPath = rawPath.replace(/^project-media\//, "");
      const { data: publicUrlData } = supabase.storage
        .from("project-media")
        .getPublicUrl(normalizedBucketPath);
      if (publicUrlData?.publicUrl) {
        return publicUrlData.publicUrl;
      }
    }
  }

  return getCategoryFallbackImage(categoryName);
}

async function queryPublicProjectsListUncached(): Promise<PublicProjectSummary[]> {
  const supabase = createSupabasePublicClient();

  const projectsRes = await supabase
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
      end_date,
      latitude,
      longitude,
      is_planned,
      image_url,
      updated_at,
      agencies!projects_agency_id_fkey ( name ),
      regions!projects_region_id_fkey ( name ),
      project_categories!projects_category_id_fkey ( name ),
      project_media ( file_path, file_type, created_at )
    `
    )
    .neq("status", "planned")
    .eq("is_planned", false)
    .order("updated_at", { ascending: false });

  if (projectsRes.error) {
    throw new Error(
      "Gagal memuat daftar proyek dari database. Pastikan koneksi jaringan dan kebijakan akses publik tersedia."
    );
  }

  const rows = projectsRes.data ?? [];

  return rows.map((row) => {
    const agencyRelation = Array.isArray(row.agencies) ? row.agencies[0] : row.agencies;
    const regionRelation = Array.isArray(row.regions) ? row.regions[0] : row.regions;
    const categoryRelation = Array.isArray(row.project_categories)
      ? row.project_categories[0]
      : row.project_categories;

    const categoryName = categoryRelation?.name ?? "Lainnya";
    const regionName = regionRelation?.name ?? "Provinsi Bali";
    const agencyName = agencyRelation?.name ?? "Instansi Belum Terverifikasi";

    const mediaList: JoinedMediaRow[] = Array.isArray(row.project_media)
      ? [...row.project_media].sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
      : [];

    const primaryImage = mediaList.find(isImageMedia);
    const rawCoverUrl = typeof row.image_url === "string" ? row.image_url.trim() : "";
    const imageUrl = resolveSafeListingImageUrl(supabase, rawCoverUrl, primaryImage, categoryName);

    const rawDesc = typeof row.description === "string" ? row.description.trim() : "";
    const compactDescription =
      rawDesc.length > MAX_LISTING_DESCRIPTION_LENGTH
        ? rawDesc.slice(0, MAX_LISTING_DESCRIPTION_LENGTH)
        : rawDesc;

    const rawLat = row.latitude;
    const rawLng = row.longitude;
    const parsedLat =
      rawLat !== null && rawLat !== undefined ? Number(rawLat) : Number.NaN;
    const parsedLng =
      rawLng !== null && rawLng !== undefined ? Number(rawLng) : Number.NaN;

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
      status: row.status,
      contractor: "-",
      startDate: "",
      endDate: row.end_date,
      latitude: Number.isFinite(parsedLat) ? parsedLat : Number.NaN,
      longitude: Number.isFinite(parsedLng) ? parsedLng : Number.NaN,
      fundingSource: "-",
      description: compactDescription,
      imageUrl,
      isPlanned: Boolean(row.is_planned),
      updatedAt: row.updated_at,
    };
  });
}

const fetchPublicRegionOptionsCached = unstable_cache(
  async (): Promise<string[]> => {
    const supabase = createSupabasePublicClient();
    const { data } = await supabase
      .from("regions")
      .select("name")
      .in("type", ["regency", "city"])
      .order("name", { ascending: true });
    return (data ?? []).map((r) => r.name);
  },
  ["public-projects-region-options"],
  {
    revalidate: SOROT_CACHE_TTL.referenceSeconds,
    tags: [SOROT_CACHE_TAGS.regions],
  }
);

const fetchPublicCategoryOptionsCached = unstable_cache(
  async (): Promise<string[]> => {
    const supabase = createSupabasePublicClient();
    const { data } = await supabase
      .from("project_categories")
      .select("name")
      .order("name", { ascending: true });
    return (data ?? []).map((c) => c.name);
  },
  ["public-projects-category-options"],
  {
    revalidate: SOROT_CACHE_TTL.referenceSeconds,
    tags: [SOROT_CACHE_TAGS.categories],
  }
);

/**
 * Queries live public project summaries from Supabase (`public.projects` + relations)
 * with a compact payload guaranteed to stay below Next.js 2 MB Data Cache limit.
 */
const fetchPublicProjectsListCached = unstable_cache(
  async (): Promise<PublicProjectSummary[]> => {
    const projects = await queryPublicProjectsListUncached();
    const payloadBytes = new TextEncoder().encode(JSON.stringify(projects)).length;
    if (payloadBytes > MAX_CACHE_PAYLOAD_BYTES) {
      throw new Error(`CACHE_PAYLOAD_TOO_LARGE:${payloadBytes}`);
    }
    return projects;
  },
  ["public-projects-list-v3"],
  {
    revalidate: SOROT_CACHE_TTL.projectsSeconds,
    tags: [
      SOROT_CACHE_TAGS.projects,
      SOROT_CACHE_TAGS.categories,
      SOROT_CACHE_TAGS.regions,
      SOROT_CACHE_TAGS.agencies,
    ],
  }
);

export async function fetchPublicProjectsFromSupabase(): Promise<FetchPublicProjectsOutcome> {
  try {
    let projects: PublicProjectSummary[];
    try {
      projects = await fetchPublicProjectsListCached();
    } catch (cacheErr) {
      const msg = cacheErr instanceof Error ? cacheErr.message : "";
      if (msg.startsWith("CACHE_PAYLOAD_TOO_LARGE:") || msg.includes("2MB")) {
        console.warn("[PublicProjects] Bypassing Data Cache due to payload size:", msg);
        projects = await queryPublicProjectsListUncached();
      } else {
        throw cacheErr;
      }
    }

    const [cachedRegions, cachedCategories] = await Promise.all([
      fetchPublicRegionOptionsCached().catch(() => [] as string[]),
      fetchPublicCategoryOptionsCached().catch(() => [] as string[]),
    ]);

    const regionOptions =
      cachedRegions.length > 0
        ? cachedRegions
        : Array.from(new Set(projects.map((p) => p.region))).sort((a, b) =>
            a.localeCompare(b, "id")
          );

    const categoryOptions =
      cachedCategories.length > 0
        ? cachedCategories
        : Array.from(new Set(projects.map((p) => p.category))).sort((a, b) =>
            a.localeCompare(b, "id")
          );

    return {
      ok: true,
      projects,
      regionOptions,
      categoryOptions,
    };
  } catch (err) {
    return {
      ok: false,
      errorMessage:
        err instanceof Error
          ? err.message
          : "Tidak dapat terhubung ke layanan database saat ini. Periksa konfigurasi koneksi lalu coba muat ulang halaman.",
    };
  }
}
