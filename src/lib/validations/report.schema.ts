import { z } from "zod";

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
  category: z.string().trim().min(1, "Pilih kategori laporan."),
  location: z
    .string()
    .trim()
    .min(5, "Lokasi permasalahan minimal 5 karakter.")
    .max(200, "Lokasi permasalahan maksimal 200 karakter."),
  description: z
    .string()
    .trim()
    .min(20, "Uraian permasalahan minimal 20 karakter agar dapat ditindaklanjuti.")
    .max(2000, "Uraian permasalahan maksimal 2000 karakter."),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
