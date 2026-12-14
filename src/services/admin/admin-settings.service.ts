import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logAdminActivity } from "@/services/admin/admin-activity.service";
import type { Json } from "@/types/database.types";

export interface AdminSystemSettings {
  aiModerationEnabled: boolean;
  maintenanceModeEnabled: boolean;
  maintenanceMessage: string;
  notifyEmailOnReport: boolean;
  notifyOnAnomaly: boolean;
  maxUploadSizeMb: number;
}

const DEFAULT_SETTINGS: AdminSystemSettings = {
  aiModerationEnabled: true,
  maintenanceModeEnabled: false,
  maintenanceMessage: "",
  notifyEmailOnReport: true,
  notifyOnAnomaly: true,
  maxUploadSizeMb: 5,
};

function asObj(value: Json | undefined): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

export async function getSystemSettings(): Promise<AdminSystemSettings> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("system_settings")
    .select("key, value")
    .in("key", ["ai_moderation_enabled", "maintenance_mode", "notifications", "upload_limits"]);

  if (error) {
    throw new Error("Gagal memuat pengaturan sistem.");
  }

  const map = new Map((data ?? []).map((row) => [row.key, row.value]));

  const aiVal = asObj(map.get("ai_moderation_enabled"));
  const maintVal = asObj(map.get("maintenance_mode"));
  const notifVal = asObj(map.get("notifications"));
  const uploadVal = asObj(map.get("upload_limits"));

  const maxBytes =
    typeof uploadVal.max_file_size_bytes === "number"
      ? uploadVal.max_file_size_bytes
      : typeof uploadVal.max_size_mb === "number"
        ? uploadVal.max_size_mb * 1024 * 1024
        : DEFAULT_SETTINGS.maxUploadSizeMb * 1024 * 1024;

  return {
    aiModerationEnabled:
      typeof aiVal.enabled === "boolean" ? aiVal.enabled : DEFAULT_SETTINGS.aiModerationEnabled,
    maintenanceModeEnabled:
      typeof maintVal.enabled === "boolean"
        ? maintVal.enabled
        : DEFAULT_SETTINGS.maintenanceModeEnabled,
    maintenanceMessage:
      typeof maintVal.message === "string" ? maintVal.message : DEFAULT_SETTINGS.maintenanceMessage,
    notifyEmailOnReport:
      typeof notifVal.email_on_new_report === "boolean"
        ? notifVal.email_on_new_report
        : DEFAULT_SETTINGS.notifyEmailOnReport,
    notifyOnAnomaly:
      typeof notifVal.alert_on_anomaly === "boolean"
        ? notifVal.alert_on_anomaly
        : DEFAULT_SETTINGS.notifyOnAnomaly,
    maxUploadSizeMb: Math.max(1, Math.round(maxBytes / (1024 * 1024))),
  };
}

export async function updateSystemSettings(input: AdminSystemSettings): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const now = new Date().toISOString();

  const rows: Array<{ key: string; value: Json; updated_at: string }> = [
    {
      key: "ai_moderation_enabled",
      value: { enabled: input.aiModerationEnabled },
      updated_at: now,
    },
    {
      key: "maintenance_mode",
      value: { enabled: input.maintenanceModeEnabled, message: input.maintenanceMessage },
      updated_at: now,
    },
    {
      key: "notifications",
      value: {
        email_on_new_report: input.notifyEmailOnReport,
        alert_on_anomaly: input.notifyOnAnomaly,
      },
      updated_at: now,
    },
    {
      key: "upload_limits",
      value: {
        max_size_mb: input.maxUploadSizeMb,
        max_file_size_bytes: input.maxUploadSizeMb * 1024 * 1024,
      },
      updated_at: now,
    },
  ];

  const { error } = await supabase.from("system_settings").upsert(rows, { onConflict: "key" });
  if (error) {
    throw new Error("Gagal menyimpan pengaturan sistem.");
  }

  await logAdminActivity("update_setting", "system_setting", null, {
    ai_moderation_enabled: input.aiModerationEnabled,
    maintenance_mode: input.maintenanceModeEnabled,
    max_upload_size_mb: input.maxUploadSizeMb,
  });
}
