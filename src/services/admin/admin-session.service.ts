import { createSupabaseServerClient } from "@/lib/supabase/server";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import type { UserRole } from "@/lib/constants/roles";

export interface AdminProfile {
  id: string;
  fullName: string;
  email: string;
  role: "admin";
  status: "active";
}

export interface AdminSidebarCounts {
  pendingAgencies: number;
  highRiskProjects: number;
  pendingModerationReports: number;
}

export interface AdminContext {
  profile: AdminProfile;
  counts: AdminSidebarCounts;
}

export interface ActiveNonAdminUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: "active" | "suspended";
}

export interface AdminGateState {
  adminContext: AdminContext | null;
  currentUser: ActiveNonAdminUser | null;
}

export async function getAdminGateState(): Promise<AdminGateState> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();

    const userId = userData?.user?.id;
    if (userError || !userId) {
      if (userError) {
        console.warn("[AdminAuth] Session validation failed:", userError.message);
      }
      return { adminContext: null, currentUser: null };
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, status")
      .eq("id", userId)
      .maybeSingle();

    if (profileError || !profile) {
      console.warn(
        "[AdminAuth] Profile lookup failed for user:",
        userId,
        profileError?.message ?? "Profile not found"
      );
      return { adminContext: null, currentUser: null };
    }

    if (profile.role !== "admin" || profile.status !== "active") {
      return {
        adminContext: null,
        currentUser: {
          id: profile.id,
          fullName: profile.full_name,
          email: profile.email,
          role: profile.role as UserRole,
          status: profile.status as "active" | "suspended",
        },
      };
    }

    const [agenciesRes, projectsRes, reportsRes] = await Promise.all([
      supabase
        .from("agencies")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending"),
      supabase
        .from("projects")
        .select("progress, start_date, end_date, budget_ceiling, realization, status"),
      supabase
        .from("reports")
        .select("id", { count: "exact", head: true })
        .eq("moderation_status", "pending"),
    ]);

    const highRiskProjects = (projectsRes.data ?? []).filter((project) => {
      const risk = calculateProjectRisk({
        actualProgress: Number(project.progress ?? 0),
        startDate: project.start_date,
        endDate: project.end_date,
        budgetCeiling: Number(project.budget_ceiling ?? 0),
        realization: Number(project.realization ?? 0),
      });
      return risk.riskLevel === "high";
    }).length;

    return {
      adminContext: {
        profile: {
          id: profile.id,
          fullName: profile.full_name,
          email: profile.email,
          role: "admin",
          status: "active",
        },
        counts: {
          pendingAgencies: agenciesRes.count ?? 0,
          highRiskProjects,
          pendingModerationReports: reportsRes.count ?? 0,
        },
      },
      currentUser: null,
    };
  } catch {
    return { adminContext: null, currentUser: null };
  }
}

export async function getAdminContext(): Promise<AdminContext | null> {
  const { adminContext } = await getAdminGateState();
  return adminContext;
}
