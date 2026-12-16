"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Inbox,
  Search,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ReportStatusBadge } from "@/components/shared/status-badge";
import { formatDateId } from "@/lib/helpers/format-date";
import {
  REPORT_STATUS_LABELS,
  type ReportPriority,
  type ReportStatus,
} from "@/lib/constants/report-status";
import {
  PRIORITY_LABELS,
  PRIORITY_ORDER,
} from "@/services/government/government-demo.service";
import { GovernmentPagination } from "@/components/government/government-pagination";
import { GovernmentSelect } from "@/components/government/government-select";
import { useGovernmentDemoStore } from "@/services/government/use-government-demo";

const REPORTS_PAGE_SIZE = 8;

const PRIORITY_STYLES: Record<ReportPriority, string> = {
  critical: "border-red-200 bg-red-50 text-red-700",
  high: "border-amber-200 bg-amber-50 text-amber-800",
  medium: "border-zinc-200 bg-zinc-100 text-zinc-700",
  low: "border-zinc-200 bg-white text-zinc-600",
};

function ReportsQueueSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-24 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-14 rounded-2xl" />
      <Skeleton className="h-80 rounded-2xl" />
    </div>
  );
}

export function ReportsQueueView() {
  const store = useGovernmentDemoStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ReportStatus>("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "priority">("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const categories = useMemo(() => {
    if (!store) return [];
    return Array.from(new Set(store.reports.map((report) => report.category)));
  }, [store]);

  const filteredReports = useMemo(() => {
    if (!store) return [];
    const query = searchQuery.trim().toLowerCase();

    return [...store.reports]
      .filter((report) => {
        if (categoryFilter !== "all" && report.category !== categoryFilter) {
          return false;
        }
        if (statusFilter !== "all" && report.status !== statusFilter) {
          return false;
        }
        if (!query) return true;

        return (
          report.title.toLowerCase().includes(query) ||
          report.projectName.toLowerCase().includes(query) ||
          report.projectCode.toLowerCase().includes(query) ||
          report.location.toLowerCase().includes(query) ||
          report.reporterName.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (sortBy === "priority") {
          const diff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
          if (diff !== 0) return diff;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortBy === "oldest") {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [store, searchQuery, categoryFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / REPORTS_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedReports = useMemo(
    () =>
      filteredReports.slice(
        (safePage - 1) * REPORTS_PAGE_SIZE,
        safePage * REPORTS_PAGE_SIZE
      ),
    [filteredReports, safePage]
  );

  if (!store) {
    return <ReportsQueueSkeleton />;
  }

  const totalCount = store.reports.length;
  const reviewCount = store.reports.filter(
    (r) => r.status === "received" || r.status === "verified"
  ).length;
  const inProgressCount = store.reports.filter((r) => r.status === "in_progress").length;
  const resolvedCount = store.reports.filter((r) => r.status === "resolved").length;

  const hasActiveFilters =
    searchQuery.trim().length > 0 || categoryFilter !== "all" || statusFilter !== "all";

  const stats = [
    { label: "Total Laporan", value: totalCount, icon: Inbox, tone: "text-foreground" },
    { label: "Perlu Ditinjau", value: reviewCount, icon: Clock, tone: "text-primary" },
    { label: "Ditindaklanjuti", value: inProgressCount, icon: Wrench, tone: "text-foreground" },
    { label: "Selesai", value: resolvedCount, icon: CheckCircle2, tone: "text-foreground" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Antrean Laporan Masyarakat
        </h1>
        <p className="mt-1.5 text-sm font-medium text-zinc-600">
          Verifikasi laporan warga, perbarui status penanganan lapangan, dan berikan tanggapan
          resmi dari {store.agency.shortName}.
        </p>
      </div>

      {/* 4 Summary Stats */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-4"
            >
              <div>
                <p className="text-xs font-medium text-zinc-600">{item.label}</p>
                <p className={cn("mt-1 text-2xl font-bold tabular-nums", item.tone)}>
                  {item.value}
                </p>
              </div>
              <Icon className={cn("h-5 w-5", item.tone)} strokeWidth={1.75} aria-hidden="true" />
            </div>
          );
        })}
      </div>

      {/* Filter & Sort Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari judul laporan, proyek terkait, lokasi, atau pelapor..."
            className="pl-10"
            aria-label="Cari laporan masyarakat"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <GovernmentSelect
            value={categoryFilter}
            className="w-full sm:w-auto sm:max-w-[200px]"
            onChange={(value) => {
              setCategoryFilter(value);
              setCurrentPage(1);
            }}
            ariaLabel="Filter kategori laporan"
            options={[
              { value: "all", label: "Semua Kategori" },
              ...categories.map((category) => ({
                value: category,
                label: category,
              })),
            ]}
          />

          <GovernmentSelect
            value={statusFilter}
            className="w-full sm:w-auto sm:max-w-[200px]"
            onChange={(value) => {
              setStatusFilter(value as "all" | ReportStatus);
              setCurrentPage(1);
            }}
            ariaLabel="Filter status laporan"
            options={[
              { value: "all", label: "Semua Status" },
              ...(Object.keys(REPORT_STATUS_LABELS) as ReportStatus[]).map((statusKey) => ({
                value: statusKey,
                label:
                  statusKey === "received"
                    ? "Belum Diverifikasi"
                    : REPORT_STATUS_LABELS[statusKey],
              })),
            ]}
          />

          <GovernmentSelect
            value={sortBy}
            className="w-full sm:w-auto sm:max-w-[190px]"
            onChange={(value) => {
              setSortBy(value as "newest" | "oldest" | "priority");
              setCurrentPage(1);
            }}
            ariaLabel="Urutkan laporan"
            options={[
              { value: "newest", label: "Terbaru Masuk" },
              { value: "oldest", label: "Terlama Masuk" },
              { value: "priority", label: "Urutan Prioritas" },
            ]}
          />

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setCategoryFilter("all");
                setStatusFilter("all");
                setCurrentPage(1);
              }}
            >
              Reset Filter
            </Button>
          )}
        </div>
      </div>

      {/* Reports Queue Table */}
      {filteredReports.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-zinc-600">
            <ShieldAlert className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-base font-bold text-foreground">
            Tidak ada laporan sesuai filter
          </h2>
          <p className="mt-1 max-w-md text-sm font-medium text-zinc-600">
            Ubah kata kunci pencarian atau reset filter untuk melihat seluruh laporan warga.
          </p>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              onClick={() => {
                setSearchQuery("");
                setCategoryFilter("all");
                setStatusFilter("all");
                setCurrentPage(1);
              }}
            >
              Reset Filter
            </Button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-secondary/60 text-xs font-bold text-zinc-700">
                  <th className="sticky left-0 z-20 min-w-[190px] max-w-[220px] border-r border-border bg-secondary px-4 py-3.5 sm:min-w-[240px] sm:max-w-[290px]">
                    Laporan &amp; Kategori
                  </th>
                  <th className="px-4 py-3.5">Proyek Terkait</th>
                  <th className="px-4 py-3.5">Pelapor &amp; Lokasi</th>
                  <th className="px-4 py-3.5">Prioritas</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {paginatedReports.map((report) => (
                  <tr
                    key={report.id}
                    className="group transition-colors duration-150 hover:bg-secondary/35"
                  >
                    <td className="sticky left-0 z-10 min-w-[190px] max-w-[220px] border-r border-border bg-card px-4 py-4 align-top shadow-[4px_0_10px_-6px_rgba(0,0,0,0.08)] transition-colors duration-150 group-hover:bg-zinc-50 sm:min-w-[240px] sm:max-w-[290px]">
                      <Link
                        href={`/government/reports/${report.id}`}
                        className="font-bold text-foreground transition-colors duration-150 hover:text-primary"
                      >
                        {report.title}
                      </Link>
                      <p className="mt-1 text-xs font-medium text-zinc-600">
                        {report.category} · {formatDateId(report.createdAt)}
                      </p>
                    </td>

                    <td className="max-w-[240px] px-4 py-4 align-top">
                      <Link
                        href={`/government/projects/${report.projectId}`}
                        className="text-xs font-bold text-foreground hover:text-primary"
                      >
                        {report.projectName}
                      </Link>
                      <p className="mt-0.5 font-mono text-[11px] font-medium text-zinc-600 tabular-nums">
                        {report.projectCode}
                      </p>
                    </td>

                    <td className="px-4 py-4 align-top">
                      <p className="text-xs font-bold text-foreground">{report.reporterName}</p>
                      <p className="mt-0.5 text-xs font-medium text-zinc-600">
                        {report.location}
                      </p>
                    </td>

                    <td className="px-4 py-4 align-top">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
                          PRIORITY_STYLES[report.priority]
                        )}
                      >
                        {PRIORITY_LABELS[report.priority]}
                      </span>
                    </td>

                    <td className="px-4 py-4 align-top">
                      {report.status === "received" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-amber-800">
                          <Clock className="h-3 w-3 shrink-0" strokeWidth={2} />
                          Belum Diverifikasi
                        </span>
                      ) : (
                        <ReportStatusBadge status={report.status} />
                      )}
                    </td>

                    <td className="px-4 py-4 align-top text-center">
                      <Link
                        href={`/government/reports/${report.id}`}
                        className={buttonVariants({ variant: "dark", size: "sm" })}
                      >
                        <span>Tindak Lanjut</span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-4">
            <GovernmentPagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredReports.length}
              pageSize={REPORTS_PAGE_SIZE}
              itemLabel="laporan"
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
