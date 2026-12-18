import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReportModerationDetailView } from "@/components/admin/reports/report-moderation-detail-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { getReportModerationDetail } from "@/services/admin/admin-reports.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Detail Moderasi Laporan",
};

export default async function AdminReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let report: Awaited<ReturnType<typeof getReportModerationDetail>> = null;
  let errorMessage: string | null = null;

  try {
    report = await getReportModerationDetail(id);
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage) {
    return <AdminErrorState title="Gagal memuat detail laporan" message={errorMessage} />;
  }
  if (!report) {
    notFound();
  }

  return <ReportModerationDetailView report={report} />;
}
