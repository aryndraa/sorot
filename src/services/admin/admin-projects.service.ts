import { createSupabaseServerClient } from "@/lib/supabase/server";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import type { AnomalyIndicator, ProjectStatus, RiskLevel } from "@/types/project.types";
import type { ReportModerationStatus, ReportStatus } from "@/lib/constants/report-status";

export interface AdminProjectItem {
  id: string;
  code: string;
  name: string;
  status: ProjectStatus;
  progress: number;
  budgetCeiling: number;
  realization: number;
  startDate: string;
  endDate: string;
  imageUrl: string;
  agencyId: string;
  agencyName: string;
  regionId: string;
  regionName: string;
  categoryId: string;
  categoryName: string;
  targetProgress: number;
  progressGap: number;
  riskLevel: RiskLevel;
  anomalies: AnomalyIndicator[];
}

export interface AdminProjectDetail extends AdminProjectItem {
  description: string | null;
  contractor: string | null;
  fundingSource: string | null;
  budgetData: {
    categories?: Array<{ name?: string; allocated?: number; realized?: number }>;
    expenditures?: Array<{ id?: string; title?: string; amount?: number; date?: string }>;
    revisions?: Array<{ id?: string; reason?: string; previousAmount?: number; newAmount?: number; date?: string }>;
    documents?: Array<{ id?: string; title?: string; url?: string }>;
  };
  updates: Array<{
    id: string;
    title: string;
    stageLabel: string;
    progress: number;
    notes: string;
    createdAt: string;
  }>;
  reports: Array<{
    id: string;
    title: string;
    status: ReportStatus;
    moderationStatus: ReportModerationStatus;
    createdAt: string;
  }>;
  feedbacks: Array<{
    id: string;
    content: string;
    response: string | null;
    userName: string;
    createdAt: string;
  }>;
}

export async function listAllProjects(): Promise<{
  projects: AdminProjectItem[];
  agencies: Array<{ id: string; name: string }>;
  regions: Array<{ id: string; name: string }>;
  categories: Array<{ id: string; name: string }>;
}> {
  const supabase = await createSupabaseServerClient();

  const [projectsRes, agenciesRes, regionsRes, categoriesRes] = await Promise.all([
    supabase
      .from("projects")
      .select(
        "id, code, name, status, progress, budget_ceiling, realization, start_date, end_date, image_url, agency_id, region_id, category_id, agencies:agency_id(name), regions:region_id(name), project_categories:category_id(name)"
      )
      .order("created_at", { ascending: false }),
    supabase.from("agencies").select("id, name").order("name"),
    supabase.from("regions").select("id, name, type").in("type", ["regency", "city"]).order("name"),
    supabase.from("project_categories").select("id, name").order("name"),
  ]);

  if (projectsRes.error) {
    throw new Error("Gagal memuat daftar proyek pengawasan.");
  }

  const projects: AdminProjectItem[] = (projectsRes.data ?? []).map((p) => {
    const agency = Array.isArray(p.agencies) ? p.agencies[0] : p.agencies;
    const region = Array.isArray(p.regions) ? p.regions[0] : p.regions;
    const category = Array.isArray(p.project_categories)
      ? p.project_categories[0]
      : p.project_categories;

    const progress = Number(p.progress ?? 0);
    const budgetCeiling = Number(p.budget_ceiling ?? 0);
    const realization = Number(p.realization ?? 0);

    const risk = calculateProjectRisk({
      actualProgress: progress,
      startDate: p.start_date,
      endDate: p.end_date,
      budgetCeiling,
      realization,
    });

    return {
      id: p.id,
      code: p.code,
      name: p.name,
      status: p.status as ProjectStatus,
      progress,
      budgetCeiling,
      realization,
      startDate: p.start_date,
      endDate: p.end_date,
      imageUrl: p.image_url,
      agencyId: p.agency_id,
      agencyName: agency?.name ?? "—",
      regionId: p.region_id,
      regionName: region?.name ?? "—",
      categoryId: p.category_id,
      categoryName: category?.name ?? "—",
      targetProgress: risk.targetProgress,
      progressGap: risk.progressGap,
      riskLevel: risk.riskLevel,
      anomalies: risk.anomalies,
    };
  });

  return {
    projects,
    agencies: agenciesRes.data ?? [],
    regions: (regionsRes.data ?? []).map((r) => ({ id: r.id, name: r.name })),
    categories: categoriesRes.data ?? [],
  };
}

