"use server";

import { revalidatePath } from "next/cache";
import { systemSettingsSchema } from "@/lib/validations/admin.schema";
import { getAdminContext } from "@/services/admin/admin-session.service";
import { updateSystemSettings } from "@/services/admin/admin-settings.service";
import type { ApiResponse } from "@/types/api.types";

export async function updateSystemSettingsAction(input: {
  aiModerationEnabled: boolean;
  maintenanceModeEnabled: boolean;
  maintenanceMessage: string;
  notifyEmailOnReport: boolean;
  notifyOnAnomaly: boolean;
  maxUploadSizeMb: number;
}): Promise<ApiResponse<{ saved: boolean }>> {
  const admin = await getAdminContext();
  if (!admin) {
    return {
      success: false,
      message: "Sesi Super Admin tidak valid.",
      error: { code: "UNAUTHORIZED" },
    };
  }

  const parsed = systemSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Pengaturan tidak valid.",
      error: { code: "VALIDATION_ERROR" },
    };
  }

  try {
    await updateSystemSettings(parsed.data);
    revalidatePath("/admin/settings");
    revalidatePath("/admin/activity-logs");
    return {
      success: true,
      message: "Pengaturan sistem berhasil disimpan.",
      data: { saved: true },
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal menyimpan pengaturan sistem.",
      error: { code: "SAVE_FAILED" },
    };
  }
}
