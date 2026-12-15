"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, FolderKanban, Info } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AdminActionMenu } from "@/components/admin/admin-action-menu";
import { AdminFilterBar } from "@/components/admin/admin-filter-bar";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AdminSelect } from "@/components/admin/admin-select";
import { ProjectStatusBadge, RiskLevelBadge } from "@/components/shared/status-badge";
import { formatCurrencyCompact, formatPercentage } from "@/lib/helpers/format-currency";
import type { AdminProjectItem } from "@/services/admin/admin-projects.service";

export function AdminProjectsListView({
  projects,
  agencies,
  regions,
  categories,
}: {
  projects: AdminProjectItem[];
  agencies: Array<{ id: string; name: string }>;
  regions: Array<{ id: string; name: string }>;
  categories: Array<{ id: string; name: string }>;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [agencyFilter, setAgencyFilter] = useState("all");
  const [regionFilter, setRegionFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const ADMIN_PROJECTS_PAGE_SIZE = 8;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (agencyFilter !== "all" && p.agencyId !== agencyFilter) return false;
      if (regionFilter !== "all" && p.regionId !== regionFilter) return false;
      if (categoryFilter !== "all" && p.categoryId !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.agencyName.toLowerCase().includes(q)
      );
    });
  }, [projects, statusFilter, agencyFilter, regionFilter, categoryFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ADMIN_PROJECTS_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * ADMIN_PROJECTS_PAGE_SIZE,
    safePage * ADMIN_PROJECTS_PAGE_SIZE
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Semua Proyek Pembangunan
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          Daftar seluruh proyek lintas instansi di Provinsi Bali dalam mode pengawasan.
        </p>
      </div>

      <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-secondary/60 px-4 py-3 text-xs font-medium text-zinc-700">
        <Info className="h-4 w-4 shrink-0 text-foreground" strokeWidth={1.75} />
        <span>Mode pengawasan — data dikelola oleh instansi pelaksana.</span>
      </div>

      <AdminFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari kode, nama proyek, dinas..."
      >
        <AdminSelect
          ariaLabel="Filter status proyek"
          value={statusFilter}
          onChange={setStatusFilter}
          className="h-9 w-full rounded-xl text-xs sm:w-auto"
          options={[
            { value: "all", label: "Semua Status" },
            { value: "ongoing", label: "Berjalan" },
            { value: "delayed", label: "Terlambat" },
            { value: "completed", label: "Selesai" },
            { value: "planned", label: "Direncanakan" },
          ]}
        />

        <AdminSelect
          ariaLabel="Filter instansi"
          value={agencyFilter}
          onChange={setAgencyFilter}
          className="h-9 w-full rounded-xl text-xs sm:w-auto sm:max-w-[200px]"
          options={[
            { value: "all", label: "Semua Instansi" },
            ...agencies.map((a) => ({ value: a.id, label: a.name })),
          ]}
        />

        <AdminSelect
          ariaLabel="Filter wilayah"
          value={regionFilter}
          onChange={setRegionFilter}
          className="h-9 w-full rounded-xl text-xs sm:w-auto sm:max-w-[180px]"
          options={[
            { value: "all", label: "Semua Wilayah" },
            ...regions.map((r) => ({ value: r.id, label: r.name })),
          ]}
        />

        <AdminSelect
          ariaLabel="Filter kategori"
          value={categoryFilter}
          onChange={setCategoryFilter}
          className="h-9 w-full rounded-xl text-xs sm:w-auto sm:max-w-[180px]"
          options={[
            { value: "all", label: "Semua Kategori" },
            ...categories.map((c) => ({ value: c.id, label: c.name })),
          ]}
        />
      </AdminFilterBar>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <FolderKanban className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-bold text-foreground">Tidak ada proyek ditemukan</p>
          <p className="mt-1 text-xs font-medium text-zinc-600">
            Ubah filter pencarian untuk melihat proyek lainnya.
          </p>
        </div>
      ) : (
        <>
          <Card className="hidden overflow-hidden border-border bg-card md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-secondary/60 text-left text-xs font-bold text-zinc-700">
                  <tr>
                    <th className="px-4 py-3 text-left">Proyek</th>
                    <th className="px-4 py-3 text-left">Instansi & Wilayah</th>
                    <th className="px-4 py-3 text-left">Pagu & Progres</th>
                    <th className="px-4 py-3 text-left">Status & Risiko</th>
                    <th className="px-4 py-3 text-left">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginated.map((p) => (
                    <tr key={p.id} className="transition-colors hover:bg-secondary/40">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-foreground">{p.name}</p>
                        <p className="text-xs font-medium tabular-nums text-zinc-500">
                          {p.code} · {p.categoryName}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-foreground">{p.agencyName}</p>
                        <p className="text-xs font-medium text-zinc-600">{p.regionName}</p>
                      </td>
                      <td className="px-4 py-3.5 tabular-nums">
                        <p className="font-bold text-foreground">
                          {formatCurrencyCompact(p.budgetCeiling)}
                        </p>
                        <p className="text-xs font-medium text-zinc-600">
                          Progres {formatPercentage(p.progress)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <ProjectStatusBadge status={p.status} />
                          <RiskLevelBadge riskLevel={p.riskLevel} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/projects/${p.id}`}
                            className={buttonVariants({ variant: "outline", size: "sm" })}
                          >
                            <span>Detail</span>
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </Link>
                          <AdminActionMenu
                            triggerLabel={`Aksi lainnya untuk ${p.name}`}
                            items={[
                              {
                                id: "public-view",
                                label: "Buka Halaman Publik",
                                icon: ExternalLink,
                                href: `/projects/${p.code}`,
                              },
                            ]}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="space-y-3 md:hidden">
            {paginated.map((p) => (
              <Card key={p.id} className="border-border bg-card">
                <CardContent className="p-4 md:p-4">
                  <p className="text-xs font-medium tabular-nums text-zinc-500">{p.code}</p>
                  <p className="mt-0.5 font-bold text-foreground">{p.name}</p>
                  <p className="mt-0.5 text-xs font-medium text-zinc-600">
                    {p.agencyName} · {p.regionName}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <ProjectStatusBadge status={p.status} />
                    <RiskLevelBadge riskLevel={p.riskLevel} />
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
                    <span className="font-medium tabular-nums text-zinc-600">
                      {formatCurrencyCompact(p.budgetCeiling)} · {formatPercentage(p.progress)}
                    </span>
                    <Link
                      href={`/admin/projects/${p.id}`}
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
            pageSize={ADMIN_PROJECTS_PAGE_SIZE}
            itemLabel="proyek"
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
}
