import type { Metadata } from "next";
import { AdminActivityLogsView } from "@/components/admin/activity-logs/admin-activity-logs-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import {
  ACTIVITY_ACTION_LABELS,
  listActivityLogs,
} from "@/services/admin/admin-activity.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Log Aktivitas",
};

export default async function AdminActivityLogsPage({
  searchParams,
}: {
  searchParams: Promise<{
    action?: string;
    entityType?: string;
    from?: string;
    to?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  let result: Awaited<ReturnType<typeof listActivityLogs>> | null = null;
  let errorMessage: string | null = null;

  try {
    result = await listActivityLogs({
      action: params.action,
      entityType: params.entityType,
      from: params.from,
      to: params.to,
      page,
    });
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage || !result) {
    return (
      <AdminErrorState
        title="Gagal memuat log aktivitas"
        message={errorMessage ?? "Data tidak tersedia."}
      />
    );
  }

  const actionOptions = Object.entries(ACTIVITY_ACTION_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  return (
    <AdminActivityLogsView
      result={result}
      actionOptions={actionOptions}
      initialFilters={{
        action: params.action ?? "all",
        entityType: params.entityType ?? "all",
        from: params.from ?? "",
        to: params.to ?? "",
      }}
    />
  );
}
