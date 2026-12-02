"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  FileText,
  FolderSearch,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  REPORT_STATUS_LABELS,
  type ReportPriority,
  type ReportStatus,
} from "@/lib/constants/report-status";
import { formatDateId } from "@/lib/helpers/format-date";
import { getUserReports } from "@/services/user/reports.service";
import { ReportStatusBadge } from "@/components/shared/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import type { UserReportSummary } from "@/types/report.types";

const STATUS_FILTER_OPTIONS: { value: ReportStatus; label: string }[] = [
  { value: "received", label: REPORT_STATUS_LABELS.received },
  { value: "verified", label: REPORT_STATUS_LABELS.verified },
  { value: "in_progress", label: REPORT_STATUS_LABELS.in_progress },
  { value: "resolved", label: REPORT_STATUS_LABELS.resolved },
  { value: "rejected", label: REPORT_STATUS_LABELS.rejected },
];

const PRIORITY_LABELS: Record<ReportPriority, { label: string; className: string }> = {
  low: { label: "Prioritas Rendah", className: "bg-zinc-100 text-zinc-700" },
  medium: { label: "Prioritas Sedang", className: "bg-amber-50 text-amber-800" },
  high: { label: "Prioritas Tinggi", className: "bg-red-50 text-red-700" },
  critical: { label: "Prioritas Kritis", className: "bg-red-100 text-red-800" },
};

interface UserReportsListProps {
  reports: UserReportSummary[];
  initialFilter: {
    q: string;
    status: string;
    page: number;
  };
}

