import { createSupabaseServerClient } from "@/lib/supabase/server";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import { PROJECT_STATUS_LABELS } from "@/lib/constants/project-status";
import {
  getActivityActionLabel,
  type ActivityLogItem,
} from "@/services/admin/admin-activity.service";
import type { ProjectStatus } from "@/types/project.types";

export interface AdminDashboardData {
  agenciesByStatus: {
    pending: number;
    verified: number;
    rejected: number;
    suspended: number;
    total: number;
  };
  usersSummary: {
    total: number;
    citizen: number;
    government: number;
    admin: number;
    suspended: number;
  };
  projectsSummary: {
    total: number;
    planned: number;
    ongoing: number;
    completed: number;
    delayed: number;
    totalBudgetCeiling: number;
    totalRealization: number;
    absorptionRate: number;
    averageProgress: number;
    riskCounts: {
      low: number;
      medium: number;
      high: number;
    };
  };
  reportsSummary: {
    total: number;
    moderation: {
      pending: number;
      approved: number;
      flagged: number;
      hidden: number;
    };
    handling: {
      received: number;
      verified: number;
      in_progress: number;
      resolved: number;
      rejected: number;
    };
  };
  unansweredFeedbacks: number;
  projectsByStatusChart: Array<{ status: string; label: string; count: number }>;
  budgetByRegionChart: Array<{ regionName: string; budgetMiliar: number; realizationMiliar: number }>;
  recentActivities: ActivityLogItem[];
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const supabase = await createSupabaseServerClient();

