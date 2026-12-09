import type { Metadata } from "next";
import { ReportDetailView } from "@/components/government/reports/report-detail-view";

export const metadata: Metadata = {
  title: "Detail & Tindak Lanjut Laporan | SOROT Bali",
};

export default async function GovernmentReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReportDetailView reportId={id} />;
}
