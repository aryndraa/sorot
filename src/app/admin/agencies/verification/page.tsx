import type { Metadata } from "next";
import { AgencyVerificationView } from "@/components/admin/agencies/agency-verification-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { listAgencies } from "@/services/admin/admin-agencies.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Verifikasi Instansi Baru",
};

export default async function AdminAgencyVerificationPage() {
  let pendingAgencies: Awaited<ReturnType<typeof listAgencies>> | null = null;
  let errorMessage: string | null = null;

  try {
    pendingAgencies = await listAgencies({ status: "pending" });
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage || !pendingAgencies) {
    return (
      <AdminErrorState
        title="Gagal memuat antrean verifikasi instansi"
        message={errorMessage ?? "Data tidak tersedia."}
      />
    );
  }

  return <AgencyVerificationView pendingAgencies={pendingAgencies} />;
}
