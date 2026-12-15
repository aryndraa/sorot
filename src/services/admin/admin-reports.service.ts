import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logAdminActivity } from "@/services/admin/admin-activity.service";
import type {
  ReportModerationStatus,
  ReportPriority,
  ReportStatus,
} from "@/lib/constants/report-status";

export interface AdminReportSummary {
  id: string;
  title: string;
  category: string;
  status: ReportStatus;
  moderationStatus: ReportModerationStatus;
  priority: ReportPriority;
  createdAt: string;
  updatedAt: string;
  projectId: string | null;
  projectCode: string;
  projectName: string;
  agencyId: string | null;
  agencyName: string;
  reporterName: string;
  reporterEmail: string;
  thumbnailUrl: string | null;
}

export interface AdminReportDetail extends AdminReportSummary {
  description: string;
  locationText: string | null;
  latitude: number | null;
  longitude: number | null;
  media: Array<{
    id: string;
    fileUrl: string;
    caption: string | null;
    createdAt: string;
  }>;
  statusHistories: Array<{
    id: string;
    previousStatus: ReportStatus | null;
    newStatus: ReportStatus;
    note: string | null;
    updatedByName: string;
    createdAt: string;
  }>;
}

export interface AdminFeedbackItem {
  id: string;
  comment: string;
  response: string | null;
  createdAt: string;
  projectId: string;
  projectCode: string;
  projectName: string;
  agencyName: string;
  userName: string;
  userEmail: string;
}

function resolveReportMediaUrl(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  filePath: string
): string {
  const raw = filePath.trim();
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("/")) {
    return raw;
  }
  const cleanPath = raw.replace(/^report-media\//, "").replace(/^\/+/, "");
  return supabase.storage.from("report-media").getPublicUrl(cleanPath).data.publicUrl;
}

export async function listReportsForModeration(): Promise<AdminReportSummary[]> {
  const supabase = await createSupabaseServerClient();

  const [reportsRes, mediaRes] = await Promise.all([
    supabase
      .from("reports")
      .select(
        "id, title, category, status, moderation_status, priority, created_at, updated_at, project_id, projects:project_id(code, name, agency_id, agencies:agency_id(name)), profiles:user_id(full_name, email)"
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("report_media")
      .select("report_id, file_path")
      .order("created_at", { ascending: true }),
  ]);

  if (reportsRes.error) {
    throw new Error("Gagal memuat daftar laporan warga.");
  }

  const firstMediaMap = new Map<string, string>();
  for (const m of mediaRes.data ?? []) {
    if (!firstMediaMap.has(m.report_id)) {
      firstMediaMap.set(m.report_id, resolveReportMediaUrl(supabase, m.file_path));
    }
  }

  return (reportsRes.data ?? []).map((row) => {
    const project = Array.isArray(row.projects) ? row.projects[0] : row.projects;
    const agencyRaw = project?.agencies;
    const agency = Array.isArray(agencyRaw) ? agencyRaw[0] : agencyRaw;
    const reporter = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;

    return {
      id: row.id,
      title: row.title,
      category: row.category,
      status: row.status as ReportStatus,
      moderationStatus: row.moderation_status as ReportModerationStatus,
      priority: row.priority as ReportPriority,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      projectId: row.project_id,
      projectCode: project?.code ?? "—",
      projectName: project?.name ?? "Laporan Umum",
      agencyId: project?.agency_id ?? null,
      agencyName: agency?.name ?? "—",
      reporterName: reporter?.full_name ?? "Warga",
      reporterEmail: reporter?.email ?? "—",
      thumbnailUrl: firstMediaMap.get(row.id) ?? null,
    };
  });
}

export async function getReportModerationDetail(id: string): Promise<AdminReportDetail | null> {
  const supabase = await createSupabaseServerClient();

  const { data: row, error } = await supabase
    .from("reports")
    .select(
      "id, title, description, category, status, moderation_status, priority, location, latitude, longitude, created_at, updated_at, project_id, projects:project_id(code, name, agency_id, agencies:agency_id(name)), profiles:user_id(full_name, email)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error("Gagal memuat detail laporan.");
  }
  if (!row) return null;

  const [mediaRes, historyRes] = await Promise.all([
    supabase
      .from("report_media")
      .select("id, file_path, created_at")
      .eq("report_id", id)
      .order("created_at", { ascending: true }),
    supabase
      .from("report_status_histories")
      .select("id, previous_status, new_status, notes, created_at, profiles:updated_by(full_name)")
      .eq("report_id", id)
      .order("created_at", { ascending: true }),
  ]);

  const project = Array.isArray(row.projects) ? row.projects[0] : row.projects;
  const agencyRaw = project?.agencies;
  const agency = Array.isArray(agencyRaw) ? agencyRaw[0] : agencyRaw;
  const reporter = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;

  const media = (mediaRes.data ?? []).map((m) => ({
    id: m.id,
    fileUrl: resolveReportMediaUrl(supabase, m.file_path),
    caption: null,
    createdAt: m.created_at,
  }));

  const statusHistories = (historyRes.data ?? []).map((h) => {
    const updater = Array.isArray(h.profiles) ? h.profiles[0] : h.profiles;
    return {
      id: h.id,
      previousStatus: h.previous_status as ReportStatus | null,
      newStatus: h.new_status as ReportStatus,
      note: h.notes,
      updatedByName: updater?.full_name ?? "Sistem",
      createdAt: h.created_at,
    };
  });

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    status: row.status as ReportStatus,
    moderationStatus: row.moderation_status as ReportModerationStatus,
    priority: row.priority as ReportPriority,
    locationText: row.location,
    latitude: row.latitude,
    longitude: row.longitude,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    projectId: row.project_id,
    projectCode: project?.code ?? "—",
    projectName: project?.name ?? "Laporan Umum",
    agencyId: project?.agency_id ?? null,
    agencyName: agency?.name ?? "—",
    reporterName: reporter?.full_name ?? "Warga",
    reporterEmail: reporter?.email ?? "—",
    thumbnailUrl: media[0]?.fileUrl ?? null,
    media,
    statusHistories,
  };
}

