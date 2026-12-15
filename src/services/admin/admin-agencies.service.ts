import { createSupabaseServerClient } from "@/lib/supabase/server";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import {
  getActivityActionLabel,
  logAdminActivity,
  type ActivityLogItem,
} from "@/services/admin/admin-activity.service";
import type { AgencyStatus } from "@/lib/constants/agency-status";
import type { ProjectStatus } from "@/types/project.types";

export interface AdminAgencySummary {
  id: string;
  name: string;
  shortName: string;
  email: string;
  status: AgencyStatus;
  agencyLevel: string;
  regionName: string | null;
  officerName: string;
  officerNip: string;
  officerTitle: string;
  address: string;
  phone: string;
  verificationDocument: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
  staffCount: number;
  projectCount: number;
  highRiskProjectCount: number;
  totalBudgetCeiling: number;
  totalRealization: number;
  absorptionRate: number;
  totalReports: number;
  resolvedReports: number;
}

export interface AdminAgencyDetail extends AdminAgencySummary {
  agencyLevel: string;
  regionName: string | null;
  officerNip: string;
  website: string;
  serviceHours: string;
  description: string;
  rejectionReason: string | null;
  signedDocumentUrl: string | null;
  staff: Array<{
    id: string;
    fullName: string;
    email: string;
    status: "active" | "suspended";
    createdAt: string;
  }>;
  projects: Array<{
    id: string;
    code: string;
    name: string;
    status: ProjectStatus;
    progress: number;
    budgetCeiling: number;
    realization: number;
  }>;
  activityLogs: ActivityLogItem[];
}

export interface ListAgenciesParams {
  q?: string;
  status?: string;
}

export async function listAgencies(
  params: ListAgenciesParams = {}
): Promise<AdminAgencySummary[]> {
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("agencies")
    .select(
      "id, name, short_name, email, status, agency_level, region_id, verification_document, officer_name, officer_nip, officer_title, address, phone, verified_at, created_at, updated_at, regions:region_id(name)"
    )
    .order("created_at", { ascending: false });

  if (params.status && params.status !== "all") {
    query = query.eq("status", params.status as AgencyStatus);
  }

  const [agenciesRes, profilesRes, projectsRes, reportsRes] = await Promise.all([
    query,
    supabase.from("profiles").select("agency_id").not("agency_id", "is", null),
    supabase
      .from("projects")
      .select("id, agency_id, status, is_planned, progress, start_date, end_date, budget_ceiling, realization"),
    supabase.from("reports").select("project_id, status"),
  ]);

  if (agenciesRes.error) {
    throw new Error("Gagal memuat daftar instansi dari database.");
  }

  const staffCountMap = new Map<string, number>();
  for (const row of profilesRes.data ?? []) {
    if (!row.agency_id) continue;
    staffCountMap.set(row.agency_id, (staffCountMap.get(row.agency_id) ?? 0) + 1);
  }

  const projectAgencyMap = new Map<string, string>();
  const projectMetricsMap = new Map<
    string,
    { count: number; highRisk: number; budget: number; realization: number }
  >();

  for (const p of projectsRes.data ?? []) {
    projectAgencyMap.set(p.id, p.agency_id);
    const cur = projectMetricsMap.get(p.agency_id) ?? {
      count: 0,
      highRisk: 0,
      budget: 0,
      realization: 0,
    };
    cur.count += 1;
    cur.budget += Number(p.budget_ceiling ?? 0);
    cur.realization += Number(p.realization ?? 0);
    if (!p.is_planned && p.status !== "planned" && p.start_date && p.end_date) {
      const risk = calculateProjectRisk({
        startDate: p.start_date,
        endDate: p.end_date,
        actualProgress: Number(p.progress ?? 0),
        budgetCeiling: Number(p.budget_ceiling ?? 0),
        realization: Number(p.realization ?? 0),
      });
      if (risk.riskLevel === "high") cur.highRisk += 1;
    }
    projectMetricsMap.set(p.agency_id, cur);
  }

  const reportMetricsMap = new Map<string, { total: number; resolved: number }>();
  for (const r of reportsRes.data ?? []) {
    const agId = projectAgencyMap.get(r.project_id);
    if (!agId) continue;
    const cur = reportMetricsMap.get(agId) ?? { total: 0, resolved: 0 };
    cur.total += 1;
    if (r.status === "resolved") cur.resolved += 1;
    reportMetricsMap.set(agId, cur);
  }

  const search = params.q?.trim().toLowerCase() ?? "";

  return (agenciesRes.data ?? [])
    .map((agency) => {
      const regionRel = Array.isArray(agency.regions) ? agency.regions[0] : agency.regions;
      const pm = projectMetricsMap.get(agency.id) ?? {
        count: 0,
        highRisk: 0,
        budget: 0,
        realization: 0,
      };
      const rm = reportMetricsMap.get(agency.id) ?? { total: 0, resolved: 0 };
      const absorptionRate =
        pm.budget > 0 ? Math.round((pm.realization / pm.budget) * 1000) / 10 : 0;

      return {
        id: agency.id,
        name: agency.name,
        shortName: agency.short_name,
        email: agency.email,
        status: agency.status as AgencyStatus,
        agencyLevel: agency.agency_level,
        regionName: regionRel?.name ?? null,
        officerName: agency.officer_name,
        officerNip: agency.officer_nip,
        officerTitle: agency.officer_title,
        address: agency.address,
        phone: agency.phone,
        verificationDocument: agency.verification_document,
        verifiedAt: agency.verified_at,
        createdAt: agency.created_at,
        updatedAt: agency.updated_at,
        staffCount: staffCountMap.get(agency.id) ?? 0,
        projectCount: pm.count,
        highRiskProjectCount: pm.highRisk,
        totalBudgetCeiling: pm.budget,
        totalRealization: pm.realization,
        absorptionRate,
        totalReports: rm.total,
        resolvedReports: rm.resolved,
      };
    })
    .filter((item) => {
      if (!search) return true;
      return (
        item.name.toLowerCase().includes(search) ||
        item.shortName.toLowerCase().includes(search) ||
        item.email.toLowerCase().includes(search) ||
        item.officerName.toLowerCase().includes(search)
      );
    });
}

