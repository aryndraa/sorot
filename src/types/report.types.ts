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

export type UserActivityEntityType = "report" | "feedback";

export type UserActivityActionFilter = "created" | "responded";

export interface UserActivityItem {
  id: string;
  type: UserActivityType;
  entityType: UserActivityEntityType;
  actionCategory: UserActivityActionFilter;
  description: string;
  timestampLabel: string;
  targetId: string;
  targetCode: string;
  targetTitle: string;
  agencyName?: string;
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

export interface UserReportTimelineEntry {
  id: string;
  activityTitle: string;
  status: ReportStatus;
  timestamp: string;
  notes: string;
  actorName?: string;
}

export interface UserReportAgencyResponse {
  agencyName: string;
  respondedAt: string;
  message: string;
  followUpSummary?: string;
  rejectionReason?: string;
}

export interface UserReportMediaItem {
  id: string;
  url: string;
  caption: string;
  uploadedAt: string;
  kind: "citizen_initial" | "agency_followup";
}

export interface ReportCoordinates {
  latitude: number;
  longitude: number;
}

export interface UserReportDetail extends UserReportSummary {
  projectCode: string;
  agencyName: string;
  incidentDate: string;
  description: string;
  projectCoordinates?: ReportCoordinates;
  problemCoordinates?: ReportCoordinates;
  stageDates: Partial<Record<ReportStatus, string>>;
  timeline: UserReportTimelineEntry[];
  agencyResponse: UserReportAgencyResponse | null;
  citizenPhotos: UserReportMediaItem[];
  followUpPhotos: UserReportMediaItem[];
}
