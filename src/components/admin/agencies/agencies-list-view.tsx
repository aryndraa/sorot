"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, Search, Users, FolderKanban } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AgencyStatusBadge } from "@/components/shared/status-badge";
import { formatDateId } from "@/lib/helpers/format-date";
import { cn } from "@/lib/utils";
import type { AgencyStatus } from "@/lib/constants/agency-status";
import type { AdminAgencySummary } from "@/services/admin/admin-agencies.service";

const STATUS_TABS: Array<{ value: "all" | AgencyStatus; label: string }> = [
  { value: "all", label: "Semua" },
  { value: "pending", label: "Menunggu Verifikasi" },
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
  const validInitial = STATUS_TABS.some((t) => t.value === initialStatus)
    ? (initialStatus as "all" | AgencyStatus)
    : "all";

  const [statusFilter, setStatusFilter] = useState<"all" | AgencyStatus>(validInitial);
  const [search, setSearch] = useState("");

  const counts = useMemo(() => {
    return {
      all: agencies.length,
      pending: agencies.filter((a) => a.status === "pending").length,
      verified: agencies.filter((a) => a.status === "verified").length,
      suspended: agencies.filter((a) => a.status === "suspended").length,
      rejected: agencies.filter((a) => a.status === "rejected").length,
    };
  }, [agencies]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return agencies.filter((agency) => {
      if (statusFilter !== "all" && agency.status !== statusFilter) return false;
      if (!q) return true;
      return (
        agency.name.toLowerCase().includes(q) ||
        agency.shortName.toLowerCase().includes(q) ||
        agency.email.toLowerCase().includes(q) ||
        agency.officerName.toLowerCase().includes(q)
      );
    });
  }, [agencies, statusFilter, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Verifikasi Instansi Pemerintah
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          Tinjau dokumen SK, verifikasi pengajuan instansi baru, dan kelola status operasional dinas di Bali.
        </p>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-150",
                  active
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-card text-zinc-700 hover:bg-secondary"
                )}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums opacity-80">({counts[tab.value]})</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500"
            strokeWidth={1.75}
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama dinas, email, pejabat..."
            className="pl-9"
          />
        </div>
      </div>

      {/* Empty State */}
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
          {/* Desktop Table */}
          <Card className="hidden overflow-hidden border-border bg-card md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-secondary/60 text-xs font-bold text-zinc-700">
                  <tr>
                    <th className="px-4 py-3">Instansi</th>
                    <th className="px-4 py-3">Pejabat Penanggung Jawab</th>
                    <th className="px-4 py-3">Petugas & Proyek</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Terdaftar</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((agency) => (
                    <tr key={agency.id} className="transition-colors hover:bg-secondary/40">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-foreground">{agency.name}</p>
                        <p className="text-xs font-medium text-zinc-600">{agency.email}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-foreground">{agency.officerName || "—"}</p>
                        <p className="text-xs font-medium text-zinc-600">{agency.officerTitle || "—"}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3 text-xs font-medium text-zinc-700 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-zinc-500" strokeWidth={1.75} />
                            {agency.staffCount}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <FolderKanban className="h-3.5 w-3.5 text-zinc-500" strokeWidth={1.75} />
                            {agency.projectCount}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <AgencyStatusBadge status={agency.status} />
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium tabular-nums text-zinc-600">
                        {formatDateId(agency.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/admin/agencies/${agency.id}`}
                          className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-secondary"
                        >
                          Detail
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {filtered.map((agency) => (
              <Card key={agency.id} className="border-border bg-card">
                <CardContent className="p-4 md:p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-foreground">{agency.name}</p>
                      <p className="mt-0.5 truncate text-xs font-medium text-zinc-600">
                        {agency.email}
                      </p>
                    </div>
                    <AgencyStatusBadge status={agency.status} />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-medium text-zinc-600 tabular-nums">
                    <span>{agency.staffCount} petugas</span>
                    <span>·</span>
                    <span>{agency.projectCount} proyek</span>
                    <span>·</span>
                    <span>{formatDateId(agency.createdAt)}</span>
                  </div>

                  <div className="mt-3 pt-3 border-t border-border flex justify-end">
                    <Link
                      href={`/admin/agencies/${agency.id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-foreground hover:text-primary"
                    >
                      Tinjau Detail
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