export async function getProjectOversightDetail(id: string): Promise<AdminProjectDetail | null> {
  const supabase = await createSupabaseServerClient();

  const { data: p, error } = await supabase
    .from("projects")
    .select(
      "id, code, name, description, contractor, funding_source, status, progress, budget_ceiling, realization, start_date, end_date, image_url, budget_data, agency_id, region_id, category_id, agencies:agency_id(name), regions:region_id(name), project_categories:category_id(name)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error("Gagal memuat detail pengawasan proyek.");
  }
  if (!p) return null;

  const [updatesRes, reportsRes, feedbacksRes] = await Promise.all([
    supabase
      .from("project_updates")
      .select("id, title, stage_label, progress, notes, created_at")
      .eq("project_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("reports")
      .select("id, title, status, moderation_status, created_at")
      .eq("project_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("feedbacks")
      .select("id, content, response, created_at, profiles:user_id(full_name)")
      .eq("project_id", id)
      .order("created_at", { ascending: false }),
  ]);

  const agency = Array.isArray(p.agencies) ? p.agencies[0] : p.agencies;
  const region = Array.isArray(p.regions) ? p.regions[0] : p.regions;
  const category = Array.isArray(p.project_categories)
    ? p.project_categories[0]
    : p.project_categories;

  const progress = Number(p.progress ?? 0);
  const budgetCeiling = Number(p.budget_ceiling ?? 0);
  const realization = Number(p.realization ?? 0);

  const risk = calculateProjectRisk({
    actualProgress: progress,
    startDate: p.start_date,
    endDate: p.end_date,
    budgetCeiling,
    realization,
  });

  const rawBudget =
    p.budget_data && typeof p.budget_data === "object" && !Array.isArray(p.budget_data)
      ? (p.budget_data as AdminProjectDetail["budgetData"])
      : {};

  return {
    id: p.id,
    code: p.code,
    name: p.name,
    description: p.description,
    contractor: p.contractor,
    fundingSource: p.funding_source,
    status: p.status as ProjectStatus,
    progress,
    budgetCeiling,
    realization,
    startDate: p.start_date,
    endDate: p.end_date,
    imageUrl: p.image_url,
    agencyId: p.agency_id,
    agencyName: agency?.name ?? "—",
    regionId: p.region_id,
    regionName: region?.name ?? "—",
    categoryId: p.category_id,
    categoryName: category?.name ?? "—",
    targetProgress: risk.targetProgress,
    progressGap: risk.progressGap,
    riskLevel: risk.riskLevel,
    anomalies: risk.anomalies,
    budgetData: rawBudget,
    updates: (updatesRes.data ?? []).map((u) => ({
      id: u.id,
      title: u.title,
      stageLabel: u.stage_label,
      progress: Number(u.progress ?? 0),
      notes: u.notes,
      createdAt: u.created_at,
    })),
    reports: (reportsRes.data ?? []).map((r) => ({
      id: r.id,
      title: r.title,
      status: r.status as ReportStatus,
      moderationStatus: r.moderation_status as ReportModerationStatus,
      createdAt: r.created_at,
    })),
    feedbacks: (feedbacksRes.data ?? []).map((f) => {
      const user = Array.isArray(f.profiles) ? f.profiles[0] : f.profiles;
      return {
        id: f.id,
        content: f.content,
        response: f.response,
        userName: user?.full_name ?? "Warga",
        createdAt: f.created_at,
      };
    }),
  };
}
