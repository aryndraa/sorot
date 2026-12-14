"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  FolderOpen,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { formatCurrencyCompact } from "@/lib/helpers/format-currency";
import {
  getDynamicPlannedFilterOptions,
  getPlannedBudgetYear,
  getPlannedProjects,
  type PlannedProjectsFilter,
  type PlannedSortOption,
} from "@/services/public/planned.service";
import { getBudgetBounds, PROJECTS_BATCH_SIZE } from "@/services/public/project.service";
import { BudgetRangeSlider } from "@/components/public/budget-range-slider";
import { CompactFloatingFilterBar } from "@/components/public/compact-floating-filter-bar";
import { PublicFilterDropdown } from "@/components/public/filter-dropdown";
import { ProjectStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { PublicProjectSummary } from "@/types/project.types";

const FALLBACK_PROJECT_IMAGE = "/assets/images/hero-bali-infra.jpg";

const SORT_OPTIONS: { value: PlannedSortOption; label: string }[] = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
  { value: "budget_desc", label: "Pagu Terbesar" },
  { value: "budget_asc", label: "Pagu Terkecil" },
];

interface PlannedProjectsExplorerProps {
  projects: PublicProjectSummary[];
  initialFilter: Required<
    Pick<
      PlannedProjectsFilter,
      "q" | "year" | "region" | "category" | "minBudget" | "maxBudget" | "sort"
    >
  >;
}

