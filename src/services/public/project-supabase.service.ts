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

/**
 * Queries live public project records directly from Supabase (public.projects)
 * along with agencies, regions, project_categories, and project_media under RLS.
 */
const fetchPublicProjectsCached = unstable_cache(
  async (): Promise<Extract<FetchPublicProjectsOutcome, { ok: true }>> => {
    const supabase = createSupabasePublicClient();

    const [projectsRes, regionsRes, categoriesRes] = await Promise.all([
      supabase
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
          image_url,
          created_at,
          updated_at,
          agencies!projects_agency_id_fkey ( id, name ),
          regions!projects_region_id_fkey ( id, name ),
          project_categories!projects_category_id_fkey ( id, name ),
          project_media ( id, file_path, file_type, caption, created_at )
        `
        )
        .neq("status", "planned")
        .eq("is_planned", false)
        .order("updated_at", { ascending: false }),
      supabase
        .from("regions")
        .select("id, name")
        .in("type", ["regency", "city"])
        .order("name", { ascending: true }),
      supabase
        .from("project_categories")
        .select("id, name")
        .order("name", { ascending: true }),
    ]);

    if (projectsRes.error) {
      throw new Error(
        "Gagal memuat daftar proyek dari database. Pastikan koneksi jaringan dan kebijakan akses publik tersedia."
      );
    }

    const rows = projectsRes.data ?? [];

    const projects: PublicProjectSummary[] = rows.map((row) => {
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
      let imageUrl = getCategoryFallbackImage(categoryName);

      if (
        rawCoverUrl &&
        (rawCoverUrl.startsWith("http://") ||
          rawCoverUrl.startsWith("https://") ||
          rawCoverUrl.startsWith("/") ||
          rawCoverUrl.startsWith("data:"))
      ) {
        imageUrl = rawCoverUrl;
      } else if (primaryImage?.file_path) {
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
        status: row.status,
        contractor: row.contractor ?? "-",
        startDate: row.start_date,
        endDate: row.end_date,
        latitude: row.latitude ?? 0,
        longitude: row.longitude ?? 0,
        fundingSource: row.funding_source ?? "-",
        description: row.description ?? "",
        imageUrl,
        isPlanned: Boolean(row.is_planned),
        updatedAt: row.updated_at,
      };
    });

    const regionOptions =
      regionsRes.data && regionsRes.data.length > 0
        ? regionsRes.data.map((r) => r.name)
        : Array.from(new Set(projects.map((p) => p.region))).sort((a, b) =>
            a.localeCompare(b, "id")
          );

    const categoryOptions =
      categoriesRes.data && categoriesRes.data.length > 0
        ? categoriesRes.data.map((c) => c.name)
        : Array.from(new Set(projects.map((p) => p.category))).sort((a, b) =>
            a.localeCompare(b, "id")
          );

    return {
      ok: true,
      projects,
      regionOptions,
      categoryOptions,
    };
  },
  ["public-projects-list"],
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
    return await fetchPublicProjectsCached();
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
