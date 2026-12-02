import {
  MOCK_USER_ACTIVITIES,
  MOCK_USER_PROFILE,
  MOCK_USER_REPORTS,
} from "@/lib/constants/mock-user-dashboard";
import type { UserDashboardData, UserDashboardStats } from "@/types/report.types";

/**
 * Computes report summary statistics directly from the user's report list
 * so dashboard counters always reconcile with displayed report records.
 */
export function computeUserDashboardStats(
  reports: typeof MOCK_USER_REPORTS
): UserDashboardStats {
  return {
    total: reports.length,
    received: reports.filter((item) => item.status === "received").length,
    inProgress: reports.filter((item) => item.status === "in_progress").length,
    resolved: reports.filter((item) => item.status === "resolved").length,
  };
}

/**
 * Returns dashboard summary data for the citizen panel (/user/dashboard).
 */
export function getUserDashboardData(): UserDashboardData {
  const sortedReports = [...MOCK_USER_REPORTS].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  return {
    user: MOCK_USER_PROFILE,
    stats: computeUserDashboardStats(sortedReports),
    recentReports: sortedReports.slice(0, 5),
    recentActivities: MOCK_USER_ACTIVITIES,
  };
}
