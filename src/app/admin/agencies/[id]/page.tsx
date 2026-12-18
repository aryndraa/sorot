import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AgencyDetailView } from "@/components/admin/agencies/agency-detail-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { getAgencyDetail } from "@/services/admin/admin-agencies.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Detail Instansi",
};

export default async function AdminAgencyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let agency: Awaited<ReturnType<typeof getAgencyDetail>> = null;
  let errorMessage: string | null = null;

  try {
    agency = await getAgencyDetail(id);
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage) {
    return <AdminErrorState title="Gagal memuat detail instansi" message={errorMessage} />;
  }
  if (!agency) {
    notFound();
  }

  return <AgencyDetailView agency={agency} />;
}