export function UserReportsList({ reports, initialFilter }: UserReportsListProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = React.useState(initialFilter.q);
  const [status, setStatus] = React.useState(initialFilter.status);
  const [page, setPage] = React.useState(initialFilter.page);

  const syncUrl = React.useCallback(
    (next: { q: string; status: string; page: number }) => {
      const params = new URLSearchParams();
      if (next.q.trim()) params.set("q", next.q.trim());
      if (next.status !== "all") params.set("status", next.status);
      if (next.page > 1) params.set("page", String(next.page));

      const search = params.toString();
      router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
    },
    [pathname, router]
  );

  const updateFilter = React.useCallback(
    (
      patch: Partial<{ q: string; status: string; page: number }>,
      resetPage = true
    ) => {
      const next = {
        q: patch.q ?? query,
        status: patch.status ?? status,
        page: resetPage ? 1 : (patch.page ?? page),
      };

      setQuery(next.q);
      setStatus(next.status);
      setPage(next.page);

      syncUrl(next);
    },
    [page, query, status, syncUrl]
  );

  const handleResetFilters = () => {
    updateFilter({ q: "", status: "all", page: 1 });
  };

  const result = React.useMemo(
    () =>
      getUserReports(
        {
          q: query,
          status,
          page,
        },
        reports
      ),
    [page, query, reports, status]
  );

  const hasActiveFilters = query.trim() !== "" || status !== "all";
  const startItem = result.totalItems === 0 ? 0 : (result.currentPage - 1) * result.pageSize + 1;
  const endItem = Math.min(result.currentPage * result.pageSize, result.totalItems);

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <header className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Laporan Saya
          </h1>
          <p className="text-sm text-muted-foreground">
            Riwayat seluruh laporan kendala pembangunan yang pernah Anda kirimkan beserta status
            penanganannya.
          </p>
        </div>

        <Link
          href="/user/reports/create"
          className={buttonVariants({
            variant: "default",
            size: "default",
            className: "shrink-0 self-start sm:self-auto group",
          })}
        >
          <FilePlus2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Buat Laporan</span>
          <ArrowUpRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </Link>
      </header>

      {/* 2. Search & Status Filter */}
      <section aria-label="Pencarian dan filter laporan" className="rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => updateFilter({ q: e.target.value })}
              placeholder="Cari judul laporan atau nama proyek..."
              aria-label="Cari laporan saya"
              className="h-10 w-full rounded-xl border border-border bg-background pr-9 pl-10 text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {query && (
              <button
                type="button"
                onClick={() => updateFilter({ q: "" })}
                aria-label="Hapus kata kunci pencarian"
                className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <select
              aria-label="Filter status laporan"
              value={status}
              onChange={(e) => updateFilter({ status: e.target.value })}
              className="h-10 min-w-[180px] rounded-xl border border-border bg-background px-3.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">Semua Status</option>
              {STATUS_FILTER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
                className="h-10 gap-1.5 px-3.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Reset</span>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* 3. Reports List or Empty State */}
      <section aria-label="Daftar laporan saya">
        {result.totalAllReports === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-foreground">
              <FileText className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="max-w-md space-y-1.5">
              <h2 className="font-heading text-lg font-bold text-foreground">
                Anda belum memiliki laporan
              </h2>
              <p className="text-sm text-muted-foreground">
                Kirimkan laporan kendala proyek pembangunan di sekitar Anda agar dapat
                ditindaklanjuti oleh instansi terkait.
              </p>
            </div>
            <Link
              href="/user/reports/create"
              className={buttonVariants({ variant: "default", size: "default" })}
            >
              <FilePlus2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Buat Laporan</span>
            </Link>
          </div>
        ) : result.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-foreground">
              <FolderSearch className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="max-w-md space-y-1.5">
              <h2 className="font-heading text-lg font-bold text-foreground">
                Tidak ada laporan yang sesuai
              </h2>
              <p className="text-sm text-muted-foreground">
                Tidak ditemukan laporan untuk kata kunci atau status yang dipilih.
              </p>
            </div>
            <Button type="button" variant="dark" size="default" onClick={handleResetFilters}>
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Reset Filter</span>
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {result.items.map((report) => {
              const priorityMeta = PRIORITY_LABELS[report.priority];

              return (
                <Link
                  key={report.id}
                  href={`/user/reports/${report.id}`}
                  className="flex flex-col justify-between gap-3 px-4 py-4 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:px-6"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="font-mono font-medium tabular-nums">{report.code}</span>
                      <span>·</span>
                      <span className="tabular-nums">{formatDateId(report.createdAt)}</span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-medium",
                          priorityMeta.className
                        )}
                      >
                        {priorityMeta.label}
                      </span>
                    </div>

                    <h2 className="text-sm font-bold text-foreground sm:text-base">
                      {report.title}
                    </h2>

                    <p className="line-clamp-1 text-xs text-muted-foreground">
                      Proyek: {report.projectName}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                    <ReportStatusBadge status={report.status} />
                    <ArrowUpRight
                      className="h-4 w-4 text-muted-foreground"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Pagination */}
      {result.totalItems > 0 && (
        <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-4 sm:flex-row">
          <p className="text-xs text-muted-foreground tabular-nums">
            Menampilkan <span className="font-semibold text-foreground">{startItem}</span>–
            <span className="font-semibold text-foreground">{endItem}</span> dari{" "}
            <span className="font-semibold text-foreground">{result.totalItems}</span> laporan
          </p>

          {result.totalPages > 1 && (
            <nav aria-label="Navigasi halaman laporan saya" className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={result.currentPage <= 1}
                onClick={() => updateFilter({ page: result.currentPage - 1 }, false)}
                aria-label="Halaman sebelumnya"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Sebelumnya</span>
              </Button>

              {Array.from({ length: result.totalPages }, (_, index) => index + 1).map(
                (pageNumber) => {
                  const isCurrent = pageNumber === result.currentPage;
                  return (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => updateFilter({ page: pageNumber }, false)}
                      aria-current={isCurrent ? "page" : undefined}
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-full text-xs font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isCurrent
                          ? "bg-foreground text-background"
                          : "border border-border bg-card text-foreground hover:bg-muted"
                      )}
                    >
                      {pageNumber}
                    </button>
                  );
                }
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={result.currentPage >= result.totalPages}
                onClick={() => updateFilter({ page: result.currentPage + 1 }, false)}
                aria-label="Halaman berikutnya"
              >
                <span>Berikutnya</span>
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
