"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Eye,
  FolderKanban,
  Pencil,
  Plus,
  Search,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ProjectStatusBadge,
  RiskLevelBadge,
} from "@/components/shared/status-badge";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import {
  formatCurrencyCompact,
  formatPercentage,
} from "@/lib/helpers/format-currency";
import { PROJECT_STATUS_LABELS } from "@/lib/constants/project-status";
import { useGovernmentDemoStore } from "@/services/government/use-government-demo";
import type { ProjectStatus } from "@/types/project.types";

function ProjectsListSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-10 w-40 rounded-full" />
      </div>
      <Skeleton className="h-14 rounded-2xl" />
      <Skeleton className="h-96 rounded-2xl" />
    </div>
  );
}

export function ProjectsListView() {
  const store = useGovernmentDemoStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ProjectStatus>("all");
  const [yearFilter, setYearFilter] = useState<string>("all");

  const availableYears = useMemo(() => {
    if (!store) return [];
    const years = new Set(
      store.projects.map((project) => project.startDate.slice(0, 4))
    );
    return Array.from(years).sort((a, b) => Number(b) - Number(a));
  }, [store]);

  const filteredProjects = useMemo(() => {
    if (!store) return [];
    const query = searchQuery.trim().toLowerCase();

    return store.projects.filter((project) => {
      if (statusFilter !== "all" && project.status !== statusFilter) {
        return false;
      }
      if (yearFilter !== "all" && !project.startDate.startsWith(yearFilter)) {
        return false;
      }
      if (!query) return true;

      return (
        project.name.toLowerCase().includes(query) ||
        project.code.toLowerCase().includes(query) ||
        project.region.toLowerCase().includes(query) ||
        project.contractor.toLowerCase().includes(query)
      );
    });
  }, [store, searchQuery, statusFilter, yearFilter]);

  if (!store) {
    return <ProjectsListSkeleton />;
  }

  const hasActiveFilters =
    searchQuery.trim().length > 0 || statusFilter !== "all" || yearFilter !== "all";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Manajemen Proyek Instansi
          </h1>
          <p className="mt-1.5 text-sm font-medium text-zinc-600">
            Kelola seluruh paket pembangunan, pembaruan progres fisik, dan realisasi anggaran{" "}
            <span className="text-foreground">{store.agency.shortName}</span>.
          </p>
        </div>

        <Link href="/government/projects/create" className={buttonVariants()}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          Tambah Proyek
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Cari nama proyek, kode, wilayah Bali, atau kontraktor..."
            className="pl-10"
            aria-label="Cari proyek instansi"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as "all" | ProjectStatus)
            }
            aria-label="Filter status proyek"
            className="h-10 rounded-xl border border-input bg-background px-3.5 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <option value="all">Semua Status</option>
            {(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((statusKey) => (
              <option key={statusKey} value={statusKey}>
                {PROJECT_STATUS_LABELS[statusKey]}
              </option>
            ))}
          </select>

          <select
            value={yearFilter}
            onChange={(event) => setYearFilter(event.target.value)}
            aria-label="Filter tahun proyek"
            className="h-10 rounded-xl border border-input bg-background px-3.5 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <option value="all">Semua Tahun</option>
            {availableYears.map((year) => (
              <option key={year} value={year}>
                Tahun {year}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
                setYearFilter("all");
              }}
            >
              Reset Filter
            </Button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs font-medium text-zinc-600">
        <span className="tabular-nums">
          Menampilkan {filteredProjects.length} dari {store.projects.length} proyek
        </span>
      </div>

      {/* Table or Empty State */}
      {filteredProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-zinc-600">
            <FolderKanban className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-base font-bold text-foreground">
            Tidak ada proyek yang sesuai filter
          </h2>
          <p className="mt-1 max-w-md text-sm font-medium text-zinc-600">
            Coba ubah kata kunci pencarian atau reset filter status dan tahun untuk melihat
            seluruh daftar proyek instansi.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                  setYearFilter("all");
                }}
              >
                Reset Filter
              </Button>
            )}
            <Link href="/government/projects/create" className={buttonVariants()}>
              <Plus className="h-4 w-4" strokeWidth={1.75} />
              Tambah Proyek Baru
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-secondary/60 text-xs font-bold text-zinc-700">
                  <th className="px-4 py-3.5">Proyek &amp; Kode</th>
                  <th className="px-4 py-3.5">Wilayah</th>
                  <th className="px-4 py-3.5">Pagu &amp; Serapan</th>
                  <th className="px-4 py-3.5">Progres vs Target</th>
                  <th className="px-4 py-3.5">Status &amp; Risiko</th>
                  <th className="px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {filteredProjects.map((project) => {
                  const risk = calculateProjectRisk({
                    startDate: project.startDate,
                    endDate: project.endDate,
                    actualProgress: project.progress,
                    budgetCeiling: project.budgetCeiling,
                    realization: project.realization,
                  });

                  const isOverrun = project.realization > project.budgetCeiling;

                  return (
                    <tr
                      key={project.id}
                      className="transition-colors duration-150 hover:bg-secondary/35"
                    >
                      <td className="max-w-[300px] px-4 py-4 align-top">
                        <Link
                          href={`/government/projects/${project.id}`}
                          className="font-bold text-foreground transition-colors duration-150 hover:text-primary"
                        >
                          {project.name}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-600">
                          <span className="font-mono tabular-nums">{project.code}</span>
                          <span>·</span>
                          <span>{project.category}</span>
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <p className="font-medium text-foreground">{project.region}</p>
                        <p className="mt-0.5 text-xs font-medium text-zinc-600">
                          {project.contractor}
                        </p>
                      </td>

                      <td className="px-4 py-4 align-top tabular-nums">
                        <p className="font-bold text-foreground">
                          {formatCurrencyCompact(project.budgetCeiling)}
                        </p>
                        <p
                          className={
                            isOverrun
                              ? "mt-0.5 text-xs font-bold text-primary"
                              : "mt-0.5 text-xs font-medium text-zinc-600"
                          }
                        >
                          Serapan {formatPercentage(risk.budgetAbsorptionRate, 1)}
                        </p>
                      </td>

                      <td className="px-4 py-4 align-top tabular-nums">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-foreground">
                            {project.progress}%
                          </span>
                          <span className="text-xs font-medium text-zinc-600">
                            / Target {Math.round(risk.targetProgress)}%
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-32 overflow-hidden rounded-full bg-secondary">
                          <div
                            className={
                              risk.progressGap <= -15
                                ? "h-full rounded-full bg-primary"
                                : project.progress >= 100
                                  ? "h-full rounded-full bg-emerald-600"
                                  : "h-full rounded-full bg-foreground"
                            }
                            style={{ width: `${Math.min(project.progress, 100)}%` }}
                          />
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <div className="flex flex-col items-start gap-1.5">
                          <ProjectStatusBadge status={project.status} />
                          <RiskLevelBadge riskLevel={risk.riskLevel} />
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <Link
                            href={`/government/projects/${project.id}`}
                            className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary"
                            title="Detail Proyek"
                          >
                            <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <span>Detail</span>
                          </Link>
                          <Link
                            href={`/government/projects/${project.id}/edit`}
                            className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary"
                            title="Edit Proyek"
                          >
                            <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <span>Edit</span>
                          </Link>
                          <Link
                            href={`/government/projects/${project.id}/progress`}
                            className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary"
                            title="Perbarui Progres"
                          >
                            <TrendingUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <span>Progres</span>
                          </Link>
                          <Link
                            href={`/government/projects/${project.id}/budget`}
                            className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary"
                            title="Perbarui Anggaran"
                          >
                            <Wallet className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <span>Anggaran</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
