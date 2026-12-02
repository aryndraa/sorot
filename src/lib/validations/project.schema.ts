import { z } from "zod";

export const projectFormSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(4, "Kode proyek minimal 4 karakter")
      .max(40, "Kode proyek maksimal 40 karakter"),
    name: z
      .string()
      .trim()
      .min(5, "Nama proyek minimal 5 karakter")
      .max(180, "Nama proyek maksimal 180 karakter"),
    category: z.string().min(1, "Kategori proyek wajib dipilih"),
    region: z.string().min(1, "Wilayah Bali wajib dipilih"),
    description: z
      .string()
      .trim()
      .min(15, "Deskripsi proyek minimal 15 karakter")
      .max(1000, "Deskripsi proyek maksimal 1000 karakter"),
    contractor: z
      .string()
      .trim()
      .min(2, "Nama kontraktor wajib diisi")
      .max(120, "Nama kontraktor maksimal 120 karakter"),
    fundingSource: z
      .string()
      .trim()
      .min(3, "Sumber pendanaan wajib diisi")
      .max(120, "Sumber pendanaan maksimal 120 karakter"),
    budgetCeiling: z.coerce
      .number()
      .min(1_000_000, "Pagu anggaran minimal Rp 1.000.000"),
    startDate: z.string().min(1, "Tanggal mulai wajib diisi"),
    endDate: z.string().min(1, "Tanggal selesai wajib diisi"),
    latitude: z.coerce
      .number()
      .min(-9.0, "Lintang harus berada di wilayah Bali (-9.0 s.d. -8.0)")
      .max(-7.9, "Lintang harus berada di wilayah Bali (-9.0 s.d. -8.0)"),
    longitude: z.coerce
      .number()
      .min(114.3, "Bujur harus berada di wilayah Bali (114.3 s.d. 115.8)")
      .max(115.8, "Bujur harus berada di wilayah Bali (114.3 s.d. 115.8)"),
    status: z.enum(["planned", "ongoing", "completed", "delayed"]),
    isPlanned: z.boolean(),
  })
  .refine(
    (data) => new Date(data.endDate).getTime() >= new Date(data.startDate).getTime(),
    {
      path: ["endDate"],
      message: "Tanggal selesai harus sama atau setelah tanggal mulai",
    }
  );

export const projectProgressSchema = z.object({
  progress: z.coerce
    .number()
    .min(0, "Progres minimal 0%")
    .max(100, "Progres maksimal 100%"),
  notes: z
    .string()
    .trim()
    .min(10, "Catatan perkembangan minimal 10 karakter")
    .max(600, "Catatan perkembangan maksimal 600 karakter"),
  evidenceCaption: z.string().trim().max(160).optional(),
});

export const projectBudgetSchema = z.object({
  budgetCeiling: z.coerce
    .number()
    .min(1_000_000, "Pagu anggaran minimal Rp 1.000.000"),
  realization: z.coerce
    .number()
    .min(0, "Realisasi anggaran tidak boleh negatif"),
  notes: z
    .string()
    .trim()
    .min(8, "Catatan pembaruan anggaran minimal 8 karakter")
    .max(500, "Catatan maksimal 500 karakter"),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;
export type ProjectProgressValues = z.infer<typeof projectProgressSchema>;
export type ProjectBudgetValues = z.infer<typeof projectBudgetSchema>;
