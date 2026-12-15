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

export const REPORT_MODERATION_LABELS: Record<ReportModerationStatus, string> = {
  pending: "Menunggu Moderasi",
  approved: "Disetujui",
  flagged: "Ditandai",
  hidden: "Disembunyikan",
};

export const REPORT_PRIORITY_LABELS: Record<ReportPriority, string> = {
  low: "Rendah",
  medium: "Sedang",
  high: "Tinggi",
  critical: "Kritis",
};

export const REPORT_CATEGORIES = [
  "Kerusakan Infrastruktur",
  "Kualitas Pembangunan",
  "Keterlambatan Pembangunan",
  "Keselamatan dan Keamanan",
  "Dampak Lingkungan",
  "Gangguan Aktivitas Masyarakat",
  "Lainnya",
] as const;

export type ReportCategory = (typeof REPORT_CATEGORIES)[number];
