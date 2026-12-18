import type { Metadata } from "next";
import { AdminSettingsView } from "@/components/admin/settings/admin-settings-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { getAdminContext } from "@/services/admin/admin-session.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pengaturan Sistem",
};

export default async function AdminSettingsPage() {
  const admin = await getAdminContext();

  if (!admin) {
    return (
      <AdminErrorState
        title="Gagal memuat profil admin"
        message="Data sesi akun admin tidak tersedia."
      />
    );
  }

  return <AdminSettingsView profile={admin.profile} />;
}
