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
    supervisorConsultant: z.string().trim().max(120).optional(),
    fundingSource: z
      .string()
      .trim()
      .min(3, "Sumber pendanaan wajib diisi")
      .max(120, "Sumber pendanaan maksimal 120 karakter"),
    budgetCeiling: z.coerce
      .number()
      .min(1_000_000, "Pagu anggaran minimal Rp 1.000.000"),
    contractNumber: z.string().trim().max(80).optional(),
    procurementMethod: z.string().trim().max(80).optional(),
    addressOrArea: z.string().trim().max(200).optional(),
    corridorOrSegment: z.string().trim().max(160).optional(),
    scopeOfWorkText: z.string().trim().max(1500).optional(),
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
  title: z
    .string()
    .trim()
    .min(5, "Judul tahapan progres minimal 5 karakter")
    .max(140, "Judul tahapan maksimal 140 karakter"),
  stageLabel: z.enum(["Perencanaan", "Pelaksanaan", "Penyelesaian"]),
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

export const budgetExpenditureSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Judul pencairan/pengeluaran minimal 5 karakter")
    .max(140, "Judul maksimal 140 karakter"),
  date: z.string().min(1, "Tanggal pencairan wajib diisi"),
  amount: z.coerce.number().min(1, "Nominal pengeluaran harus lebih dari Rp 0"),
  categoryId: z.string().min(1, "Kategori anggaran wajib dipilih"),
  vendor: z.string().trim().max(120).optional(),
  description: z
    .string()
    .trim()
    .min(8, "Keterangan pencairan minimal 8 karakter")
    .max(400, "Keterangan maksimal 400 karakter"),
  documentTitle: z.string().trim().max(140).optional(),
  documentType: z.string().trim().max(80).optional(),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;
export type ProjectProgressValues = z.infer<typeof projectProgressSchema>;
export type ProjectBudgetValues = z.infer<typeof projectBudgetSchema>;
export type BudgetExpenditureValues = z.infer<typeof budgetExpenditureSchema>;