export function PlannedProjectsExplorer({
  projects,
  initialFilter,
}: PlannedProjectsExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = React.useState(initialFilter.q);
  const [year, setYear] = React.useState(initialFilter.year);
  const [region, setRegion] = React.useState(initialFilter.region);
  const [category, setCategory] = React.useState(initialFilter.category);
  const [minBudget, setMinBudget] = React.useState<number | null>(initialFilter.minBudget);
  const [maxBudget, setMaxBudget] = React.useState<number | null>(initialFilter.maxBudget);
  const [sort, setSort] = React.useState<PlannedSortOption>(initialFilter.sort);
  const [failedImageIds, setFailedImageIds] = React.useState<Record<string, boolean>>({});
  const [visibleCount, setVisibleCount] = React.useState(PROJECTS_BATCH_SIZE);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);

  const sentinelRef = React.useRef<HTMLDivElement | null>(null);
  const mainFilterRef = React.useRef<HTMLElement | null>(null);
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

  const budgetBounds = React.useMemo(() => getBudgetBounds(projects), [projects]);

  const filterOptions = React.useMemo(
    () => getDynamicPlannedFilterOptions(projects),
    [projects]
  );

  const syncUrl = React.useCallback(
    (next: {
      q: string;
      year: string;
      region: string;
      category: string;
      minBudget: number | null;
      maxBudget: number | null;
      sort: PlannedSortOption;
    }) => {
      const params = new URLSearchParams();
      if (next.q.trim()) params.set("q", next.q.trim());
      if (next.year !== "all") params.set("year", next.year);
      if (next.region !== "all") params.set("region", next.region);
      if (next.category !== "all") params.set("category", next.category);
      if (next.minBudget !== null) params.set("minBudget", String(next.minBudget));
      if (next.maxBudget !== null) params.set("maxBudget", String(next.maxBudget));
      if (next.sort !== "newest") params.set("sort", next.sort);

      const search = params.toString();
      router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
    },
    [pathname, router]
  );

  const updateFilter = (
    patch: Partial<{
      q: string;
      year: string;
      region: string;
      category: string;
      minBudget: number | null;
      maxBudget: number | null;
      sort: PlannedSortOption;
    }>
  ) => {
    const next = {
      q: patch.q ?? query,
      year: patch.year ?? year,
      region: patch.region ?? region,
      category: patch.category ?? category,
      minBudget: "minBudget" in patch ? (patch.minBudget ?? null) : minBudget,
      maxBudget: "maxBudget" in patch ? (patch.maxBudget ?? null) : maxBudget,
      sort: patch.sort ?? sort,
    };
    clearLoadingState();
    setVisibleCount(PROJECTS_BATCH_SIZE);

    setQuery(next.q);
    setYear(next.year);
    setRegion(next.region);
    setCategory(next.category);
    setMinBudget(next.minBudget);
    setMaxBudget(next.maxBudget);
    setSort(next.sort);
    syncUrl(next);
  };

  const handleResetFilters = () => {
    updateFilter({
      q: "",
      year: "all",
      region: "all",
      category: "all",
      minBudget: null,
      maxBudget: null,
      sort: "newest",
    });
  };

  const result = React.useMemo(
    () =>
      getPlannedProjects(
        {
          q: query,
          year,
          region,
          category,
          minBudget,
          maxBudget,
          sort,
        },
        projects
      ),
    [category, maxBudget, minBudget, projects, query, region, sort, year]
  );

  const visiblePlanned = React.useMemo(
    () => result.items.slice(0, visibleCount),
    [result.items, visibleCount]
  );

  const totalFilteredPlanned = result.items.length;
  const hasMore = visiblePlanned.length < totalFilteredPlanned;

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
          setVisibleCount((prev) => Math.min(prev + PROJECTS_BATCH_SIZE, totalFilteredPlanned));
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
      clearLoadingState();
    };
  }, [clearLoadingState, hasMore, totalFilteredPlanned]);

  const hasActiveFilters =
    query.trim() !== "" ||
    year !== "all" ||
    region !== "all" ||
    category !== "all" ||
    minBudget !== null ||
    maxBudget !== null;

  const activeFilterCount = [
    year !== "all",
    region !== "all",
    category !== "all",
    minBudget !== null || maxBudget !== null,
    sort !== "newest",
  ].filter(Boolean).length;

  const budgetYearsLabel =
    result.summary.budgetYears.length > 0
      ? result.summary.budgetYears.join(", ")
      : "Belum tersedia";

  const regionSummaryLabel =
    result.summary.regionDistribution.length > 0
      ? result.summary.regionDistribution
          .slice(0, 2)
          .map((item) => `${item.region.replace("Kabupaten ", "")} (${item.count})`)
          .join(", ")
      : "Belum tersedia";

  return (
    <div className="space-y-6">
      {/* A. Page Header */}
      <section className="space-y-5">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Rencana Proyek
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Daftar proyek pembangunan publik di Provinsi Bali yang masih berada pada tahap
            perencanaan dan belum memasuki pelaksanaan konstruksi.
            {result.summary.budgetYears.length > 0 && (
              <span> Tahun anggaran terdata: {budgetYearsLabel}.</span>
            )}
          </p>
        </div>

        {/* B. Dynamic Planning Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="border-t border-dashed border-border pt-3">
            <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {result.summary.totalPlanned}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Total Proyek Direncanakan</p>
          </div>

          <div className="border-t border-dashed border-border pt-3">
            <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {result.summary.totalBudgetCeiling !== null
                ? formatCurrencyCompact(result.summary.totalBudgetCeiling)
                : "Belum tersedia"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Total Estimasi Pagu Rencana
            </p>
          </div>

          <div className="border-t border-dashed border-border pt-3">
            <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {result.summary.regionDistribution.length > 0
                ? `${result.summary.regionDistribution.length} wilayah`
                : "Belum tersedia"}
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{regionSummaryLabel}</p>
          </div>
        </div>
      </section>

      {/* C. In-Flow Search & Dynamic Filters + Compact Floating Bar */}
      {projects.length > 0 && (
        <>
          <section
            ref={mainFilterRef}
            aria-label="Pencarian dan filter rencana proyek"
            className="rounded-2xl bg-muted p-3 md:p-3.5"
          >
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
                    onChange={(e) => updateFilter({ q: e.target.value })}
                    placeholder="Cari nama proyek, kode, instansi, atau wilayah..."
                    aria-label="Cari rencana proyek"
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
                  <PublicFilterDropdown
                    id="planned-sort"
                    ariaLabel="Urutkan rencana proyek"
                    value={sort}
                    defaultValue="newest"
                    prefixLabel="Urutkan:"
                    icon={<SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />}
                    options={SORT_OPTIONS}
                    onChange={(nextSort) =>
                      updateFilter({ sort: nextSort as PlannedSortOption })
                    }
                    className="flex-1 sm:w-52 sm:flex-none"
                    align="right"
                  />

                  <p className="hidden shrink-0 text-xs text-muted-foreground tabular-nums md:block">
                    <span className="font-semibold text-foreground">{visiblePlanned.length}</span>/
                    <span className="font-semibold text-foreground">{totalFilteredPlanned}</span>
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
                <PublicFilterDropdown
                  id="planned-filter-year"
                  ariaLabel="Filter tahun anggaran"
                  value={year}
                  defaultValue="all"
                  options={[
                    { value: "all", label: "Semua Tahun" },
                    ...filterOptions.years.map((yr) => ({
                      value: String(yr),
                      label: `TA ${yr}`,
                    })),
                  ]}
                  onChange={(nextYear) => updateFilter({ year: nextYear })}
                />

                <PublicFilterDropdown
                  id="planned-filter-region"
                  ariaLabel="Filter wilayah rencana proyek"
                  value={region}
                  defaultValue="all"
                  options={[
                    { value: "all", label: "Semua Wilayah" },
                    ...filterOptions.regions.map((item) => ({ value: item, label: item })),
                  ]}
                  onChange={(nextRegion) => updateFilter({ region: nextRegion })}
                />

                <PublicFilterDropdown
                  id="planned-filter-category"
                  ariaLabel="Filter kategori rencana proyek"
                  value={category}
                  defaultValue="all"
                  options={[
                    { value: "all", label: "Semua Kategori" },
                    ...filterOptions.categories.map((item) => ({ value: item, label: item })),
                  ]}
                  onChange={(nextCategory) => updateFilter({ category: nextCategory })}
                />

                <div>
                  <BudgetRangeSlider
                    idPrefix="planned-budget"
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
          </section>

          <CompactFloatingFilterBar
            targetRef={mainFilterRef}
            query={query}
            onQueryChange={(nextQ) => updateFilter({ q: nextQ })}
            searchPlaceholder="Cari rencana proyek, kode, atau wilayah..."
            searchAriaLabel="Cari rencana proyek"
            activeFilterCount={activeFilterCount}
            hasAnyFilter={hasActiveFilters || sort !== "newest"}
            onResetFilters={handleResetFilters}
            summaryText={
              <>
                Menampilkan <strong className="text-foreground">{visiblePlanned.length}</strong> dari{" "}
                <strong className="text-foreground">{totalFilteredPlanned}</strong> rencana
              </>
            }
            renderPopoverFilters={() => (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <PublicFilterDropdown
                    id="floating-planned-sort"
                    ariaLabel="Urutkan rencana proyek"
                    value={sort}
                    defaultValue="newest"
                    prefixLabel="Urutkan:"
                    icon={<SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />}
                    options={SORT_OPTIONS}
                    onChange={(nextSort) =>
                      updateFilter({ sort: nextSort as PlannedSortOption })
                    }
                  />

                  <PublicFilterDropdown
                    id="floating-planned-year"
                    ariaLabel="Filter tahun anggaran"
                    value={year}
                    defaultValue="all"
                    options={[
                      { value: "all", label: "Semua Tahun" },
                      ...filterOptions.years.map((yr) => ({
                        value: String(yr),
                        label: `TA ${yr}`,
                      })),
                    ]}
                    onChange={(nextYear) => updateFilter({ year: nextYear })}
                  />

                  <PublicFilterDropdown
                    id="floating-planned-region"
                    ariaLabel="Filter wilayah rencana proyek"
                    value={region}
                    defaultValue="all"
                    options={[
                      { value: "all", label: "Semua Wilayah" },
                      ...filterOptions.regions.map((item) => ({ value: item, label: item })),
                    ]}
                    onChange={(nextRegion) => updateFilter({ region: nextRegion })}
                  />

                  <PublicFilterDropdown
                    id="floating-planned-category"
                    ariaLabel="Filter kategori rencana proyek"
                    value={category}
                    defaultValue="all"
                    options={[
                      { value: "all", label: "Semua Kategori" },
                      ...filterOptions.categories.map((item) => ({ value: item, label: item })),
                    ]}
                    onChange={(nextCategory) => updateFilter({ category: nextCategory })}
                  />
                </div>

                <BudgetRangeSlider
                  idPrefix="floating-planned-budget"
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
            )}
          />
        </>
      )}

      {/* D. Planned Project List or Empty States */}
      <section aria-label="Daftar proyek direncanakan" className="space-y-6 pt-2">
        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-muted px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card text-foreground shadow-sm">
              <FolderOpen className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="max-w-md space-y-1.5">
              <h2 className="font-heading text-lg font-bold text-foreground">
                Belum ada proyek dalam tahap perencanaan
              </h2>
              <p className="text-sm text-muted-foreground">
                Saat ini belum terdapat proyek dengan status perencanaan (is_planned = true) pada
                database.
              </p>
            </div>
          </div>
        ) : result.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-muted px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card text-foreground shadow-sm">
              <CalendarClock className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="max-w-md space-y-1.5">
              <h2 className="font-heading text-lg font-bold text-foreground">
                Tidak ada rencana proyek yang sesuai
              </h2>
              <p className="text-sm text-muted-foreground">
                Tidak ditemukan rencana pembangunan untuk kata kunci, tahun anggaran, wilayah, atau
                kategori yang dipilih.
              </p>
            </div>
            <Button type="button" variant="dark" size="default" onClick={handleResetFilters}>
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Reset Semua Filter</span>
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {visiblePlanned.map((project) => {
                const budgetYear = getPlannedBudgetYear(project);
                const isBrokenImage = Boolean(failedImageIds[project.id]);
                const imageSrc =
                  isBrokenImage || !project.imageUrl ? FALLBACK_PROJECT_IMAGE : project.imageUrl;

                return (
                  <Link
                    key={project.id}
                    href={`/projects/${project.code}`}
                    className="group flex h-full flex-col rounded-3xl bg-muted p-2.5 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-card">
                      <Image
                        src={imageSrc}
                        alt={project.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        onError={() =>
                          setFailedImageIds((prev) => ({ ...prev, [project.id]: true }))
                        }
                        className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                      <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
                        <ProjectStatusBadge status="planned" className="shadow-sm backdrop-blur-sm" />
                        <span className="rounded-full border border-border bg-card/95 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-foreground shadow-sm tabular-nums backdrop-blur-sm">
                          {budgetYear ? `TA ${budgetYear}` : "TA Belum tersedia"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 flex flex-1 flex-col justify-between space-y-3 rounded-2xl bg-card p-4">
                      <div className="space-y-2.5">
                        {/* Category & Region above Title */}
                        <div className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                          <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                            {project.category}
                          </span>
                          <span className="inline-flex min-w-0 items-center gap-1 text-[11px]">
                            <MapPin
                              className="h-3 w-3 shrink-0"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <span className="truncate">{project.region}</span>
                          </span>
                        </div>

                        <h2 className="line-clamp-2 font-heading text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                          {project.name}
                        </h2>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3">
                        <div className="min-w-0">
                          <p className="text-[11px] text-muted-foreground">Pagu Rencana</p>
                          <p className="font-mono text-sm font-bold text-foreground tabular-nums">
                            {project.budgetCeiling > 0
                              ? formatCurrencyCompact(project.budgetCeiling)
                              : "Belum tersedia"}
                          </p>
                        </div>

                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:bg-primary group-hover:text-white"
                          aria-hidden="true"
                        >
                          <ArrowUpRight
                            className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            strokeWidth={1.75}
                          />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {isLoadingMore && (
              <div
                aria-live="polite"
                aria-label="Memuat rencana proyek berikutnya"
                className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
              >
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="rounded-3xl bg-muted p-2.5">
                    <Skeleton className="aspect-[16/10] w-full rounded-2xl bg-card" />
                    <div className="mt-2.5 space-y-3 rounded-2xl bg-card p-4">
                      <Skeleton className="h-3 w-2/3 rounded-lg" />
                      <Skeleton className="h-5 w-full rounded-lg" />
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
                  Seluruh {totalFilteredPlanned} rencana proyek yang sesuai telah ditampilkan
                </span>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
