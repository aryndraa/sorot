import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { MOCK_USER_REPORTS } from "@/lib/constants/mock-user-dashboard";
import { MOCK_USER_REPORT_DETAILS } from "@/lib/constants/mock-user-reports-detail";
import type { ReportStatus } from "@/lib/constants/report-status";
import type { UserReportDetail, UserReportSummary } from "@/types/report.types";

export const USER_REPORTS_PAGE_SIZE = 6;

export interface UserReportsFilter {
  q?: string;
  status?: string;
  period?: string;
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

export interface ReportPeriodOption {
  value: string;
  label: string;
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

function getMonthKey(isoDate: string): string | null {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function normalizeReportPeriodFilter(
  period: string | undefined,
  sourceReports: UserReportSummary[] = MOCK_USER_REPORTS
): string {
  if (!period || period === "all") return "all";
  const validKeys = new Set(
    sourceReports.map((item) => getMonthKey(item.createdAt)).filter(Boolean) as string[]
  );
  return validKeys.has(period) ? period : "all";
}

export function getUserReportPeriodOptions(
  sourceReports: UserReportSummary[] = MOCK_USER_REPORTS
): ReportPeriodOption[] {
  const keys = new Set<string>();
  for (const report of sourceReports) {
    const key = getMonthKey(report.createdAt);
    if (key) keys.add(key);
  }

  return Array.from(keys)
    .sort((a, b) => b.localeCompare(a))
    .map((key) => {
      const [year, month] = key.split("-").map(Number);
      const date = new Date(year, (month || 1) - 1, 1);
      return {
        value: key,
        label: format(date, "MMMM yyyy", { locale: idLocale }),
      };
    });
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
    period = "all",
    page = 1,
    pageSize = USER_REPORTS_PAGE_SIZE,
  } = filter;

  const normalizedQuery = q.trim().toLowerCase();

  const filtered = sourceReports.filter((report) => {
    if (status !== "all" && report.status !== status) return false;
    if (period !== "all" && getMonthKey(report.createdAt) !== period) return false;
    if (normalizedQuery) {
      const matchesTitle = report.title.toLowerCase().includes(normalizedQuery);
      const matchesProject = report.projectName.toLowerCase().includes(normalizedQuery);
      const matchesCode = report.code.toLowerCase().includes(normalizedQuery);
      const matchesCategory = report.category.toLowerCase().includes(normalizedQuery);
      if (!matchesTitle && !matchesProject && !matchesCode && !matchesCategory) return false;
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

/**
 * Retrieves full local mock details for /user/reports/[id] matching either id or report code.
 */
export function getUserReportDetailById(
  idOrCode: string,
  sourceDetails: UserReportDetail[] = MOCK_USER_REPORT_DETAILS
): UserReportDetail | null {
  const normalized = decodeURIComponent(idOrCode).trim().toLowerCase();
  if (!normalized) return null;

  return (
    sourceDetails.find(
      (item) => item.id.toLowerCase() === normalized || item.code.toLowerCase() === normalized
    ) ?? null
  );
}
