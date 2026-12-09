"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  CheckCircle2,
  FolderOpen,
  FolderSearch,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { PROJECT_STATUS_LABELS } from "@/lib/constants/project-status";
import { formatCurrencyCompact } from "@/lib/helpers/format-currency";
import {
  getBudgetBounds,
  getPublicProjects,
  PROJECTS_BATCH_SIZE,
  type ProjectSortOption,
  type PublicProjectsFilter,
} from "@/services/public/project.service";
import { BudgetRangeSlider } from "@/components/public/budget-range-slider";
import { PublicProjectCard } from "@/components/public/projects/public-project-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
];

interface ProjectsExplorerProps {
  projects: PublicProjectSummary[];
  regionOptions: string[];
  categoryOptions: string[];
  initialFilter: Required<
    Pick<
      PublicProjectsFilter,
      "q" | "region" | "category" | "status" | "minBudget" | "maxBudget" | "sort"
    >
  >;
}

const SELECT_CLASSES =
  "h-9 w-full appearance-none rounded-xl border border-border bg-card px-3 pr-8 text-xs font-medium text-foreground transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ProjectsExplorer({
  projects,
  regionOptions,
  categoryOptions,
  initialFilter,
}: ProjectsExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = React.useState(initialFilter.q);
  const [region, setRegion] = React.useState(initialFilter.region);
  const [category, setCategory] = React.useState(initialFilter.category);
  const [status, setStatus] = React.useState(initialFilter.status);
  const [minBudget, setMinBudget] = React.useState<number | null>(initialFilter.minBudget);
  const [maxBudget, setMaxBudget] = React.useState<number | null>(initialFilter.maxBudget);
  const [sort, setSort] = React.useState<ProjectSortOption>(initialFilter.sort);

  const budgetBounds = React.useMemo(() => getBudgetBounds(projects), [projects]);

  const [visibleCount, setVisibleCount] = React.useState(PROJECTS_BATCH_SIZE);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);

  const sentinelRef = React.useRef<HTMLDivElement | null>(null);
  const isLoadingMoreRef = React.useRef(false);
  const loadingTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearLoadingState = React.useCallback(() => {
    if (loadingTimerRef.current) {
      clearTimeout(loadingTimerRef.current);
      loadingTimerRef.current = null;
    }
    isLoadingMoreRef.current = false;
    setIsLoadingMore(false);
  }, []);

  const syncUrl = React.useCallback(
    (next: {
      q: string;
      region: string;
      category: string;
      status: string;
      minBudget: number | null;
      maxBudget: number | null;
      sort: ProjectSortOption;
    }) => {
      const params = new URLSearchParams();
      if (next.q.trim()) params.set("q", next.q.trim());
      if (next.region !== "all") params.set("region", next.region);
      if (next.category !== "all") params.set("category", next.category);
      if (next.status !== "all") params.set("status", next.status);
      if (next.minBudget !== null) params.set("minBudget", String(next.minBudget));
      if (next.maxBudget !== null) params.set("maxBudget", String(next.maxBudget));
      if (next.sort !== "newest") params.set("sort", next.sort);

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
        minBudget: number | null;
        maxBudget: number | null;
        sort: ProjectSortOption;
      }>
    ) => {
      const next = {
        q: patch.q ?? query,
        region: patch.region ?? region,
        category: patch.category ?? category,
        status: patch.status ?? status,
        minBudget: "minBudget" in patch ? (patch.minBudget ?? null) : minBudget,
        maxBudget: "maxBudget" in patch ? (patch.maxBudget ?? null) : maxBudget,
        sort: patch.sort ?? sort,
      };

      clearLoadingState();
      setVisibleCount(PROJECTS_BATCH_SIZE);

      setQuery(next.q);
      setRegion(next.region);
      setCategory(next.category);
      setStatus(next.status);
      setMinBudget(next.minBudget);
      setMaxBudget(next.maxBudget);
      setSort(next.sort);

      syncUrl(next);
    },
    [category, clearLoadingState, maxBudget, minBudget, query, region, sort, status, syncUrl]
  );

  const handleResetFilters = () => {
    updateFilter({
      q: "",
      region: "all",
      category: "all",
      status: "all",
      minBudget: null,
      maxBudget: null,
      sort: "newest",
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
          minBudget,
          maxBudget,
          sort,
        },
        projects
      ),
    [category, maxBudget, minBudget, projects, query, region, sort, status]
  );

  const visibleProjects = React.useMemo(
    () => result.items.slice(0, visibleCount),
    [result.items, visibleCount]
  );

  const hasMore = visibleProjects.length < result.totalItems;

  React.useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (!entry?.isIntersecting || isLoadingMoreRef.current) return;

        isLoadingMoreRef.current = true;
        setIsLoadingMore(true);

        loadingTimerRef.current = setTimeout(() => {
          setVisibleCount((prev) => Math.min(prev + PROJECTS_BATCH_SIZE, result.totalItems));
          isLoadingMoreRef.current = false;
          setIsLoadingMore(false);
          loadingTimerRef.current = null;
        }, 250);
      },
      {
        rootMargin: "160px 0px",
        threshold: 0,
      }
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [hasMore, result.totalItems]);

  React.useEffect(() => {
    return () => {
      clearLoadingState();
    };
  }, [clearLoadingState]);

  const hasActiveFilters =
    query.trim() !== "" ||
    region !== "all" ||
    category !== "all" ||
    status !== "all" ||
    minBudget !== null ||
    maxBudget !== null;

  return (
    <div className="space-y-6">
      {/* A. Page Header */}
      <section className="space-y-5">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Proyek Publik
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

      {/* B & C & E. Sticky Search, Filter System, and Sorting */}
      {projects.length > 0 && (
        <section
          aria-label="Pencarian dan filter proyek"
          className="sticky top-16 z-40 -mx-4 border-b border-border/80 bg-background/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
        >
          <div className="rounded-2xl bg-muted p-3 md:p-3.5">
            <div className="space-y-2.5">
              {/* Row 1: Search, Sort & Counter */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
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
                    placeholder="Cari nama proyek, instansi, lokasi, atau deskripsi..."
                    aria-label="Cari proyek"
                    className="h-9 w-full rounded-xl border border-border bg-card pr-9 pl-10 text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => updateFilter({ q: "" })}
                      aria-label="Hapus kata kunci pencarian"
                      className="absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-48 sm:flex-none">
                    <select
                      id="project-sort"
                      aria-label="Urutkan proyek"
                      value={sort}
                      onChange={(event) =>
                        updateFilter({ sort: event.target.value as ProjectSortOption })
                      }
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

                  <p className="hidden shrink-0 text-xs text-muted-foreground tabular-nums md:block">
                    <span className="font-semibold text-foreground">{visibleProjects.length}</span>/
                    <span className="font-semibold text-foreground">{result.totalItems}</span>
                  </p>

                  {hasActiveFilters && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleResetFilters}
                      className="h-9 shrink-0 gap-1.5 rounded-xl px-3 text-xs"
                    >
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>Atur Ulang</span>
                    </Button>
                  )}
                </div>
              </div>

              {/* Row 2: 4 Compact Filters */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div>
                  <select
                    id="filter-status"
                    aria-label="Filter status proyek"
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
                  <select
                    id="filter-category"
                    aria-label="Filter kategori proyek"
                    value={category}
                    onChange={(event) => updateFilter({ category: event.target.value })}
                    className={SELECT_CLASSES}
                  >
                    <option value="all">Semua Kategori</option>
                    {categoryOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <select
                    id="filter-region"
                    aria-label="Filter wilayah proyek"
                    value={region}
                    onChange={(event) => updateFilter({ region: event.target.value })}
                    className={SELECT_CLASSES}
                  >
                    <option value="all">Semua Wilayah Bali</option>
                    {regionOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <BudgetRangeSlider
                    idPrefix="projects-budget"
                    minBound={budgetBounds.minBound}
                    maxBound={budgetBounds.maxBound}
                    step={budgetBounds.step}
                    minValue={minBudget}
                    maxValue={maxBudget}
                    onChange={({ minBudget: nextMin, maxBudget: nextMax }) =>
                      updateFilter({ minBudget: nextMin, maxBudget: nextMax })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* D. Project Listing / Empty States */}
      <section aria-label="Daftar proyek pembangunan" className="space-y-6 pt-2">
        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-muted px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card text-foreground shadow-sm">
              <FolderOpen className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="max-w-md space-y-1.5">
              <h2 className="font-heading text-lg font-bold text-foreground">
                Belum ada proyek yang tersedia
              </h2>
              <p className="text-sm text-muted-foreground">
                Saat ini belum terdapat data proyek pembangunan publik yang terdaftar di database.
              </p>
            </div>
          </div>
        ) : result.items.length === 0 ? (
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
              <span>Atur Ulang Semua Filter</span>
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {visibleProjects.map((project) => (
                <PublicProjectCard key={project.id} project={project} />
              ))}
            </div>

            {isLoadingMore && (
              <div
                aria-live="polite"
                aria-label="Memuat proyek berikutnya"
                className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
              >
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="rounded-3xl bg-muted p-2.5">
                    <Skeleton className="aspect-[16/10] w-full rounded-2xl bg-card" />
                    <div className="mt-2.5 space-y-3 rounded-2xl bg-card p-4">
                      <Skeleton className="h-3 w-2/3 rounded-lg" />
                      <Skeleton className="h-5 w-full rounded-lg" />
                      <Skeleton className="h-4 w-4/5 rounded-lg" />
                      <Skeleton className="h-8 w-full rounded-xl" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {hasMore && <div ref={sentinelRef} aria-hidden="true" className="h-6 w-full" />}

            {!hasMore && (
              <div className="flex items-center justify-center gap-2 border-t border-border pt-6 text-xs text-muted-foreground">
                <CheckCircle2
                  className="h-4 w-4 text-emerald-700"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="tabular-nums">
                  Seluruh {result.totalItems} proyek yang sesuai telah ditampilkan
                </span>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
