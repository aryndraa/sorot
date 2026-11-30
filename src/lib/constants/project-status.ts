import type { AnomalyIndicator, ProjectStatus, RiskLevel } from "@/types/project.types";

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planned: "Direncanakan",
  ongoing: "Berjalan",
  completed: "Selesai",
  delayed: "Terlambat",
};

export const RISK_LEVEL_LABELS: Record<RiskLevel, string> = {
  low: "Risiko Rendah",
  medium: "Perlu Perhatian",
  high: "Risiko Tinggi",
};

export const ANOMALY_LABELS: Record<AnomalyIndicator, string> = {
  budget_overrun: "Melebihi Pagu",
  behind_schedule: "Progres Tertinggal",
  budget_progress_mismatch: "Serapan Tidak Seimbang",
  past_deadline: "Melewati Tenggat",
};

export const BALI_REGIONS = [
  "Kota Denpasar",
  "Kabupaten Badung",
  "Kabupaten Gianyar",
  "Kabupaten Tabanan",
  "Kabupaten Buleleng",
  "Kabupaten Bangli",
  "Kabupaten Karangasem",
  "Kabupaten Klungkung",
  "Kabupaten Jembrana",
] as const;

export const PROJECT_CATEGORIES = [
  "Jalan & Jembatan",
  "Drainase",
  "Fasilitas Umum",
  "Pendidikan & Kesehatan",
  "Air Bersih & Sanitasi",
] as const;
