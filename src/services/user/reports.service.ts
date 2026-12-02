import { MOCK_USER_REPORTS } from "@/lib/constants/mock-user-dashboard";
import type { ReportStatus } from "@/lib/constants/report-status";
import type { UserReportSummary } from "@/types/report.types";

export const USER_REPORTS_PAGE_SIZE = 6;

export interface UserReportsFilter {
  q?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}

export interface UserReportsResult {
  items: UserReportSummary[];
  totalItems: number;
  totalAllReports: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

const VALID_REPORT_STATUSES: ReadonlySet<ReportStatus> = new Set([
  "received",
  "verified",
  "in_progress",
  "resolved",
  "rejected",
]);

export function normalizeReportStatusFilter(status?: string): string {
  if (status && VALID_REPORT_STATUSES.has(status as ReportStatus)) {
    return status;
  }
  return "all";
}

/**
 * Filters, sorts (newest first), and paginates the user's reports from local mock data.
 */
export function getUserReports(
  filter: UserReportsFilter = {},
  sourceReports: UserReportSummary[] = MOCK_USER_REPORTS
): UserReportsResult {
  const {
    q = "",
    status = "all",
    page = 1,
    pageSize = USER_REPORTS_PAGE_SIZE,
  } = filter;

  const normalizedQuery = q.trim().toLowerCase();

  const filtered = sourceReports.filter((report) => {
    if (status !== "all" && report.status !== status) return false;
    if (normalizedQuery) {
      const matchesTitle = report.title.toLowerCase().includes(normalizedQuery);
      const matchesProject = report.projectName.toLowerCase().includes(normalizedQuery);
      const matchesCode = report.code.toLowerCase().includes(normalizedQuery);
      if (!matchesTitle && !matchesProject && !matchesCode) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const totalItems = sorted.length;
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (currentPage - 1) * safePageSize;
  const items = sorted.slice(startIndex, startIndex + safePageSize);

  return {
    items,
    totalItems,
    totalAllReports: sourceReports.length,
    totalPages,
    currentPage,
    pageSize: safePageSize,
  };
}
