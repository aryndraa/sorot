import { z } from "zod";
import { REPORT_CATEGORIES } from "@/lib/constants/report-status";

export const reportActionSchema = z.object({
  status: z.enum(["received", "verified", "in_progress", "resolved", "rejected"]),
  priority: z.enum(["low", "medium", "high", "critical"]),
  notes: z
    .string()
    .trim()
    .min(10, "Tanggapan atau catatan tindak lanjut minimal 10 karakter")
    .max(800, "Tanggapan maksimal 800 karakter"),
});

export type ReportActionValues = z.infer<typeof reportActionSchema>;

export const MAX_REPORT_PHOTO_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_REPORT_PHOTO_SIZE_MB = 5;
export const ALLOWED_REPORT_PHOTO_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const createReportSchema = z.object({
  projectId: z.string().trim().min(1, "Pilih proyek pembangunan terkait."),
  title: z
    .string()
    .trim()
    .min(5, "Judul laporan minimal 5 karakter.")
    .max(140, "Judul laporan maksimal 140 karakter."),
  category: z
    .string()
    .trim()
    .refine(
      (value) => (REPORT_CATEGORIES as readonly string[]).includes(value),
      "Pilih kategori laporan yang valid."
    ),
  location: z
    .string()
    .trim()
    .min(5, "Lokasi masalah minimal 5 karakter (nama jalan, desa, kecamatan, atau patokan).")
    .max(250, "Lokasi masalah maksimal 250 karakter."),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  incidentDate: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((value) => {
      if (!value) return true;
      const parsed = new Date(`${value}T00:00:00`);
      if (Number.isNaN(parsed.getTime())) return false;
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      return parsed <= today;
    }, "Tanggal kejadian tidak valid atau melebihi hari ini."),
  description: z
    .string()
    .trim()
    .min(20, "Uraian permasalahan minimal 20 karakter agar dapat ditindaklanjuti.")
    .max(2000, "Uraian permasalahan maksimal 2000 karakter."),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
