import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database.types";

export const ACTIVITY_ACTION_LABELS: Record<string, string> = {
  verify_agency: "Memverifikasi instansi",
  reject_agency: "Menolak instansi",
  suspend_agency: "Menangguhkan instansi",
  reactivate_agency: "Mengaktifkan kembali instansi",
  moderate_report: "Memoderasi laporan warga",
  delete_feedback: "Menghapus masukan warga",
  suspend_user: "Menangguhkan akun pengguna",
  activate_user: "Mengaktifkan akun pengguna",
  assign_government_role: "Menetapkan petugas instansi",
  revoke_government_role: "Mencabut peran petugas instansi",
  create_region: "Menambah wilayah baru",
  update_region: "Memperbarui data wilayah",
  delete_region: "Menghapus data wilayah",
  create_category: "Menambah kategori proyek",
  update_category: "Memperbarui kategori proyek",
  delete_category: "Menghapus kategori proyek",
  update_setting: "Memperbarui pengaturan sistem",
  create_news: "Menambah berita baru",
  update_news: "Memperbarui berita",
  delete_news: "Menghapus berita",
  // Aksi Government & seed
  create_project: "Membuat proyek baru",
  update_project: "Memperbarui informasi proyek",
  update_progress: "Memperbarui progres fisik",
  update_budget: "Memperbarui anggaran proyek",
  update_report_status: "Menindaklanjuti status laporan",
  reply_feedback: "Membalas masukan warga",
  update_agency_profile: "Memperbarui profil instansi",
};

export function getActivityActionLabel(action: string): string {
  return ACTIVITY_ACTION_LABELS[action] ?? action.replace(/_/g, " ");
}

export interface ActivityLogItem {
  id: string;
  actorId: string | null;
  actorName: string;
  actorRole: string | null;
  action: string;
  actionLabel: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface ListActivityLogsParams {
  action?: string;
  entityType?: string;
  actorId?: string;
  from?: string;
  to?: string;
  page?: number;
}

export interface ListActivityLogsResult {
  items: ActivityLogItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const PAGE_SIZE = 20;

export async function logAdminActivity(
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: claimsData } = await supabase.auth.getClaims();
    const actorId = claimsData?.claims?.sub;
    if (!actorId) return;

    await supabase.from("activity_logs").insert({
      actor_id: actorId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      metadata: metadata as Json,
    });
  } catch {
    // Jangan gagalkan transaksi utama hanya karena log gagal
  }
}

export async function listActivityLogs(
  params: ListActivityLogsParams = {}
): Promise<ListActivityLogsResult> {
  const supabase = await createSupabaseServerClient();
  const page = Math.max(1, params.page ?? 1);
  const fromIdx = (page - 1) * PAGE_SIZE;
  const toIdx = fromIdx + PAGE_SIZE - 1;

  let query = supabase
    .from("activity_logs")
    .select(
      "id, actor_id, action, entity_type, entity_id, metadata, created_at, profiles:actor_id(full_name, role)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(fromIdx, toIdx);

  if (params.action && params.action !== "all") {
    query = query.eq("action", params.action);
  }
  if (params.entityType && params.entityType !== "all") {
    query = query.eq("entity_type", params.entityType);
  }
  if (params.actorId) {
    query = query.eq("actor_id", params.actorId);
  }
  if (params.from) {
    query = query.gte("created_at", params.from);
  }
  if (params.to) {
    query = query.lte("created_at", params.to);
  }

  const { data, count, error } = await query;
  if (error) {
    throw new Error("Gagal memuat log aktivitas sistem.");
  }

  const items: ActivityLogItem[] = (data ?? []).map((row) => {
    const actor = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    return {
      id: row.id,
      actorId: row.actor_id,
      actorName: actor?.full_name ?? "Sistem",
      actorRole: actor?.role ?? null,
      action: row.action,
      actionLabel: getActivityActionLabel(row.action),
      entityType: row.entity_type,
      entityId: row.entity_id,
      metadata:
        row.metadata && typeof row.metadata === "object" && !Array.isArray(row.metadata)
          ? (row.metadata as Record<string, unknown>)
          : null,
      createdAt: row.created_at,
    };
  });

  const total = count ?? items.length;
  return {
    items,
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}