export async function moderateReport(
  id: string,
  nextModeration: ReportModerationStatus,
  note: string
): Promise<{ title: string; nextModeration: ReportModerationStatus }> {
  const supabase = await createSupabaseServerClient();

  const { data: current, error: fetchError } = await supabase
    .from("reports")
    .select("id, title, moderation_status")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !current) {
    throw new Error("Laporan tidak ditemukan.");
  }

  // ATURAN MUTLAK: Hanya ubah moderation_status dan updated_at
  const { error: updateError } = await supabase
    .from("reports")
    .update({
      moderation_status: nextModeration,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (updateError) {
    throw new Error("Gagal memperbarui status moderasi laporan.");
  }

  await logAdminActivity("moderate_report", "report", id, {
    report_title: current.title,
    previous_moderation: current.moderation_status,
    next_moderation: nextModeration,
    note: note || null,
  });

  return { title: current.title, nextModeration };
}

export async function listFeedbacksForModeration(): Promise<AdminFeedbackItem[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("feedbacks")
    .select(
      "id, content, response, created_at, project_id, projects:project_id(code, name, agencies:agency_id(name)), profiles:user_id(full_name, email)"
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Gagal memuat daftar masukan warga.");
  }

  return (data ?? []).map((row) => {
    const project = Array.isArray(row.projects) ? row.projects[0] : row.projects;
    const agencyRaw = project?.agencies;
    const agency = Array.isArray(agencyRaw) ? agencyRaw[0] : agencyRaw;
    const user = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;

    return {
      id: row.id,
      comment: row.content,
      response: row.response,
      createdAt: row.created_at,
      projectId: row.project_id,
      projectCode: project?.code ?? "—",
      projectName: project?.name ?? "Proyek",
      agencyName: agency?.name ?? "—",
      userName: user?.full_name ?? "Warga",
      userEmail: user?.email ?? "—",
    };
  });
}

export async function deleteFeedback(id: string, reason: string): Promise<void> {
  const supabase = await createSupabaseServerClient();

  const { data: current, error: fetchError } = await supabase
    .from("feedbacks")
    .select("id, content, project_id")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !current) {
    throw new Error("Masukan warga tidak ditemukan.");
  }

  const { error: deleteError } = await supabase.from("feedbacks").delete().eq("id", id);
  if (deleteError) {
    throw new Error("Gagal menghapus masukan warga.");
  }

  await logAdminActivity("delete_feedback", "feedback", id, {
    project_id: current.project_id,
    excerpt: current.content.slice(0, 120),
    reason,
  });
}
