"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  FolderSearch,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BALI_REGIONS,
  PROJECT_CATEGORIES,
  PROJECT_STATUS_LABELS,
} from "@/lib/constants/project-status";
import { formatCurrencyCompact } from "@/lib/helpers/format-currency";
import {
  getPublicProjects,
  type ProjectSortOption,
  type PublicProjectsFilter,
} from "@/services/public/project.service";
import { ProjectCard } from "@/components/public/project-card";
import { Button } from "@/components/ui/button";
import type { ProjectStatus, PublicProjectSummary } from "@/types/project.types";

const SORT_OPTIONS: { value: ProjectSortOption; label: string }[] = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
  { value: "progress_desc", label: "Progres Tertinggi" },
  { value: "progress_asc", label: "Progres Terendah" },
];

const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: "ongoing", label: PROJECT_STATUS_LABELS.ongoing },
  { value: "delayed", label: PROJECT_STATUS_LABELS.delayed },
  { value: "completed", label: PROJECT_STATUS_LABELS.completed },
  { value: "planned", label: PROJECT_STATUS_LABELS.planned },
];

interface ProjectsExplorerProps {
  projects: PublicProjectSummary[];
  initialFilter: Required<
    Pick<PublicProjectsFilter, "q" | "region" | "category" | "status" | "sort" | "page">
  >;
}

