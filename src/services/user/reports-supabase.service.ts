import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ReportPriority, ReportStatus } from "@/lib/constants/report-status";
import type {
  UserReportDetail,
  UserReportMediaItem,
  UserReportSummary,
  UserReportTimelineEntry,
} from "@/types/report.types";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatReportCode(reportId: string): string {
  return `RPT-${reportId.slice(0, 8).toUpperCase()}`;
}

function extractCoordinatesFromLocation(
  location: string
): { latitude: number; longitude: number } | undefined {
  const match = location.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
  if (!match) return undefined;

  const latitude = Number(match[1]);
  const longitude = Number(match[2]);
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return undefined;
  }

  return { latitude, longitude };
}

function resolveReportMediaUrl(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  filePath: string
): string {
  const raw = filePath.trim();
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("/")) {
    return raw;
  }
  const normalized = raw.replace(/^report-media\//, "");
  const { data } = supabase.storage.from("report-media").getPublicUrl(normalized);
  return data.publicUrl;
}

export type FetchUserReportsOutcome =
  | { status: "unauthenticated" }
  | { status: "ok"; reports: UserReportSummary[] }
  | { status: "error"; errorMessage: string };

/**
 * Fetches all reports belonging to the currently authenticated citizen from `public.reports`.
 */
export async function fetchUserReportsFromSupabase(): Promise<FetchUserReportsOutcome> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { status: "unauthenticated" };
    }

    const { data, error } = await supabase
      .from("reports")
      .select(
        `
        id,
        project_id,
        title,
        location,
        category,
        priority,
        status,
        created_at,
        updated_at,
        projects!reports_project_id_fkey ( id, code, name )
      `
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[MyReports] Failed to query public.reports:", error.message);
      return {
        status: "error",
        errorMessage: "Gagal memuat daftar laporan Anda dari database.",
      };
    }

    const reports: UserReportSummary[] = (data ?? []).map((row) => {
      const projectRel = Array.isArray(row.projects) ? row.projects[0] : row.projects;
      return {
        id: row.id,
        code: formatReportCode(row.id),
        title: row.title,
        projectId: row.project_id,
        projectName: projectRel?.name ?? "Proyek Pembangunan Bali",
        location: row.location,
        category: row.category,
        priority: row.priority as ReportPriority,
        status: row.status as ReportStatus,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    });

    return { status: "ok", reports };
  } catch (err) {
    console.error("[MyReports] Unexpected Supabase error:", err);
    return {
      status: "error",
      errorMessage: "Terjadi gangguan koneksi saat memuat daftar laporan Anda.",
    };
  }
}

export type FetchUserReportDetailOutcome =
  | { status: "unauthenticated" }
  | { status: "not_found" }
  | { status: "ok"; report: UserReportDetail }
  | { status: "error"; errorMessage: string };

const STATUS_ACTIVITY_LABELS: Record<ReportStatus, string> = {
  received: "Laporan Diterima",
  verified: "Laporan Diverifikasi",
  in_progress: "Ditindaklanjuti di Lapangan",
  resolved: "Laporan Selesai",
  rejected: "Laporan Ditolak",
};

/**
 * Fetches full detail of a single citizen report from `public.reports`, `public.report_media`,
 * and `public.report_status_histories`.
 */