export async function getVerificationDocumentUrl(
  rawPath: string | null
): Promise<string | null> {
  if (!rawPath) return null;
  const trimmed = rawPath.trim();
  if (!trimmed) return null;

  const cleanPath = trimmed.replace(/^agency-docs\//i, "").replace(/^\/+/, "");
  if (!cleanPath) return null;

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.storage
      .from("agency-docs")
      .createSignedUrl(cleanPath, 60);

    if (error || !data?.signedUrl) {
      return null;
    }
    return data.signedUrl;
  } catch {
    return null;
  }
}

export async function getAgencyDetail(id: string): Promise<AdminAgencyDetail | null> {
  const supabase = await createSupabaseServerClient();

  const { data: agency, error } = await supabase
    .from("agencies")
    .select(
      "id, name, short_name, email, status, verification_document, officer_name, officer_nip, officer_title, address, phone, website, service_hours, description, agency_level, region_id, rejection_reason, verified_at, created_at, updated_at, regions:region_id(name)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error("Gagal memuat detail instansi.");
  }
  if (!agency) return null;

  const [staffRes, projectsRes, logsRes, signedDocumentUrl] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, status, created_at")
      .eq("agency_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("projects")
      .select("id, code, name, status, progress, budget_ceiling, realization")
      .eq("agency_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("activity_logs")
      .select("id, actor_id, action, entity_type, entity_id, metadata, created_at, profiles:actor_id(full_name, role)")
      .eq("entity_type", "agency")
      .eq("entity_id", id)
      .order("created_at", { ascending: false })
      .limit(12),
    getVerificationDocumentUrl(agency.verification_document),
  ]);

  const staff = (staffRes.data ?? []).map((s) => ({
    id: s.id,
    fullName: s.full_name,
    email: s.email,
    status: s.status as "active" | "suspended",
    createdAt: s.created_at,
  }));

  const projects = (projectsRes.data ?? []).map((p) => ({
    id: p.id,
    code: p.code,
    name: p.name,
    status: p.status as ProjectStatus,
    progress: Number(p.progress ?? 0),
    budgetCeiling: Number(p.budget_ceiling ?? 0),
    realization: Number(p.realization ?? 0),
  }));

  const activityLogs: ActivityLogItem[] = (logsRes.data ?? []).map((row) => {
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

  const regionRel = Array.isArray(agency.regions) ? agency.regions[0] : agency.regions;

  return {
    id: agency.id,
    name: agency.name,
    shortName: agency.short_name,
    email: agency.email,
    status: agency.status as AgencyStatus,
    agencyLevel: agency.agency_level,
    regionName: regionRel?.name ?? null,
    officerName: agency.officer_name,
    officerNip: agency.officer_nip,
    officerTitle: agency.officer_title,
    address: agency.address,
    phone: agency.phone,
    website: agency.website,
    serviceHours: agency.service_hours,
    description: agency.description,
    rejectionReason: agency.rejection_reason,
    verificationDocument: agency.verification_document,
    verifiedAt: agency.verified_at,
    createdAt: agency.created_at,
    updatedAt: agency.updated_at,
    staffCount: staff.length,
    projectCount: projects.length,
    highRiskProjectCount: 0,
    totalBudgetCeiling: projects.reduce((a, b) => a + b.budgetCeiling, 0),
    totalRealization: projects.reduce((a, b) => a + b.realization, 0),
    absorptionRate: 0,
    totalReports: 0,
    resolvedReports: 0,
    signedDocumentUrl,
    staff,
    projects,
    activityLogs,
  };
}

const ALLOWED_TRANSITIONS: Record<AgencyStatus, AgencyStatus[]> = {
  pending: ["verified", "rejected"],
  verified: ["suspended"],
  suspended: ["verified"],
  rejected: ["verified"],
};

export async function setAgencyStatus(
  id: string,
  nextStatus: "verified" | "rejected" | "suspended",
  note: string
): Promise<{ previousStatus: AgencyStatus; nextStatus: AgencyStatus; agencyName: string }> {
  const supabase = await createSupabaseServerClient();

  const { data: current, error: fetchError } = await supabase
    .from("agencies")
    .select("id, name, status, applicant_user_id")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !current) {
    throw new Error("Instansi tidak ditemukan.");
  }

  const prevStatus = current.status as AgencyStatus;
  if (!ALLOWED_TRANSITIONS[prevStatus]?.includes(nextStatus)) {
    throw new Error(`Transisi status dari ${prevStatus} ke ${nextStatus} tidak diizinkan.`);
  }

  const updatePayload: {
    status: AgencyStatus;
    verified_at?: string;
    rejection_reason?: string | null;
    updated_at: string;
  } = {
    status: nextStatus,
    updated_at: new Date().toISOString(),
  };

  if (nextStatus === "verified") {
    updatePayload.verified_at = new Date().toISOString();
    updatePayload.rejection_reason = null;
  } else if (nextStatus === "rejected") {
    updatePayload.rejection_reason = note || null;
  }

  const { error: updateError } = await supabase
    .from("agencies")
    .update(updatePayload)
    .eq("id", id);

  if (updateError) {
    throw new Error("Gagal memperbarui status instansi.");
  }

  // Auto-aktivasi akun pengaju menjadi role='government' saat instansi diverifikasi
  if (nextStatus === "verified" && current.applicant_user_id) {
    const { data: applicantProfile } = await supabase
      .from("profiles")
      .select("id, role")
      .eq("id", current.applicant_user_id)
      .maybeSingle();

    if (applicantProfile && applicantProfile.role !== "admin") {
      await supabase
        .from("profiles")
        .update({
          role: "government",
          agency_id: id,
          updated_at: new Date().toISOString(),
        })
        .eq("id", current.applicant_user_id);
    }
  }

  const actionName =
    nextStatus === "verified"
      ? prevStatus === "suspended" || prevStatus === "rejected"
        ? "reactivate_agency"
        : "verify_agency"
      : nextStatus === "rejected"
        ? "reject_agency"
        : "suspend_agency";

  await logAdminActivity(actionName, "agency", id, {
    agency_name: current.name,
    previous_status: prevStatus,
    next_status: nextStatus,
    note: note || null,
  });

  return {
    previousStatus: prevStatus,
    nextStatus,
    agencyName: current.name,
  };
}
