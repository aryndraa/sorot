"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Clock,
  FolderKanban,
  Search,
  ShieldAlert,
  Users,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AgencyStatusBadge } from "@/components/shared/status-badge";
import { formatCurrencyCompact, formatPercentage } from "@/lib/helpers/format-currency";
import { cn } from "@/lib/utils";
import type { AgencyStatus } from "@/lib/constants/agency-status";
import type { AdminAgencySummary } from "@/services/admin/admin-agencies.service";

const MONITORING_TABS: Array<{ value: "all" | Exclude<AgencyStatus, "pending">; label: string }> = [
  { value: "all", label: "Semua" },
  { value: "verified", label: "Terverifikasi" },
  { value: "suspended", label: "Ditangguhkan" },
  { value: "rejected", label: "Ditolak" },
];

export function AgenciesListView({
  agencies,
  initialStatus = "all",
}: {
  agencies: AdminAgencySummary[];
  initialStatus?: string;
}) {
  const pendingCount = useMemo(
    () => agencies.filter((a) => a.status === "pending").length,
    [agencies]
  );
  const monitoredAgencies = useMemo(
    () => agencies.filter((a) => a.status !== "pending"),
    [agencies]
  );

  const validInitial = MONITORING_TABS.some((t) => t.value === initialStatus)
    ? (initialStatus as "all" | Exclude<AgencyStatus, "pending">)
    : "all";

  const [statusFilter, setStatusFilter] =
    useState<"all" | Exclude<AgencyStatus, "pending">>(validInitial);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const AGENCIES_PAGE_SIZE = 8;

  const counts = useMemo(
    () => ({
      all: monitoredAgencies.length,
      verified: monitoredAgencies.filter((a) => a.status === "verified").length,
      suspended: monitoredAgencies.filter((a) => a.status === "suspended").length,
      rejected: monitoredAgencies.filter((a) => a.status === "rejected").length,
    }),
    [monitoredAgencies]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return monitoredAgencies.filter((agency) => {
      if (statusFilter !== "all" && agency.status !== statusFilter) return false;
      if (!q) return true;
      return (
        agency.name.toLowerCase().includes(q) ||
        agency.shortName.toLowerCase().includes(q) ||
        agency.email.toLowerCase().includes(q) ||
        agency.officerName.toLowerCase().includes(q)
      );
    });
  }, [monitoredAgencies, statusFilter, search]);

  const totalHighRisk = monitoredAgencies.reduce((acc, a) => acc + a.highRiskProjectCount, 0);
  const totalPages = Math.max(1, Math.ceil(filtered.length / AGENCIES_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * AGENCIES_PAGE_SIZE,
    safePage * AGENCIES_PAGE_SIZE
  );
  const totalBudget = monitoredAgencies.reduce((acc, a) => acc + a.totalBudgetCeiling, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Pemantauan Instansi Pemerintah
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          Pantau kinerja serapan anggaran, proyek berisiko, dan penanganan laporan seluruh OPD terdaftar.
        </p>
      </div>

      {pendingCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs font-medium text-amber-950">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0 text-amber-700" strokeWidth={1.75} />
            <span>
              Terdapat <strong className="tabular-nums">{pendingCount}</strong> pengajuan instansi baru menunggu verifikasi dokumen SK.
            </span>
          </div>
          <Link
            href="/admin/agencies/verification"
            className="inline-flex items-center gap-1 font-bold text-amber-950 underline underline-offset-4 hover:text-primary"
          >
            Buka Verifikasi Instansi
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>
      )}

      {/* KPI Summary */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="border-border bg-card">
          <CardContent className="p-4 md:p-4">
            <p className="text-xs font-medium text-zinc-600">OPD Terverifikasi</p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-foreground">{counts.verified}</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="p-4 md:p-4">
            <p className="text-xs font-medium text-zinc-600">Ditangguhkan / Ditolak</p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-foreground">
              {counts.suspended} / {counts.rejected}
            </p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="p-4 md:p-4">
            <p className="text-xs font-medium text-zinc-600">Proyek Risiko Tinggi</p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-primary">{totalHighRisk}</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardContent className="p-4 md:p-4">
            <p className="text-xs font-medium text-zinc-600">Total Pagu OPD</p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-foreground">
              {formatCurrencyCompact(totalBudget)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Unified Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {MONITORING_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors duration-150",
                  active
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-zinc-700 hover:bg-secondary"
                )}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums opacity-80">({counts[tab.value]})</span>
              </button>
            );
          })}
        </div>

        <div className="relative min-w-0 flex-1 lg:ml-auto lg:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500"
            strokeWidth={1.75}
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama dinas, email, pejabat..."
            className="h-9 rounded-xl border-input bg-background pl-9 text-xs font-medium focus-visible:ring-1 focus-visible:ring-ring/40 focus-visible:ring-offset-0"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <Building2 className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-bold text-foreground">Tidak ada instansi ditemukan</p>
          <p className="mt-1 text-xs font-medium text-zinc-600">
            Coba ubah filter status atau kata kunci pencarian Anda.
          </p>
        </div>
      ) : (
        <>
          <Card className="hidden overflow-hidden border-border bg-card md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-border bg-secondary/60 text-left text-xs font-bold text-zinc-700">
                  <tr>
                    <th className="sticky left-0 z-20 min-w-[220px] max-w-[280px] border-r border-border bg-secondary px-5 py-3.5 text-left">
                      Instansi & Wilayah
                    </th>
                    <th className="px-5 py-3.5 text-left">Proyek & Risiko</th>
                    <th className="px-5 py-3.5 text-left">Pagu & Serapan</th>
                    <th className="px-5 py-3.5 text-left">Laporan</th>
                    <th className="px-5 py-3.5 text-left">Status</th>
                    <th className="px-5 py-3.5 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginated.map((agency) => (
                    <tr key={agency.id} className="group align-middle transition-colors hover:bg-secondary/40">
                      <td className="sticky left-0 z-10 min-w-[220px] max-w-[280px] border-r border-border bg-card px-5 py-3.5 shadow-[4px_0_10px_-6px_rgba(0,0,0,0.08)] transition-colors group-hover:bg-zinc-50">
                        <p className="font-bold text-foreground">{agency.name}</p>
                        <p className="mt-0.5 text-xs font-medium capitalize text-zinc-600">
                          {agency.agencyLevel}
                          {agency.regionName ? ` · ${agency.regionName}` : ""} · {agency.staffCount} petugas
                        </p>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap tabular-nums">
                        <div className="flex items-center gap-2.5 text-xs font-medium text-zinc-700">
                          <span className="inline-flex items-center gap-1 font-bold text-foreground">
                            <FolderKanban className="h-3.5 w-3.5 text-zinc-500" strokeWidth={1.75} />
                            {agency.projectCount}
                          </span>
                          {agency.highRiskProjectCount > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-bold text-primary">
                              <ShieldAlert className="h-3 w-3" strokeWidth={1.75} />
                              {agency.highRiskProjectCount} risiko
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap tabular-nums">
                        <p className="font-bold text-foreground">
                          {formatCurrencyCompact(agency.totalBudgetCeiling)}
                        </p>
                        <p className="text-xs font-medium text-zinc-600">
                          Serapan {formatPercentage(agency.absorptionRate)}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-xs font-medium tabular-nums text-zinc-700">
                        <strong className="text-foreground">{agency.resolvedReports}</strong> /{" "}
                        {agency.totalReports} selesai
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <AgencyStatusBadge status={agency.status} />
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <Link
                          href={`/admin/agencies/${agency.id}`}
                          className={buttonVariants({ variant: "dark", size: "sm" })}
                        >
                          <span>Detail</span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="space-y-3 md:hidden">
            {paginated.map((agency) => (
              <Card key={agency.id} className="border-border bg-card">
                <CardContent className="p-4 md:p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-foreground">{agency.name}</p>
                      <p className="mt-0.5 text-xs font-medium capitalize text-zinc-600">
                        {agency.agencyLevel} · {agency.projectCount} proyek ·{" "}
                        {formatCurrencyCompact(agency.totalBudgetCeiling)}
                      </p>
                    </div>
                    <AgencyStatusBadge status={agency.status} />
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
                    <span className="inline-flex items-center gap-2 font-medium tabular-nums text-zinc-600">
                      <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {agency.staffCount} petugas · {agency.resolvedReports}/{agency.totalReports} laporan
                    </span>
                    <Link
                      href={`/admin/agencies/${agency.id}`}
                      className="inline-flex items-center gap-1 font-bold text-foreground hover:text-primary"
                    >
                      Detail
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <AdminPagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={AGENCIES_PAGE_SIZE}
            itemLabel="instansi"
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
}
