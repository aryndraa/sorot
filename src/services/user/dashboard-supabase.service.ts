import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatDateId } from "@/lib/helpers/format-date";
import type { ReportPriority, ReportStatus } from "@/lib/constants/report-status";
import type {
  UserActivityItem,
  UserDashboardData,
  UserDashboardStats,
  UserProfileSummary,
  UserReportSummary,
} from "@/types/report.types";

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "W";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

function formatReportCode(reportId: string): string {
  return `RPT-${reportId.slice(0, 8).toUpperCase()}`;
}

export type FetchUserDashboardOutcome =
  | { status: "unauthenticated" }
  | { status: "ok"; data: UserDashboardData }
  | { status: "error"; errorMessage: string };

/**
 * Fetches live User Dashboard data (`profiles`, `reports`, `feedbacks`) from Supabase
 * for the currently authenticated user. Never returns mock data on query failure.
 */
export async function fetchUserDashboardFromSupabase(): Promise<FetchUserDashboardOutcome> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { status: "unauthenticated" };
    }

    const [profileRes, reportsRes, feedbacksRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name, email, created_at")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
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
          projects!reports_project_id_fkey (
            code,
            name,
            agencies!projects_agency_id_fkey ( name )
          )
        `
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("feedbacks")
        .select(
          `
          id,
          content,
          response,
          created_at,
          updated_at,
          projects!feedbacks_project_id_fkey (
            code,
            name,
            agencies!projects_agency_id_fkey ( name )
          )
        `
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

    if (profileRes.error) {
      console.error("[UserDashboard] Failed to query profiles:", profileRes.error.message);
      return {
        status: "error",
        errorMessage: "Gagal memuat data profil akun Anda dari database.",
      };
    }

    if (reportsRes.error) {
      console.error("[UserDashboard] Failed to query reports:", reportsRes.error.message);
      return {
        status: "error",
        errorMessage: "Gagal memuat statistik laporan Anda dari database.",
      };
    }

    if (feedbacksRes.error) {
      console.error("[UserDashboard] Failed to query feedbacks:", feedbacksRes.error.message);
      return {
        status: "error",
        errorMessage: "Gagal memuat riwayat masukan Anda dari database.",
      };
    }

    const displayName =
      profileRes.data?.full_name?.trim() ||
      (typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name.trim()
        : "") ||
      user.email?.split("@")[0] ||
      "Warga Bali";

    const userSummary: UserProfileSummary = {
      name: displayName,
      email: profileRes.data?.email ?? user.email ?? "",
      region: "Provinsi Bali",
      initials: computeInitials(displayName),
      joinedAt: profileRes.data?.created_at ?? user.created_at,
    };

    const reportRows = reportsRes.data ?? [];
    const reports: UserReportSummary[] = reportRows.map((row) => {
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

    const stats: UserDashboardStats = {
      total: reports.length,
      received: reports.filter((item) => item.status === "received").length,
      inProgress: reports.filter((item) => item.status === "in_progress").length,
      resolved: reports.filter((item) => item.status === "resolved").length,
    };

    type ActivityWithTimestamp = UserActivityItem & { sortTime: number };
    const activities: ActivityWithTimestamp[] = [];

    for (const row of reportRows) {
      const projectRel = Array.isArray(row.projects) ? row.projects[0] : row.projects;
      const agencyRel = projectRel?.agencies
        ? Array.isArray(projectRel.agencies)
          ? projectRel.agencies[0]
          : projectRel.agencies
        : null;
      const agencyName = agencyRel?.name ?? undefined;
      const reportCode = formatReportCode(row.id);

      activities.push({
        id: `act-report-created-${row.id}`,
        type: "submitted",
        entityType: "report",
        actionCategory: "created",
        description: `Anda mengirim laporan "${row.title}" untuk proyek ${projectRel?.name ?? "pembangunan"}.`,
        timestampLabel: formatDateId(row.created_at),
        targetId: row.id,
        targetCode: reportCode,
        targetTitle: row.title,
        agencyName,
        reportId: row.id,
        reportCode,
        reportTitle: row.title,
        sortTime: new Date(row.created_at).getTime(),
      });

      if (row.status !== "received") {
        const statusType =
          row.status === "verified"
            ? "verified"
            : row.status === "resolved"
              ? "resolved"
              : "responded";
        const statusDesc =
          row.status === "verified"
            ? `Laporan "${row.title}" telah diverifikasi oleh instansi terkait.`
            : row.status === "in_progress"
              ? `Laporan "${row.title}" sedang ditindaklanjuti di lapangan.`
              : row.status === "resolved"
                ? `Laporan "${row.title}" telah diselesaikan.`
                : `Status laporan "${row.title}" diperbarui menjadi ditolak.`;

        activities.push({
          id: `act-report-status-${row.id}`,
          type: statusType,
          entityType: "report",
          actionCategory: "responded",
          description: statusDesc,
          timestampLabel: formatDateId(row.updated_at),
          targetId: row.id,
          targetCode: reportCode,
          targetTitle: row.title,
          agencyName,
          reportId: row.id,
          reportCode,
          reportTitle: row.title,
          sortTime: new Date(row.updated_at).getTime(),
        });
      }
    }

    for (const fb of feedbacksRes.data ?? []) {
      const projectRel = Array.isArray(fb.projects) ? fb.projects[0] : fb.projects;
      const agencyRel = projectRel?.agencies
        ? Array.isArray(projectRel.agencies)
          ? projectRel.agencies[0]
          : projectRel.agencies
        : null;
      const agencyName = agencyRel?.name ?? undefined;
      const projectCode = projectRel?.code ?? "-";
      const projectName = projectRel?.name ?? "Proyek Pembangunan Bali";

      activities.push({
        id: `act-fb-created-${fb.id}`,
        type: "submitted",
        entityType: "feedback",
        actionCategory: "created",
        description: `Anda mengirim masukan pada proyek ${projectName}.`,
        timestampLabel: formatDateId(fb.created_at),
        targetId: fb.id,
        targetCode: projectCode,
        targetTitle: projectName,
        agencyName,
        sortTime: new Date(fb.created_at).getTime(),
      });

      if (fb.response && fb.response.trim().length > 0) {
        activities.push({
          id: `act-fb-responded-${fb.id}`,
          type: "responded",
          entityType: "feedback",
          actionCategory: "responded",
          description: `${agencyName ?? "Instansi"} menanggapi masukan Anda pada proyek ${projectName}.`,
          timestampLabel: formatDateId(fb.updated_at),
          targetId: fb.id,
          targetCode: projectCode,
          targetTitle: projectName,
          agencyName,
          sortTime: new Date(fb.updated_at).getTime(),
        });
      }
    }

    activities.sort((a, b) => b.sortTime - a.sortTime);
    const recentActivities: UserActivityItem[] = activities.map((item) => {
      const { sortTime: _sortTime, ...rest } = item;
      void _sortTime;
      return rest;
    });

    return {
      status: "ok",
      data: {
        user: userSummary,
        stats,
        recentReports: reports.slice(0, 5),
        recentActivities,
      },
    };
  } catch (err) {
    console.error("[UserDashboard] Unexpected Supabase error:", err);
    return {
      status: "error",
      errorMessage: "Terjadi gangguan koneksi saat memuat Dashboard Warga.",
    };
  }
}
