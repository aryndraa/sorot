import { z } from "zod";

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
