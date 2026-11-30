export type ReportStatus = "received" | "verified" | "in_progress" | "resolved" | "rejected";

export type ReportModerationStatus = "pending" | "approved" | "flagged" | "hidden";

export type ReportPriority = "low" | "medium" | "high" | "critical";

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  received: "Diterima",
  verified: "Diverifikasi",
  in_progress: "Ditindaklanjuti",
  resolved: "Selesai",
  rejected: "Ditolak",
};
