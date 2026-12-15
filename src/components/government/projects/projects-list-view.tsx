"use client";

import { Fragment, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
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
  formatCurrencyFull,
  formatPercentage,
} from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import { PROJECT_STATUS_LABELS } from "@/lib/constants/project-status";
import { GovernmentActionMenu } from "@/components/government/government-action-menu";
import { GovernmentPagination } from "@/components/government/government-pagination";
import { GovernmentSelect } from "@/components/government/government-select";
import { useGovernmentDemoStore } from "@/services/government/use-government-demo";
import type { ProjectStatus } from "@/types/project.types";

const PROJECTS_PAGE_SIZE = 8;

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
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);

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

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / PROJECTS_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProjects = useMemo(
    () =>
      filteredProjects.slice(
        (safePage - 1) * PROJECTS_PAGE_SIZE,
        safePage * PROJECTS_PAGE_SIZE
      ),
    [filteredProjects, safePage]
  );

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

        <Link href="/government/projects/create" className={buttonVariants({ variant: "dark" })}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Tambah Proyek</span>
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
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari nama proyek, kode, wilayah Bali, atau kontraktor..."
            className="pl-10"
            aria-label="Cari proyek instansi"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <GovernmentSelect
            value={statusFilter}
            ariaLabel="Filter status proyek"
            onChange={(val) => {
              setStatusFilter(val as "all" | ProjectStatus);
              setCurrentPage(1);
            }}
            options={[
              { value: "all", label: "Semua Status" },
              ...(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((statusKey) => ({
                value: statusKey,
                label: PROJECT_STATUS_LABELS[statusKey],
              })),
            ]}
          />

          <GovernmentSelect
            value={yearFilter}
            ariaLabel="Filter tahun proyek"
            onChange={(val) => {
              setYearFilter(val);
              setCurrentPage(1);
            }}
            options={[
              { value: "all", label: "Semua Tahun" },
              ...availableYears.map((year) => ({
                value: year,
                label: `Tahun ${year}`,
              })),
            ]}
          />

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
                setYearFilter("all");
                setCurrentPage(1);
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
                <tr className="border-b border-border bg-secondary/60 text-left text-xs font-bold text-zinc-700">
                  <th className="px-4 py-3.5 text-left">Proyek &amp; Kode</th>
                  <th className="px-4 py-3.5 text-left">Wilayah</th>
                  <th className="px-4 py-3.5 text-left">Pagu &amp; Serapan</th>
                  <th className="px-4 py-3.5 text-left">Progres vs Target</th>
                  <th className="px-4 py-3.5 text-left">Status &amp; Risiko</th>
                  <th className="px-4 py-3.5 text-left">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {paginatedProjects.map((project) => {
                  const risk = calculateProjectRisk({
                    startDate: project.startDate,
                    endDate: project.endDate,
                    actualProgress: project.progress,
                    budgetCeiling: project.budgetCeiling,
                    realization: project.realization,
                  });

                  const isOverrun = project.realization > project.budgetCeiling;
                  const isExpanded = expandedProjectId === project.id;

                  return (
                    <Fragment key={project.id}>
                      <tr className="transition-colors duration-150 hover:bg-secondary/35">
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
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant={isExpanded ? "dark" : "outline"}
                            size="sm"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedProjectId((prev) =>
                                prev === project.id ? null : project.id
                              )
                            }
                          >
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} />
                            )}
                            <span>Ringkas</span>
                          </Button>
                          <GovernmentActionMenu
                            triggerLabel={`Aksi lainnya untuk ${project.name}`}
                            items={[
                              {
                                id: "detail",
                                label: "Buka Detail Lengkap",
                                icon: Eye,
                                href: `/government/projects/${project.id}`,
                              },
                              {
                                id: "edit",
                                label: "Edit Proyek",
                                icon: Pencil,
                                href: `/government/projects/${project.id}/edit`,
                              },
                              {
                                id: "progress",
                                label: "Perbarui Progres",
                                icon: TrendingUp,
                                href: `/government/projects/${project.id}/progress`,
                              },
                              {
                                id: "budget",
                                label: "Perbarui Anggaran",
                                icon: Wallet,
                                href: `/government/projects/${project.id}/budget`,
                              },
                            ]}
                          />
                        </div>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-surface-dark text-white">
                        <td colSpan={6} className="px-5 py-5">
                          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
                            <div className="space-y-1.5 md:col-span-5">
                              <p className="text-[11px] font-semibold text-zinc-400">
                                Ringkasan Proyek
                              </p>
                              <p className="text-xs leading-relaxed text-zinc-100">
                                {project.description || "Deskripsi proyek belum tersedia."}
                              </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-xs md:col-span-5">
                              <div>
                                <p className="text-[11px] font-semibold text-zinc-400">
                                  Pelaksana Kontrak
                                </p>
                                <p className="mt-0.5 font-semibold text-white">
                                  {project.contractor || "Belum tersedia"}
                                </p>
                              </div>
                              <div>
                                <p className="text-[11px] font-semibold text-zinc-400">
                                  Sumber Dana
                                </p>
                                <p className="mt-0.5 font-semibold text-white">
                                  {project.fundingSource || "Belum tersedia"}
                                </p>
                              </div>
                              <div>
                                <p className="text-[11px] font-semibold text-zinc-400">
                                  Jadwal Pelaksanaan
                                </p>
                                <p className="mt-0.5 font-mono font-semibold text-zinc-100 tabular-nums">
                                  {formatDateId(project.startDate)} — {formatDateId(project.endDate)}
                                </p>
                              </div>
                              <div>
                                <p className="text-[11px] font-semibold text-zinc-400">
                                  Pagu &amp; Realisasi
                                </p>
                                <p className="mt-0.5 font-semibold text-white tabular-nums">
                                  {formatCurrencyFull(project.realization)} /{" "}
                                  {formatCurrencyFull(project.budgetCeiling)}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-start md:col-span-2 md:justify-end">
                              <Link
                                href={`/government/projects/${project.id}`}
                                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold whitespace-nowrap text-surface-dark transition-opacity hover:opacity-90"
                              >
                                <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                                <span>Detail Lengkap</span>
                              </Link>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-4">
            <GovernmentPagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredProjects.length}
              pageSize={PROJECTS_PAGE_SIZE}
              itemLabel="proyek"
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
