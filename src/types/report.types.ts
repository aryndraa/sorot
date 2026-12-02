import type { ReportPriority, ReportStatus } from "@/lib/constants/report-status";

export interface UserReportSummary {
  id: string;
  code: string;
  title: string;
  projectId: string;
  projectName: string;
  location: string;
  category: string;
  priority: ReportPriority;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
}

export type UserActivityType = "submitted" | "verified" | "responded" | "resolved";

export interface UserActivityItem {
  id: string;
  type: UserActivityType;
  description: string;
  timestampLabel: string;
  reportId?: string;
  reportCode?: string;
  reportTitle?: string;
}

export interface UserDashboardStats {
  total: number;
  received: number;
  inProgress: number;
  resolved: number;
}

export interface UserProfileSummary {
  name: string;
  email: string;
  region: string;
  initials: string;
  joinedAt?: string;
}

export interface UserDashboardData {
  user: UserProfileSummary;
  stats: UserDashboardStats;
  recentReports: UserReportSummary[];
  recentActivities: UserActivityItem[];
}
