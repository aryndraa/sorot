import type { Metadata } from "next";
import { AdminDashboardView } from "@/components/admin/dashboard/admin-dashboard-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { getAdminDashboardData } from "@/services/admin/admin-dashboard.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard Admin",
};

export default async function AdminDashboardPage() {
  let data: Awaited<ReturnType<typeof getAdminDashboardData>> | null = null;
  let errorMessage: string | null = null;

  try {
    data = await getAdminDashboardData();
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage || !data) {
    return (
      <AdminErrorState
        title="Gagal memuat Dashboard Admin"
        message={errorMessage ?? "Data tidak tersedia."}
      />
    );
  }

  return <AdminDashboardView data={data} />;
}
