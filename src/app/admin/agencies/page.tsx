import type { Metadata } from "next";
import { AgenciesListView } from "@/components/admin/agencies/agencies-list-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { listAgencies } from "@/services/admin/admin-agencies.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pemantauan Instansi",
};

export default async function AdminAgenciesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const params = await searchParams;
  let agencies: Awaited<ReturnType<typeof listAgencies>> | null = null;
  let errorMessage: string | null = null;

  try {
    agencies = await listAgencies();
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage || !agencies) {
    return (
      <AdminErrorState
        title="Gagal memuat daftar instansi"
        message={errorMessage ?? "Data tidak tersedia."}
      />
    );
  }

  return <AgenciesListView agencies={agencies} initialStatus={params.status ?? "all"} />;
}
