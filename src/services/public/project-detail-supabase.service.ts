import { unstable_cache } from "next/cache";
import { SOROT_CACHE_TAGS, SOROT_CACHE_TTL } from "@/lib/cache/cache-tags";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import { getCategoryFallbackImage } from "@/services/public/project-supabase.service";
import type {
  BudgetAllocationCategory,
  BudgetDocumentItem,
  BudgetExpenditureRecord,
  BudgetRevisionRecord,
  ProjectContractInfo,
  ProjectLocationDetail,
  ProjectStakeholder,
  ProjectStatus,
  PublicProjectSummary,
  TimelineDocument,
  TimelinePhoto,
} from "@/types/project.types";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface LiveProjectUpdate {
  id: string;
  progress: number;
  notes: string;
  title: string;
  stageLabel: string;
  evidenceCaption: string | null;
  photos: TimelinePhoto[];
  documents: TimelineDocument[];
  createdAt: string;
}

export interface LiveProjectSupportingDocument {
  id: string;
  title: string;
  docType: string;
  fileName: string;
  fileSizeLabel: string;
  publishedAt: string;
  summary: string;
  fileUrl?: string;
  storagePath?: string;
}

export interface LiveProjectRichMetadata {
  scopeOfWork: string[];
  stakeholders: ProjectStakeholder[];
  contractInfo: Partial<ProjectContractInfo> | null;
  locationDetail: Partial<ProjectLocationDetail> | null;
  supportingDocuments: LiveProjectSupportingDocument[];
  budgetData: {
    categories: BudgetAllocationCategory[];
    expenditures: BudgetExpenditureRecord[];
    documents: BudgetDocumentItem[];
    revisions: BudgetRevisionRecord[];
  };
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
  targetProgress: number | null;
  progressGap: number | null;
  richMetadata: LiveProjectRichMetadata;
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
  supabase: ReturnType<typeof createSupabasePublicClient>,
  filePath: string
): string {
  const rawPath = filePath.trim();
  if (
    rawPath.startsWith("http://") ||
    rawPath.startsWith("https://") ||
    rawPath.startsWith("/") ||
    rawPath.startsWith("data:")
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
async function queryPublicProjectDetailUncached(
  param: string
): Promise<Exclude<FetchProjectDetailOutcome, { status: "error" }>> {
  const supabase = createSupabasePublicClient();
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
        image_url,
        scope_of_work,
        stakeholders,
        contract_info,
        location_detail,
        supporting_documents,
        budget_data,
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
      throw new Error(
        "Gagal memuat detail proyek dari database. Silakan coba beberapa saat lagi."
      );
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
        .select("id, progress, notes, title, stage_label, evidence_caption, photos, documents, created_at")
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
        .eq("category_id", row.category_id)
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
      imageUrl:
        row.image_url?.trim() ||
        primaryImage?.url ||
        getCategoryFallbackImage(categoryName),
      isPlanned: Boolean(row.is_planned),
      updatedAt: row.updated_at,
    };

    const isPlannedFlag = Boolean(row.is_planned) || row.status === "planned";
    const canComputeTarget = !isPlannedFlag && Boolean(row.start_date && row.end_date);
    const riskAssessment = canComputeTarget
      ? calculateProjectRisk({
          startDate: row.start_date,
          endDate: row.end_date,
          actualProgress: project.progress,
          budgetCeiling: project.budgetCeiling,
          realization: project.realization,
        })
      : null;

    const rawBudget =
      row.budget_data && typeof row.budget_data === "object" && !Array.isArray(row.budget_data)
        ? (row.budget_data as Record<string, unknown>)
        : {};

    const rawSupportingDocs = Array.isArray(row.supporting_documents)
      ? (row.supporting_documents as unknown as Partial<LiveProjectSupportingDocument>[])
      : [];
    const supportingDocuments: LiveProjectSupportingDocument[] = rawSupportingDocs
      .filter((doc) => Boolean(doc && typeof doc === "object" && (doc.title || doc.fileName)))
      .map((doc, idx) => {
        const rawUrl = typeof doc.fileUrl === "string" ? doc.fileUrl.trim() : "";
        const rawStoragePath = typeof doc.storagePath === "string" ? doc.storagePath.trim() : "";
        const resolvedUrl = rawUrl
          ? resolveProjectMediaUrl(supabase, rawUrl)
          : rawStoragePath
            ? resolveProjectMediaUrl(supabase, rawStoragePath)
            : undefined;

        return {
          id: typeof doc.id === "string" && doc.id.trim() ? doc.id : `sdoc-${idx}`,
          title:
            typeof doc.title === "string" && doc.title.trim()
              ? doc.title.trim()
              : doc.fileName || "Dokumen Pendukung",
          docType:
            typeof doc.docType === "string" && doc.docType.trim()
              ? doc.docType.trim()
              : "Lainnya",
          fileName: typeof doc.fileName === "string" ? doc.fileName : "",
          fileSizeLabel:
            typeof doc.fileSizeLabel === "string" && doc.fileSizeLabel.trim()
              ? doc.fileSizeLabel
              : "-",
          publishedAt:
            typeof doc.publishedAt === "string" && doc.publishedAt.trim()
              ? doc.publishedAt
              : row.updated_at,
          summary: typeof doc.summary === "string" ? doc.summary : "",
          fileUrl: resolvedUrl,
          storagePath: rawStoragePath || undefined,
        };
      });

    const richMetadata: LiveProjectRichMetadata = {
      scopeOfWork: Array.isArray(row.scope_of_work)
        ? row.scope_of_work.filter((s): s is string => typeof s === "string")
        : [],
      stakeholders: Array.isArray(row.stakeholders)
        ? (row.stakeholders as unknown as ProjectStakeholder[])
        : [],
      contractInfo:
        row.contract_info && typeof row.contract_info === "object" && !Array.isArray(row.contract_info)
          ? (row.contract_info as Partial<ProjectContractInfo>)
          : null,
      locationDetail:
        row.location_detail && typeof row.location_detail === "object" && !Array.isArray(row.location_detail)
          ? (row.location_detail as Partial<ProjectLocationDetail>)
          : null,
      supportingDocuments,
      budgetData: {
        categories: Array.isArray(rawBudget.categories)
          ? (rawBudget.categories as BudgetAllocationCategory[])
          : [],
        expenditures: Array.isArray(rawBudget.expenditures)
          ? (rawBudget.expenditures as BudgetExpenditureRecord[])
          : [],
        documents: Array.isArray(rawBudget.documents)
          ? (rawBudget.documents as BudgetDocumentItem[])
          : [],
        revisions: Array.isArray(rawBudget.revisions)
          ? (rawBudget.revisions as BudgetRevisionRecord[])
          : [],
      },
    };

    const updates: LiveProjectUpdate[] = (updatesRes.data ?? []).map((item) => {
      let rawPhotos: unknown[] = [];
      if (Array.isArray(item.photos)) {
        rawPhotos = item.photos;
      } else if (typeof item.photos === "string" && item.photos.trim().startsWith("[")) {
        try {
          const parsed = JSON.parse(item.photos);
          if (Array.isArray(parsed)) rawPhotos = parsed;
        } catch {
          rawPhotos = [];
        }
      }

      const photos: TimelinePhoto[] = rawPhotos
        .map((entry, idx): TimelinePhoto | null => {
          if (typeof entry === "string") {
            const trimmed = entry.trim();
            if (!trimmed) return null;
            return {
              id: `${item.id}-photo-${idx}`,
              url: resolveProjectMediaUrl(supabase, trimmed),
              caption: item.title || "Foto lapangan",
              date: item.created_at,
            };
          }

          if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
            return null;
          }

          const p = entry as Record<string, unknown>;
          const rawUrl = [p.url, p.publicUrl, p.fileUrl, p.storagePath, p.filePath, p.file_path]
            .find((val): val is string => typeof val === "string" && val.trim().length > 0)
            ?.trim();

          if (!rawUrl) return null;

          return {
            id: typeof p.id === "string" && p.id.trim() ? p.id : `${item.id}-photo-${idx}`,
            url: resolveProjectMediaUrl(supabase, rawUrl),
            caption:
              typeof p.caption === "string" && p.caption.trim()
                ? p.caption.trim()
                : item.title || "Foto lapangan",
            date:
              typeof p.date === "string" && p.date.trim() ? p.date.trim() : item.created_at,
            phaseLabel:
              typeof p.phaseLabel === "string" && p.phaseLabel.trim()
                ? p.phaseLabel.trim()
                : undefined,
          };
        })
        .filter((photo): photo is TimelinePhoto => photo !== null);

      const rawDocs: unknown[] = Array.isArray(item.documents) ? item.documents : [];
      const documents: TimelineDocument[] = rawDocs
        .filter((d): d is Record<string, unknown> => Boolean(d && typeof d === "object" && !Array.isArray(d)))
        .map((d, idx) => {
          const rawDocUrl = [d.url, d.fileUrl, d.publicUrl, d.storagePath]
            .find((val): val is string => typeof val === "string" && val.trim().length > 0)
            ?.trim();

          return {
            id: typeof d.id === "string" ? d.id : `${item.id}-doc-${idx}`,
            title: typeof d.title === "string" ? d.title : "Dokumen Pendukung",
            fileType: typeof d.fileType === "string" ? d.fileType : typeof d.type === "string" ? d.type : "PDF",
            sizeLabel: typeof d.sizeLabel === "string" ? d.sizeLabel : typeof d.size === "string" ? d.size : "-",
            url: rawDocUrl ? resolveProjectMediaUrl(supabase, rawDocUrl) : undefined,
          };
        });

      return {
        id: item.id,
        progress: Number(item.progress ?? 0),
        notes: item.notes,
        title: item.title || "Pembaruan Progres Lapangan",
        stageLabel: item.stage_label || "Pelaksanaan",
        evidenceCaption: item.evidence_caption ?? null,
        photos,
        documents,
        createdAt: item.created_at,
      };
    });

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
        targetProgress: riskAssessment?.targetProgress ?? null,
        progressGap: riskAssessment?.progressGap ?? null,
        richMetadata,
        availability: {
          hasCoordinates: row.latitude !== null && row.longitude !== null,
          hasContractor: Boolean(row.contractor && row.contractor.trim().length > 0),
          hasFundingSource: Boolean(row.funding_source && row.funding_source.trim().length > 0),
          hasDescription: Boolean(row.description && row.description.trim().length > 0),
          hasTargetProgress: Boolean(riskAssessment),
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
}

export async function fetchPublicProjectDetailFromSupabase(
  rawParam: string
): Promise<FetchProjectDetailOutcome> {
  const param = decodeURIComponent(rawParam).trim();
  if (!param) {
    return { status: "not_found" };
  }

  const getCachedDetail = unstable_cache(
    async (projectParam: string) => queryPublicProjectDetailUncached(projectParam),
    ["public-project-detail", param],
    {
      revalidate: SOROT_CACHE_TTL.projectsSeconds,
      tags: [
        SOROT_CACHE_TAGS.projects,
        SOROT_CACHE_TAGS.projectDetail(param),
        SOROT_CACHE_TAGS.feedbacks,
        SOROT_CACHE_TAGS.categories,
        SOROT_CACHE_TAGS.regions,
        SOROT_CACHE_TAGS.agencies,
      ],
    }
  );

  try {
    return await getCachedDetail(param);
  } catch (err) {
    console.error("[ProjectDetail] Unexpected Supabase error:", err);
    return {
      status: "error",
      errorMessage:
        err instanceof Error
          ? err.message
          : "Terjadi gangguan saat menghubungi database proyek. Silakan coba muat ulang halaman.",
    };
  }
}
