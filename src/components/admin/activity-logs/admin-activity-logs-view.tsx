"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AdminSelect } from "@/components/admin/admin-select";
import { DatePicker } from "@/components/shared/date-picker";
import { formatDateId } from "@/lib/helpers/format-date";
import type { ListActivityLogsResult } from "@/services/admin/admin-activity.service";

interface AdminActivityLogsViewProps {
  result: ListActivityLogsResult;
  actionOptions: Array<{ value: string; label: string }>;
  initialFilters: {
    action: string;
    entityType: string;
    from: string;
    to: string;
  };
}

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

export function AdminActivityLogsView({
  result,
  actionOptions,
  initialFilters,
}: AdminActivityLogsViewProps) {
  const router = useRouter();
  const [action, setAction] = useState(initialFilters.action || "all");
  const [entityType, setEntityType] = useState(initialFilters.entityType || "all");
  const [from, setFrom] = useState(initialFilters.from || "");
  const [to, setTo] = useState(initialFilters.to || "");

  const hasActiveFilters =
    action !== "all" || entityType !== "all" || from !== "" || to !== "";

  const navigateWithFilters = (overrides?: {
    action?: string;
    entityType?: string;
    from?: string;
    to?: string;
    page?: number;
  }) => {
    const nextAction = overrides?.action ?? action;
    const nextEntityType = overrides?.entityType ?? entityType;
    const nextFrom = overrides?.from ?? from;
    const nextTo = overrides?.to ?? to;
    const nextPage = overrides?.page ?? 1;

    const sp = new URLSearchParams();
    if (nextAction && nextAction !== "all") sp.set("action", nextAction);
    if (nextEntityType && nextEntityType !== "all") sp.set("entityType", nextEntityType);
    if (nextFrom) sp.set("from", nextFrom);
    if (nextTo) sp.set("to", nextTo);
    if (nextPage > 1) sp.set("page", String(nextPage));

    const query = sp.toString();
    router.push(query ? `/admin/activity-logs?${query}` : "/admin/activity-logs");
  };

  const handleReset = () => {
    setAction("all");
    setEntityType("all");
    setFrom("");
    setTo("");
    router.push("/admin/activity-logs");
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

      {/* Compact Filter Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          navigateWithFilters({ page: 1 });
        }}
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-3"
      >
        <AdminSelect
          ariaLabel="Filter aksi"
          value={action}
          onChange={setAction}
          className="h-9 w-full rounded-xl text-xs sm:w-auto sm:min-w-[170px] sm:max-w-[230px]"
          options={[{ value: "all", label: "Semua Aksi" }, ...actionOptions]}
        />

        <AdminSelect
          ariaLabel="Filter entitas"
          value={entityType}
          onChange={setEntityType}
          className="h-9 w-full rounded-xl text-xs sm:w-auto sm:min-w-[150px]"
          options={[
            { value: "all", label: "Semua Entitas" },
            { value: "agency", label: "Instansi" },
            { value: "project", label: "Proyek" },
            { value: "report", label: "Laporan" },
            { value: "feedback", label: "Masukan" },
            { value: "profile", label: "Pengguna" },
            { value: "region", label: "Wilayah" },
            { value: "project_category", label: "Kategori" },
            { value: "system_setting", label: "Pengaturan" },
          ]}
        />

        <DatePicker
          value={from}
          onChange={setFrom}
          placeholder="Dari tanggal"
          ariaLabel="Dari tanggal"
          size="sm"
          allowClear
          className="w-full sm:w-40"
        />

        <DatePicker
          value={to}
          onChange={setTo}
          placeholder="Sampai tanggal"
          ariaLabel="Sampai tanggal"
          size="sm"
          allowClear
          className="w-full sm:w-40"
        />

        <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
          <Button
            type="submit"
            variant="dark"
            size="sm"
            className="h-9 flex-1 rounded-xl px-4 text-xs sm:flex-initial"
          >
            Terapkan
          </Button>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="h-9 rounded-xl px-3 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Reset</span>
            </Button>
          )}
        </div>
      </form>

      {result.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <Activity className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-bold text-foreground">Tidak ada log aktivitas</p>
          <p className="mt-1 text-xs font-medium text-zinc-600">
            Ubah filter aksi, entitas, atau rentang tanggal untuk melihat catatan lainnya.
          </p>
        </div>
      ) : (
        <Card className="overflow-hidden border-border bg-card">
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {result.items.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col gap-1.5 px-4 py-3.5 sm:flex-row sm:items-start sm:justify-between"
                >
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

      <AdminPagination
        currentPage={result.page}
        totalPages={result.totalPages}
        totalItems={result.total}
        pageSize={result.pageSize}
        itemLabel="catatan"
        onPageChange={(nextPage) => navigateWithFilters({ page: nextPage })}
      />
    </div>
  );
}
