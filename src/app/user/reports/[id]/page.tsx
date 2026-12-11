import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getUserReportDetailById } from "@/services/user/reports.service";
import { UserReportDetailView } from "@/components/user/user-report-detail-view";

interface UserReportDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: UserReportDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const report = getUserReportDetailById(id);

  if (!report) {
    return {
      title: "Laporan Tidak Ditemukan — SOROT",
    };
  }

  return {
    title: `${report.code}: ${report.title} — SOROT`,
    description: `Detail status penanganan dan tanggapan instansi untuk laporan ${report.code}.`,
  };
}

export default async function UserReportDetailPage({ params }: UserReportDetailPageProps) {
  const { id } = await params;
  const report = getUserReportDetailById(id);

  if (!report) {
    notFound();
  }

  return <UserReportDetailView report={report} />;
}
