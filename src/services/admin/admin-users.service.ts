import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logAdminActivity } from "@/services/admin/admin-activity.service";
import type { UserRole } from "@/lib/constants/roles";

export interface AdminUserItem {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: "active" | "suspended";
  agencyId: string | null;
  agencyName: string | null;
  reportCount: number;
  feedbackCount: number;
  createdAt: string;
}

export async function listUsers(): Promise<{
  users: AdminUserItem[];
  verifiedAgencies: Array<{ id: string; name: string }>;
}> {
  const supabase = await createSupabaseServerClient();

  const [profilesRes, reportsRes, feedbacksRes, agenciesRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, role, status, agency_id, created_at, agencies:agency_id(name)")
      .order("created_at", { ascending: false }),
    supabase.from("reports").select("user_id"),
    supabase.from("feedbacks").select("user_id"),
    supabase.from("agencies").select("id, name").eq("status", "verified").order("name"),
  ]);

  if (profilesRes.error) {
    throw new Error("Gagal memuat daftar pengguna.");
  }

  const reportCountMap = new Map<string, number>();
  for (const r of reportsRes.data ?? []) {
    reportCountMap.set(r.user_id, (reportCountMap.get(r.user_id) ?? 0) + 1);
  }

  const feedbackCountMap = new Map<string, number>();
  for (const f of feedbacksRes.data ?? []) {
    feedbackCountMap.set(f.user_id, (feedbackCountMap.get(f.user_id) ?? 0) + 1);
  }

  const users: AdminUserItem[] = (profilesRes.data ?? []).map((p) => {
    const agency = Array.isArray(p.agencies) ? p.agencies[0] : p.agencies;
    return {
      id: p.id,
      fullName: p.full_name,
      email: p.email,
      role: p.role as UserRole,
      status: p.status as "active" | "suspended",
      agencyId: p.agency_id,
      agencyName: agency?.name ?? null,
      reportCount: reportCountMap.get(p.id) ?? 0,
      feedbackCount: feedbackCountMap.get(p.id) ?? 0,
      createdAt: p.created_at,
    };
  });

  return {
    users,
    verifiedAgencies: agenciesRes.data ?? [],
  };
}

export async function getUserDetail(id: string): Promise<{
  user: AdminUserItem | null;
  verifiedAgencies: Array<{ id: string; name: string }>;
}> {
  const { users, verifiedAgencies } = await listUsers();
  const user = users.find((u) => u.id === id) ?? null;
  return { user, verifiedAgencies };
}

export async function setUserStatus(
  targetUserId: string,
  actorId: string,
  nextStatus: "active" | "suspended",
  reason: string
): Promise<{ fullName: string }> {
  if (targetUserId === actorId && nextStatus === "suspended") {
    throw new Error("Anda tidak dapat menangguhkan akun Anda sendiri.");
  }

  const supabase = await createSupabaseServerClient();
  const { data: target, error: fetchError } = await supabase
    .from("profiles")
    .select("id, full_name, status")
    .eq("id", targetUserId)
    .maybeSingle();

  if (fetchError || !target) {
    throw new Error("Pengguna tidak ditemukan.");
  }

  const { error } = await supabase
    .from("profiles")
    .update({ status: nextStatus, updated_at: new Date().toISOString() })
    .eq("id", targetUserId);

  if (error) {
    throw new Error("Gagal memperbarui status pengguna.");
  }

  await logAdminActivity(
    nextStatus === "suspended" ? "suspend_user" : "activate_user",
    "profile",
    targetUserId,
    {
      user_name: target.full_name,
      previous_status: target.status,
      next_status: nextStatus,
      reason: reason || null,
    }
  );

  return { fullName: target.full_name };
}

export async function assignGovernmentRole(
  targetUserId: string,
  actorId: string,
  agencyId: string
): Promise<{ fullName: string; agencyName: string }> {
  if (targetUserId === actorId) {
    throw new Error("Anda tidak dapat mengubah peran akun Anda sendiri.");
  }

  const supabase = await createSupabaseServerClient();
  const [targetRes, agencyRes] = await Promise.all([
    supabase.from("profiles").select("id, full_name, role").eq("id", targetUserId).maybeSingle(),
    supabase.from("agencies").select("id, name, status").eq("id", agencyId).maybeSingle(),
  ]);

  if (targetRes.error || !targetRes.data) {
    throw new Error("Pengguna tidak ditemukan.");
  }
  if (targetRes.data.role === "admin") {
    throw new Error("Peran sesama Super Admin tidak dapat diubah.");
  }
  if (agencyRes.error || !agencyRes.data || agencyRes.data.status !== "verified") {
    throw new Error("Instansi tujuan harus berstatus Terverifikasi.");
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      role: "government",
      agency_id: agencyId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", targetUserId);

  if (error) {
    throw new Error("Gagal menetapkan peran petugas instansi.");
  }

  await logAdminActivity("assign_government_role", "profile", targetUserId, {
    user_name: targetRes.data.full_name,
    agency_id: agencyId,
    agency_name: agencyRes.data.name,
  });

  return { fullName: targetRes.data.full_name, agencyName: agencyRes.data.name };
}

export async function revokeGovernmentRole(
  targetUserId: string,
  actorId: string
): Promise<{ fullName: string }> {
  if (targetUserId === actorId) {
    throw new Error("Anda tidak dapat mengubah peran akun Anda sendiri.");
  }

  const supabase = await createSupabaseServerClient();
  const { data: target, error: fetchError } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", targetUserId)
    .maybeSingle();

  if (fetchError || !target) {
    throw new Error("Pengguna tidak ditemukan.");
  }
  if (target.role === "admin") {
    throw new Error("Peran sesama Super Admin tidak dapat diubah.");
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      role: "citizen",
      agency_id: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", targetUserId);

  if (error) {
    throw new Error("Gagal mencabut peran petugas instansi.");
  }

  await logAdminActivity("revoke_government_role", "profile", targetUserId, {
    user_name: target.full_name,
  });

  return { fullName: target.full_name };
}
