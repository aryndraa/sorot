import type { Metadata } from "next";
import { ReportsModerationView } from "@/components/admin/reports/reports-moderation-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import {
  listFeedbacksForModeration,
  listReportsForModeration,
} from "@/services/admin/admin-reports.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Moderasi Laporan",
};

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ moderation?: string }>;
}) {
  const params = await searchParams;
  let reports: Awaited<ReturnType<typeof listReportsForModeration>> | null = null;
  let feedbacks: Awaited<ReturnType<typeof listFeedbacksForModeration>> | null = null;
  let errorMessage: string | null = null;

  try {
    [reports, feedbacks] = await Promise.all([
      listReportsForModeration(),
      listFeedbacksForModeration(),
    ]);
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage || !reports || !feedbacks) {
    return (
      <AdminErrorState
        title="Gagal memuat data moderasi"
        message={errorMessage ?? "Data tidak tersedia."}
      />
    );
  }

  return (
    <ReportsModerationView
      reports={reports}
      feedbacks={feedbacks}
      initialModeration={params.moderation ?? "all"}
    />
  );
}
