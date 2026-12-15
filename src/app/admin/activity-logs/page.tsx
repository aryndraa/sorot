import Link from "next/link";
import { Activity, ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import {
  ACTIVITY_ACTION_LABELS,
  listActivityLogs,
} from "@/services/admin/admin-activity.service";
import { formatDateId } from "@/lib/helpers/format-date";

export const dynamic = "force-dynamic";

function formatMetadataSummary(metadata: Record<string, unknown> | null): string {
  if (!metadata) return "—";
  const entries = Object.entries(metadata).filter(
    ([, val]) => val !== null && val !== undefined && val !== ""
  );
  if (entries.length === 0) return "—";
  return entries
    .slice(0, 4)
    .map(([key, val]) => `${key.replace(/_/g, " ")}: ${String(val)}`)
    .join(" · ");
}

export default async function AdminActivityLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string; entityType?: string; from?: string; to?: string; page?: string }>;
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

  const buildHref = (nextPage: number) => {
    const sp = new URLSearchParams();
    if (params.action && params.action !== "all") sp.set("action", params.action);
    if (params.entityType && params.entityType !== "all") sp.set("entityType", params.entityType);
    if (params.from) sp.set("from", params.from);
    if (params.to) sp.set("to", params.to);
    sp.set("page", String(nextPage));
    return `/admin/activity-logs?${sp.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Log Aktivitas Sistem
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          Catatan audit seluruh aksi Super Admin dan instansi pelaksana ({result.total} catatan).
        </p>
      </div>

      <form
        method="GET"
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5"
      >
        <select
          name="action"
          defaultValue={params.action ?? "all"}
          aria-label="Filter aksi"
          className="h-9 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
        >
          <option value="all">Semua Aksi</option>
          {Object.entries(ACTIVITY_ACTION_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>

        <select
          name="entityType"
          defaultValue={params.entityType ?? "all"}
          aria-label="Filter entitas"
          className="h-9 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
        >
          <option value="all">Semua Entitas</option>
          <option value="agency">Instansi</option>
          <option value="project">Proyek</option>
          <option value="report">Laporan</option>
          <option value="feedback">Masukan</option>
          <option value="profile">Pengguna</option>
          <option value="region">Wilayah</option>
          <option value="project_category">Kategori</option>
          <option value="system_setting">Pengaturan</option>
        </select>

        <input
          type="date"
          name="from"
          defaultValue={params.from ?? ""}
          aria-label="Dari tanggal"
          className="h-9 rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground"
        />
        <input
          type="date"
          name="to"
          defaultValue={params.to ?? ""}
          aria-label="Sampai tanggal"
          className="h-9 rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground"
        />

        <button
          type="submit"
          className="inline-flex h-9 items-center rounded-full bg-foreground px-4 text-xs font-bold text-background hover:bg-foreground/90"
        >
          Terapkan
        </button>
      </form>

      {result.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <Activity className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-bold text-foreground">Tidak ada log aktivitas</p>
        </div>
      ) : (
        <Card className="overflow-hidden border-border bg-card">
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {result.items.map((log) => (
                <div key={log.id} className="flex flex-col gap-1.5 px-4 py-3.5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-foreground">{log.actionLabel}</p>
                    <p className="mt-0.5 text-xs font-medium text-zinc-600">
                      {log.actorName} · {log.entityType}
                    </p>
                    <p className="mt-1 text-xs font-medium text-zinc-500">
                      {formatMetadataSummary(log.metadata)}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium tabular-nums text-zinc-500">
                    {formatDateId(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center justify-between text-xs font-medium text-zinc-600">
        <span className="tabular-nums">
          Halaman {result.page} dari {result.totalPages}
        </span>
        <div className="flex items-center gap-2">
          {result.page > 1 && (
            <Link
              href={buildHref(result.page - 1)}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 font-bold text-foreground hover:bg-secondary"
            >
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              Sebelumnya
            </Link>
          )}
          {result.page < result.totalPages && (
            <Link
              href={buildHref(result.page + 1)}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 font-bold text-foreground hover:bg-secondary"
            >
              Berikutnya
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