export async function fetchUserReportDetailFromSupabase(
  rawId: string
): Promise<FetchUserReportDetailOutcome> {
  const reportId = decodeURIComponent(rawId).trim();
  if (!reportId || !UUID_REGEX.test(reportId)) {
    return { status: "not_found" };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { status: "unauthenticated" };
    }

    const [reportRes, mediaRes, historyRes] = await Promise.all([
      supabase
        .from("reports")
        .select(
          `
          id,
          project_id,
          title,
          description,
          location,
          latitude,
          longitude,
          category,
          priority,
          status,
          created_at,
          updated_at,
          projects!reports_project_id_fkey (
            id,
            code,
            name,
            latitude,
            longitude,
            agencies!projects_agency_id_fkey ( name )
          )
        `
        )
        .eq("id", reportId)
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("report_media")
        .select("id, file_path, uploaded_by_role, caption, created_at")
        .eq("report_id", reportId)
        .order("created_at", { ascending: true }),
      supabase
        .from("report_status_histories")
        .select("id, previous_status, new_status, notes, created_at")
        .eq("report_id", reportId)
        .order("created_at", { ascending: true }),
    ]);

    if (reportRes.error) {
      console.error("[ReportDetail] Failed to query public.reports:", reportRes.error.message);
      return {
        status: "error",
        errorMessage: "Gagal memuat detail laporan dari database.",
      };
    }

    const row = reportRes.data;
    if (!row) {
      return { status: "not_found" };
    }

    const projectRel = Array.isArray(row.projects) ? row.projects[0] : row.projects;
    const agencyRel = projectRel?.agencies
      ? Array.isArray(projectRel.agencies)
        ? projectRel.agencies[0]
        : projectRel.agencies
      : null;

    const agencyName = agencyRel?.name ?? "Instansi Pelaksana";

    const mediaRows = mediaRes.data ?? [];
    const citizenPhotos: UserReportMediaItem[] = mediaRows
      .filter((media) => media.uploaded_by_role !== "government")
      .map((media, idx) => ({
        id: media.id,
        url: resolveReportMediaUrl(supabase, media.file_path),
        caption: media.caption || `Foto bukti laporan #${idx + 1}`,
        uploadedAt: media.created_at,
        kind: "citizen_initial",
      }));

    const followUpPhotos: UserReportMediaItem[] = mediaRows
      .filter((media) => media.uploaded_by_role === "government")
      .map((media, idx) => ({
        id: media.id,
        url: resolveReportMediaUrl(supabase, media.file_path),
        caption: media.caption || `Foto tindak lanjut instansi #${idx + 1}`,
        uploadedAt: media.created_at,
        kind: "agency_followup",
      }));

    const timeline: UserReportTimelineEntry[] = (historyRes.data ?? []).map((entry) => {
      const nextStatus = entry.new_status as ReportStatus;
      return {
        id: entry.id,
        activityTitle: STATUS_ACTIVITY_LABELS[nextStatus] ?? "Pembaruan Status",
        status: nextStatus,
        timestamp: entry.created_at,
        notes: entry.notes ?? "Status laporan diperbarui.",
        actorName: agencyName,
      };
    });

    const stageDates: Partial<Record<ReportStatus, string>> = {
      received: row.created_at,
    };
    for (const entry of historyRes.data ?? []) {
      const nextStatus = entry.new_status as ReportStatus;
      if (!stageDates[nextStatus]) {
        stageDates[nextStatus] = entry.created_at;
      }
    }

    const latestWithNotes = [...(historyRes.data ?? [])]
      .reverse()
      .find((entry) => Boolean(entry.notes && entry.notes.trim().length > 0));

    const agencyResponse = latestWithNotes
      ? {
          agencyName,
          respondedAt: latestWithNotes.created_at,
          message: latestWithNotes.notes ?? "",
          rejectionReason:
            row.status === "rejected" ? (latestWithNotes.notes ?? undefined) : undefined,
        }
      : null;

    const hasReportCoords =
      typeof row.latitude === "number" &&
      typeof row.longitude === "number" &&
      Number.isFinite(row.latitude) &&
      Number.isFinite(row.longitude);

    const hasProjectCoords =
      typeof projectRel?.latitude === "number" &&
      typeof projectRel?.longitude === "number" &&
      Number.isFinite(projectRel.latitude) &&
      Number.isFinite(projectRel.longitude);
    const parsedProblemCoords = extractCoordinatesFromLocation(row.location);
    const resolvedProblemCoords = hasReportCoords
      ? {
          latitude: row.latitude as number,
          longitude: row.longitude as number,
        }
      : parsedProblemCoords;

    const detail: UserReportDetail = {
      id: row.id,
      code: formatReportCode(row.id),
      title: row.title,
      projectId: row.project_id,
      projectName: projectRel?.name ?? "Proyek Pembangunan Bali",
      projectCode: projectRel?.code ?? "-",
      agencyName,
      location: row.location,
      category: row.category,
      priority: row.priority as ReportPriority,
      status: row.status as ReportStatus,
      incidentDate: row.created_at,
      description: row.description,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      projectCoordinates: hasProjectCoords
        ? {
            latitude: projectRel!.latitude as number,
            longitude: projectRel!.longitude as number,
          }
        : resolvedProblemCoords,
      problemCoordinates: resolvedProblemCoords,
      stageDates,
      timeline,
      agencyResponse,
      citizenPhotos,
      followUpPhotos,
    };

    return { status: "ok", report: detail };
  } catch (err) {
    console.error("[ReportDetail] Unexpected Supabase error:", err);
    return {
      status: "error",
      errorMessage: "Terjadi gangguan koneksi saat memuat detail laporan.",
    };
  }
}