const SELECT_CLASSES =
  "h-10 w-full appearance-none rounded-xl border border-border bg-card px-3.5 pr-8 text-xs font-medium text-foreground transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ProjectsExplorer({ projects, initialFilter }: ProjectsExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = React.useState(initialFilter.q);
  const [region, setRegion] = React.useState(initialFilter.region);
  const [category, setCategory] = React.useState(initialFilter.category);
  const [status, setStatus] = React.useState(initialFilter.status);
  const [sort, setSort] = React.useState<ProjectSortOption>(initialFilter.sort);
  const [page, setPage] = React.useState(initialFilter.page);

  const syncUrl = React.useCallback(
    (next: {
      q: string;
      region: string;
      category: string;
      status: string;
      sort: ProjectSortOption;
      page: number;
    }) => {
      const params = new URLSearchParams();
      if (next.q.trim()) params.set("q", next.q.trim());
      if (next.region !== "all") params.set("region", next.region);
      if (next.category !== "all") params.set("category", next.category);
      if (next.status !== "all") params.set("status", next.status);
      if (next.sort !== "newest") params.set("sort", next.sort);
      if (next.page > 1) params.set("page", String(next.page));

      const search = params.toString();
      router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
    },
    [pathname, router]
  );

  const updateFilter = React.useCallback(
    (
      patch: Partial<{
        q: string;
        region: string;
        category: string;
        status: string;
        sort: ProjectSortOption;
        page: number;
      }>,
      resetPage = true
    ) => {
      const next = {
        q: patch.q ?? query,
        region: patch.region ?? region,
        category: patch.category ?? category,
        status: patch.status ?? status,
        sort: patch.sort ?? sort,
        page: resetPage ? 1 : (patch.page ?? page),
      };

      setQuery(next.q);
      setRegion(next.region);
      setCategory(next.category);
      setStatus(next.status);
      setSort(next.sort);
      setPage(next.page);

      syncUrl(next);
    },
    [category, page, query, region, sort, status, syncUrl]
  );

  const handleResetFilters = () => {
    updateFilter({
      q: "",
      region: "all",
      category: "all",
      status: "all",
      sort: "newest",
      page: 1,
    });
  };

  const result = React.useMemo(
    () =>
      getPublicProjects(
        {
          q: query,
          region,
          category,
          status,
          sort,
          page,
          pageSize: 6,
        },
        projects
      ),
    [category, page, projects, query, region, sort, status]
  );

  const hasActiveFilters =
    query.trim() !== "" || region !== "all" || category !== "all" || status !== "all";

  const startItem = result.totalItems === 0 ? 0 : (result.currentPage - 1) * result.pageSize + 1;
  const endItem = Math.min(result.currentPage * result.pageSize, result.totalItems);

  return (
    <div className="space-y-8">
      {/* A. Page Header */}
      <section className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Public Projects
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Telusuri dan pantau proyek pembangunan publik di Provinsi Bali lengkap dengan progres
            fisik, pagu anggaran, dan status pelaksanaan.
          </p>
        </div>

        {/* Concise Statistics Summary */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="border-t border-dashed border-border pt-3">
            <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {result.summary.totalProjects}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Total Proyek Terdata</p>
          </div>

          <div className="border-t border-dashed border-border pt-3">
            <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {result.summary.ongoingCount}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Sedang Berjalan</p>
          </div>

          <div className="border-t border-dashed border-border pt-3">
            <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {result.summary.completedCount}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Telah Selesai</p>
          </div>

          <div className="border-t border-dashed border-border pt-3">
            <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {formatCurrencyCompact(result.summary.totalBudgetCeiling)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Total Pagu Anggaran</p>
          </div>
        </div>
      </section>

      {/* B & C & E. Search, Filter System, and Sorting */}
      <section aria-label="Pencarian dan filter proyek" className="rounded-2xl bg-muted p-4 md:p-5">
        <div className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => updateFilter({ q: event.target.value })}
                placeholder="Cari berdasarkan nama proyek, lokasi, atau deskripsi..."
                aria-label="Cari proyek"
                className="h-10 w-full rounded-xl border border-border bg-card pr-9 pl-10 text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => updateFilter({ q: "" })}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="relative min-w-[200px]">
              <label htmlFor="project-sort" className="sr-only">
                Urutkan proyek
              </label>
              <select
                id="project-sort"
                value={sort}
                onChange={(event) => updateFilter({ sort: event.target.value as ProjectSortOption })}
                className={SELECT_CLASSES}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    Urutkan: {option.label}
                  </option>
                ))}
              </select>
              <SlidersHorizontal
                className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="filter-status" className="mb-1.5 block text-xs font-medium text-foreground">
                Status Proyek
              </label>
              <select
                id="filter-status"
                value={status}
                onChange={(event) => updateFilter({ status: event.target.value })}
                className={SELECT_CLASSES}
              >
                <option value="all">Semua Status</option>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-category"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Kategori Proyek
              </label>
              <select
                id="filter-category"
                value={category}
                onChange={(event) => updateFilter({ category: event.target.value })}
                className={SELECT_CLASSES}
              >
                <option value="all">Semua Kategori</option>
                {PROJECT_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-region" className="mb-1.5 block text-xs font-medium text-foreground">
                Wilayah / Lokasi
              </label>
              <select
                id="filter-region"
                value={region}
                onChange={(event) => updateFilter({ region: event.target.value })}
                className={SELECT_CLASSES}
              >
                <option value="all">Semua Wilayah Bali</option>
                {BALI_REGIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
            <p className="text-xs text-muted-foreground tabular-nums">
              Menampilkan <span className="font-semibold text-foreground">{startItem}</span>–
              <span className="font-semibold text-foreground">{endItem}</span> dari{" "}
              <span className="font-semibold text-foreground">{result.totalItems}</span> proyek
            </p>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
                className="h-8 gap-1.5 px-3 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Reset Filter</span>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* D. Project Listing */}
      <section aria-label="Daftar proyek pembangunan">
        {result.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-muted px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card text-foreground shadow-sm">
              <FolderSearch className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="max-w-md space-y-1.5">
              <h2 className="font-heading text-lg font-bold text-foreground">
                Tidak ada proyek yang sesuai
              </h2>
              <p className="text-sm text-muted-foreground">
                Tidak ditemukan proyek untuk kata kunci atau kombinasi filter yang dipilih.
              </p>
            </div>
            <Button type="button" variant="dark" size="default" onClick={handleResetFilters}>
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Reset Semua Filter</span>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {result.items.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                showCategory
                showDescription
              />
            ))}
          </div>
        )}
      </section>

      {/* F. Pagination */}
      {result.totalPages > 1 && (
        <nav
          aria-label="Navigasi halaman daftar proyek"
          className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row"
        >
          <p className="text-xs text-muted-foreground tabular-nums">
            Halaman <span className="font-semibold text-foreground">{result.currentPage}</span> dari{" "}
            <span className="font-semibold text-foreground">{result.totalPages}</span>
          </p>

          <div className="flex items-center gap-1.5">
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

            {Array.from({ length: result.totalPages }, (_, index) => index + 1).map((pageNumber) => {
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
            })}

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
          </div>
        </nav>
      )}
    </div>
  );
}

