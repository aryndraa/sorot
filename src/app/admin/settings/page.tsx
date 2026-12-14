import { AdminSettingsView } from "@/components/admin/settings/admin-settings-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { getSystemSettings } from "@/services/admin/admin-settings.service";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  let settings: Awaited<ReturnType<typeof getSystemSettings>> | null = null;
  let errorMessage: string | null = null;

  try {
    settings = await getSystemSettings();
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage || !settings) {
    return (
      <AdminErrorState
        title="Gagal memuat pengaturan sistem"
        message={errorMessage ?? "Data tidak tersedia."}
      />
    );
  }

  return <AdminSettingsView initial={settings} />;
}
