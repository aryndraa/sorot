import { z } from "zod";

export const agencyStatusActionSchema = z
  .object({
    agencyId: z.string().uuid("ID instansi tidak valid."),
    nextStatus: z.enum(["verified", "rejected", "suspended"]),
    note: z.string().trim().max(500, "Catatan maksimal 500 karakter.").optional().default(""),
  })
  .superRefine((val, ctx) => {
    if ((val.nextStatus === "rejected" || val.nextStatus === "suspended") && val.note.length < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["note"],
        message: "Catatan alasan wajib diisi minimal 5 karakter untuk penolakan atau penangguhan.",
      });
    }
  });

export const reportModerationActionSchema = z
  .object({
    reportId: z.string().uuid("ID laporan tidak valid."),
    nextModeration: z.enum(["pending", "approved", "flagged", "hidden"]),
    note: z.string().trim().max(500, "Catatan maksimal 500 karakter.").optional().default(""),
  })
  .superRefine((val, ctx) => {
    if ((val.nextModeration === "flagged" || val.nextModeration === "hidden") && val.note.length < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["note"],
        message: "Catatan alasan wajib diisi minimal 5 karakter saat menandai atau menyembunyikan laporan.",
      });
    }
  });

export const deleteFeedbackActionSchema = z.object({
  feedbackId: z.string().uuid("ID masukan tidak valid."),
  reason: z
    .string()
    .trim()
    .min(5, "Alasan penghapusan wajib diisi minimal 5 karakter.")
    .max(500, "Alasan maksimal 500 karakter."),
});

export const userStatusActionSchema = z
  .object({
    userId: z.string().uuid("ID pengguna tidak valid."),
    nextStatus: z.enum(["active", "suspended"]),
    reason: z.string().trim().max(500, "Alasan maksimal 500 karakter.").optional().default(""),
  })
  .superRefine((val, ctx) => {
    if (val.nextStatus === "suspended" && val.reason.length < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["reason"],
        message: "Alasan penangguhan wajib diisi minimal 5 karakter.",
      });
    }
  });

export const assignGovernmentRoleSchema = z.object({
  userId: z.string().uuid("ID pengguna tidak valid."),
  agencyId: z.string().uuid("Pilih instansi terverifikasi."),
});

export const revokeGovernmentRoleSchema = z.object({
  userId: z.string().uuid("ID pengguna tidak valid."),
});

export const regionFormSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Nama wilayah minimal 2 karakter.").max(120),
  code: z.string().trim().min(2, "Kode wilayah minimal 2 karakter.").max(24),
  type: z.enum(["province", "regency", "city", "district", "village"]),
  parentId: z.string().uuid().nullable().optional().default(null),
});

export const categoryFormSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter.").max(100),
  description: z.string().trim().max(400).optional().default(""),
});

export const systemSettingsSchema = z.object({
  aiModerationEnabled: z.boolean(),
  maintenanceModeEnabled: z.boolean(),
  maintenanceMessage: z.string().trim().max(300).optional().default(""),
  notifyEmailOnReport: z.boolean(),
  notifyOnAnomaly: z.boolean(),
  maxUploadSizeMb: z.coerce.number().int().min(1, "Minimal 1 MB.").max(25, "Maksimal 25 MB."),
});

export type AgencyStatusActionInput = z.infer<typeof agencyStatusActionSchema>;
export type ReportModerationActionInput = z.infer<typeof reportModerationActionSchema>;
export type DeleteFeedbackActionInput = z.infer<typeof deleteFeedbackActionSchema>;
export type UserStatusActionInput = z.infer<typeof userStatusActionSchema>;
export type AssignGovernmentRoleInput = z.infer<typeof assignGovernmentRoleSchema>;
export type RegionFormInput = z.infer<typeof regionFormSchema>;
export type CategoryFormInput = z.infer<typeof categoryFormSchema>;
export type SystemSettingsInput = z.infer<typeof systemSettingsSchema>;
