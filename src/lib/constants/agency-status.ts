export type AgencyStatus = "pending" | "verified" | "rejected" | "suspended";

export const AGENCY_STATUS_LABELS: Record<AgencyStatus, string> = {
  pending: "Menunggu Verifikasi",
  verified: "Terverifikasi",
  rejected: "Ditolak",
  suspended: "Ditangguhkan",
};
