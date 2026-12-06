import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getCategoryFallbackImage } from "@/services/public/project-supabase.service";
import type { ProjectStatus, PublicProjectSummary } from "@/types/project.types";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface LiveProjectUpdate {
  id: string;
  progress: number;
  notes: string;
  createdAt: string;
}

export interface LiveProjectMedia {
  id: string;
  url: string;
  filePath: string;
  fileType: string;
  isImage: boolean;
  caption: string | null;
  createdAt: string;
}

export interface LiveProjectFeedback {
  id: string;
  content: string;
  response: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LiveProjectDetailData {
  project: PublicProjectSummary;
  availability: {
    hasCoordinates: boolean;
    hasContractor: boolean;
    hasFundingSource: boolean;
    hasDescription: boolean;
    hasTargetProgress: boolean;
  };
  updates: LiveProjectUpdate[];
  media: LiveProjectMedia[];
  feedbacks: LiveProjectFeedback[];
  relatedProjects: PublicProjectSummary[];
  partialErrors: {
    updates: boolean;
    media: boolean;
    feedbacks: boolean;
    related: boolean;
  };
}

export type FetchProjectDetailOutcome =
  | { status: "ok"; data: LiveProjectDetailData }
  | { status: "not_found" }
  | { status: "error"; errorMessage: string };

interface JoinedMediaRow {
  id: string;
  file_path: string;
  file_type: string;
  caption: string | null;
  created_at: string;
}

function isImageMedia(fileType: string, filePath: string): boolean {
  const normalized = fileType.toLowerCase();
  if (normalized === "pdf" || normalized === "application/pdf") {
    return false;
  }
  return (
    normalized === "image" ||
    normalized.startsWith("image/") ||
    /\.(jpe?g|png|webp)$/i.test(filePath)
  );
}

function resolveProjectMediaUrl(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  filePath: string
): string {
  const rawPath = filePath.trim();
  if (
    rawPath.startsWith("http://") ||
    rawPath.startsWith("https://") ||
    rawPath.startsWith("/")
  ) {
    return rawPath;
  }
  const normalizedBucketPath = rawPath.replace(/^project-media\//, "");
  const { data } = supabase.storage
    .from("project-media")
    .getPublicUrl(normalizedBucketPath);
  return data.publicUrl;
}

/**
 * Queries a single public project from Supabase by its human-readable project `code`
 * (or UUID `id` if a UUID is passed), plus optional related updates, media, feedbacks,
 * and related projects under RLS.
 */
export async function fetchPublicProjectDetailFromSupabase(
  rawParam: string
): Promise<FetchProjectDetailOutcome> {
  const param = decodeURIComponent(rawParam).trim();
  if (!param) {
    return { status: "not_found" };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const isUuid = UUID_REGEX.test(param);

    const baseQuery = supabase.from("projects").select(
      `
        id,
        code,
        name,
        category_id,
        region_id,
        agency_id,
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
        project_categories!projects_category_id_fkey ( id, name )
      `
    );

    const projectRes = isUuid
      ? await baseQuery.eq("id", param).maybeSingle()
      : await baseQuery.eq("code", param).maybeSingle();

    if (projectRes.error) {
      console.error("[ProjectDetail] Failed to query public.projects:", projectRes.error.message);
      return {
        status: "error",
        errorMessage:
          "Gagal memuat detail proyek dari database. Silakan coba beberapa saat lagi.",
      };
    }

    const row = projectRes.data;
    if (!row) {
      return { status: "not_found" };
    }

    const agencyRelation = Array.isArray(row.agencies) ? row.agencies[0] : row.agencies;
    const regionRelation = Array.isArray(row.regions) ? row.regions[0] : row.regions;
    const categoryRelation = Array.isArray(row.project_categories)
      ? row.project_categories[0]
      : row.project_categories;

    const categoryName = categoryRelation?.name ?? "Belum tersedia";
    const regionName = regionRelation?.name ?? "Belum tersedia";
    const agencyName = agencyRelation?.name ?? "Belum tersedia";

    const [updatesRes, mediaRes, feedbacksRes, relatedRes] = await Promise.all([
      supabase
        .from("project_updates")
        .select("id, progress, notes, created_at")
        .eq("project_id", row.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("project_media")
        .select("id, file_path, file_type, caption, created_at")
        .eq("project_id", row.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("feedbacks")
        .select("id, content, response, created_at, updated_at")
        .eq("project_id", row.id)
        .order("created_at", { ascending: false }),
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
          updated_at,
          agencies!projects_agency_id_fkey ( id, name ),
          regions!projects_region_id_fkey ( id, name ),
          project_categories!projects_category_id_fkey ( id, name ),
          project_media ( id, file_path, file_type, caption, created_at )
        `
        )
        .neq("id", row.id)
        .or(`category_id.eq.${row.category_id},region_id.eq.${row.region_id}`)
        .order("updated_at", { ascending: false })
        .limit(3),
    ]);

    if (updatesRes.error) {
      console.error("[ProjectDetail] Failed to query project_updates:", updatesRes.error.message);
    }
    if (mediaRes.error) {
      console.error("[ProjectDetail] Failed to query project_media:", mediaRes.error.message);
    }
    if (feedbacksRes.error) {
      console.error("[ProjectDetail] Failed to query feedbacks:", feedbacksRes.error.message);
    }
    if (relatedRes.error) {
      console.error("[ProjectDetail] Failed to query related projects:", relatedRes.error.message);
    }

    const media: LiveProjectMedia[] = (mediaRes.data ?? []).map((item) => ({
      id: item.id,
      url: resolveProjectMediaUrl(supabase, item.file_path),
      filePath: item.file_path,
      fileType: item.file_type,
      isImage: isImageMedia(item.file_type, item.file_path),
      caption: item.caption,
      createdAt: item.created_at,
    }));

    const primaryImage = media.find((item) => item.isImage);

    const project: PublicProjectSummary = {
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
      imageUrl: primaryImage?.url ?? getCategoryFallbackImage(categoryName),
      isPlanned: Boolean(row.is_planned),
      updatedAt: row.updated_at,
    };

    const updates: LiveProjectUpdate[] = (updatesRes.data ?? []).map((item) => ({
      id: item.id,
      progress: Number(item.progress ?? 0),
      notes: item.notes,
      createdAt: item.created_at,
    }));

    const feedbacks: LiveProjectFeedback[] = (feedbacksRes.data ?? []).map((item) => ({
      id: item.id,
      content: item.content,
      response: item.response,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }));

    const relatedProjects: PublicProjectSummary[] = (relatedRes.data ?? []).map((rel) => {
      const relAgency = Array.isArray(rel.agencies) ? rel.agencies[0] : rel.agencies;
      const relRegion = Array.isArray(rel.regions) ? rel.regions[0] : rel.regions;
      const relCategory = Array.isArray(rel.project_categories)
        ? rel.project_categories[0]
        : rel.project_categories;
      const relCatName = relCategory?.name ?? "Lainnya";
      const relMediaList: JoinedMediaRow[] = Array.isArray(rel.project_media)
        ? [...rel.project_media].sort(
            (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )
        : [];
      const relImage = relMediaList.find((m) => isImageMedia(m.file_type, m.file_path));

      return {
        id: rel.id,
        code: rel.code,
        name: rel.name,
        category: relCatName,
        region: relRegion?.name ?? "Provinsi Bali",
        agency: relAgency?.name ?? "Instansi Belum Terverifikasi",
        budgetCeiling: Number(rel.budget_ceiling ?? 0),
        realization: Number(rel.realization ?? 0),
        progress: Number(rel.progress ?? 0),
        status: rel.status as ProjectStatus,
        contractor: rel.contractor ?? "",
        startDate: rel.start_date,
        endDate: rel.end_date,
        latitude: rel.latitude ?? 0,
        longitude: rel.longitude ?? 0,
        fundingSource: rel.funding_source ?? "",
        description: rel.description ?? "",
        imageUrl: relImage
          ? resolveProjectMediaUrl(supabase, relImage.file_path)
          : getCategoryFallbackImage(relCatName),
        isPlanned: Boolean(rel.is_planned),
        updatedAt: rel.updated_at,
      };
    });

    return {
      status: "ok",
      data: {
        project,
        availability: {
          hasCoordinates: row.latitude !== null && row.longitude !== null,
          hasContractor: Boolean(row.contractor && row.contractor.trim().length > 0),
          hasFundingSource: Boolean(row.funding_source && row.funding_source.trim().length > 0),
          hasDescription: Boolean(row.description && row.description.trim().length > 0),
          hasTargetProgress: false,
        },
        updates,
        media,
        feedbacks,
        relatedProjects,
        partialErrors: {
          updates: Boolean(updatesRes.error),
          media: Boolean(mediaRes.error),
          feedbacks: Boolean(feedbacksRes.error),
          related: Boolean(relatedRes.error),
        },
      },
    };
  } catch (err) {
    console.error("[ProjectDetail] Unexpected Supabase error:", err);
    return {
      status: "error",
      errorMessage:
        "Terjadi gangguan saat menghubungi database proyek. Silakan coba muat ulang halaman.",
    };
  }
}
