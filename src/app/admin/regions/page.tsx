import type { Metadata } from "next";
import { AdminRegionsView } from "@/components/admin/master-data/admin-regions-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { listRegions } from "@/services/admin/admin-master-data.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Master Wilayah",
};

export default async function AdminRegionsPage() {
  let regions: Awaited<ReturnType<typeof listRegions>> | null = null;
  let errorMessage: string | null = null;

  try {
    regions = await listRegions();
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage || !regions) {
    return (
      <AdminErrorState
        title="Gagal memuat master data wilayah"
        message={errorMessage ?? "Data tidak tersedia."}
      />
    );
  }

  return <AdminRegionsView regions={regions} />;
}