  const [
    agenciesRes,
    profilesRes,
    projectsRes,
    regionsRes,
    reportsRes,
    feedbacksRes,
    logsRes,
  ] = await Promise.all([
    supabase.from("agencies").select("id, status"),
    supabase.from("profiles").select("id, role, status"),
    supabase
      .from("projects")
      .select("id, status, progress, start_date, end_date, budget_ceiling, realization, region_id"),
    supabase.from("regions").select("id, name, type, parent_id"),
    supabase.from("reports").select("id, status, moderation_status"),
    supabase.from("feedbacks").select("id", { count: "exact", head: true }).is("response", null),
    supabase
      .from("activity_logs")
      .select("id, actor_id, action, entity_type, entity_id, metadata, created_at, profiles:actor_id(full_name, role)")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  if (
    agenciesRes.error ||
    profilesRes.error ||
    projectsRes.error ||
    regionsRes.error ||
    reportsRes.error
  ) {
    throw new Error("Gagal memuat ringkasan dashboard admin dari database.");
  }

  const agencies = agenciesRes.data ?? [];
  const agenciesByStatus = {
    pending: agencies.filter((a) => a.status === "pending").length,
    verified: agencies.filter((a) => a.status === "verified").length,
    rejected: agencies.filter((a) => a.status === "rejected").length,
    suspended: agencies.filter((a) => a.status === "suspended").length,
    total: agencies.length,
  };

  const profiles = profilesRes.data ?? [];
  const usersSummary = {
    total: profiles.length,
    citizen: profiles.filter((p) => p.role === "citizen").length,
    government: profiles.filter((p) => p.role === "government").length,
    admin: profiles.filter((p) => p.role === "admin").length,
    suspended: profiles.filter((p) => p.status === "suspended").length,
  };

  const regions = regionsRes.data ?? [];
  const regionMap = new Map(regions.map((r) => [r.id, r]));

  function resolveRegencyName(regionId: string | null): string {
    if (!regionId) return "Provinsi Bali";
    let current = regionMap.get(regionId);
    let guard = 0;
    while (current && guard < 5) {
      if (current.type === "regency" || current.type === "city") {
        return current.name
          .replace(/^Kabupaten\s+/i, "Kab. ")
          .replace(/^Kota\s+/i, "Kota ");
      }
      current = current.parent_id ? regionMap.get(current.parent_id) : undefined;
      guard += 1;
    }
    return regionMap.get(regionId)?.name ?? "Provinsi Bali";
  }

  const projects = projectsRes.data ?? [];
  let totalBudgetCeiling = 0;
  let totalRealization = 0;
  let totalProgress = 0;
  const riskCounts = { low: 0, medium: 0, high: 0 };
  const statusCounts: Record<ProjectStatus, number> = {
    planned: 0,
    ongoing: 0,
    completed: 0,
    delayed: 0,
  };
  const budgetByRegionMap = new Map<string, { budget: number; realization: number }>();

  for (const project of projects) {
    const budget = Number(project.budget_ceiling ?? 0);
    const realization = Number(project.realization ?? 0);
    const progress = Number(project.progress ?? 0);
    totalBudgetCeiling += budget;
    totalRealization += realization;
    totalProgress += progress;

    const status = project.status as ProjectStatus;
    if (status in statusCounts) {
      statusCounts[status] += 1;
    }

    const risk = calculateProjectRisk({
      actualProgress: progress,
      startDate: project.start_date,
      endDate: project.end_date,
      budgetCeiling: budget,
      realization,
    });
    riskCounts[risk.riskLevel] += 1;

    const regencyName = resolveRegencyName(project.region_id);
    const currentRegion = budgetByRegionMap.get(regencyName) ?? { budget: 0, realization: 0 };
    currentRegion.budget += budget;
    currentRegion.realization += realization;
    budgetByRegionMap.set(regencyName, currentRegion);
  }

  const absorptionRate =
    totalBudgetCeiling > 0 ? Math.round((totalRealization / totalBudgetCeiling) * 1000) / 10 : 0;
  const averageProgress =
    projects.length > 0 ? Math.round((totalProgress / projects.length) * 10) / 10 : 0;

  const reports = reportsRes.data ?? [];
  const reportsSummary = {
    total: reports.length,
    moderation: {
      pending: reports.filter((r) => r.moderation_status === "pending").length,
      approved: reports.filter((r) => r.moderation_status === "approved").length,
      flagged: reports.filter((r) => r.moderation_status === "flagged").length,
      hidden: reports.filter((r) => r.moderation_status === "hidden").length,
    },
    handling: {
      received: reports.filter((r) => r.status === "received").length,
      verified: reports.filter((r) => r.status === "verified").length,
      in_progress: reports.filter((r) => r.status === "in_progress").length,
      resolved: reports.filter((r) => r.status === "resolved").length,
      rejected: reports.filter((r) => r.status === "rejected").length,
    },
  };

  const projectsByStatusChart: Array<{ status: string; label: string; count: number }> = (
    ["ongoing", "delayed", "completed", "planned"] as ProjectStatus[]
  ).map((status) => ({
    status,
    label: PROJECT_STATUS_LABELS[status],
    count: statusCounts[status],
  }));

  const budgetByRegionChart = Array.from(budgetByRegionMap.entries())
    .map(([regionName, values]) => ({
      regionName,
      budgetMiliar: Math.round((values.budget / 1_000_000_000) * 10) / 10,
      realizationMiliar: Math.round((values.realization / 1_000_000_000) * 10) / 10,
    }))
    .sort((a, b) => b.budgetMiliar - a.budgetMiliar)
    .slice(0, 9);

  const recentActivities: ActivityLogItem[] = (logsRes.data ?? []).map((row) => {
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

  return {
    agenciesByStatus,
    usersSummary,
    projectsSummary: {
      total: projects.length,
      planned: statusCounts.planned,
      ongoing: statusCounts.ongoing,
      completed: statusCounts.completed,
      delayed: statusCounts.delayed,
      totalBudgetCeiling,
      totalRealization,
      absorptionRate,
      averageProgress,
      riskCounts,
    },
    reportsSummary,
    unansweredFeedbacks: feedbacksRes.count ?? 0,
    projectsByStatusChart,
    budgetByRegionChart,
    recentActivities,
  };
}
