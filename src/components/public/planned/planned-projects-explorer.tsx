"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CalendarClock,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { BALI_REGIONS, PROJECT_CATEGORIES } from "@/lib/constants/project-status";
import { formatCurrencyCompact } from "@/lib/helpers/format-currency";
import {
  getPlannedBudgetYear,
  getPlannedProjects,
  type PlannedProjectsFilter,
  type PlannedSortOption,
} from "@/services/public/planned.service";
import { ProjectStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import type { PublicProjectSummary } from "@/types/project.types";

const SORT_OPTIONS: { value: PlannedSortOption; label: string }[] = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
  { value: "budget_desc", label: "Estimasi Terbesar" },
  { value: "budget_asc", label: "Estimasi Terkecil" },
];

interface PlannedProjectsExplorerProps {
  projects: PublicProjectSummary[];
  initialFilter: Required<Pick<PlannedProjectsFilter, "q" | "region" | "category" | "sort">>;
}

const SELECT_CLASSES =
  "h-9 w-full appearance-none rounded-xl border border-border bg-card px-3 pr-8 text-xs font-medium text-foreground transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function PlannedProjectsExplorer({
  projects,
  initialFilter,
}: PlannedProjectsExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = React.useState(initialFilter.q);
  const [region, setRegion] = React.useState(initialFilter.region);
  const [category, setCategory] = React.useState(initialFilter.category);
  const [sort, setSort] = React.useState<PlannedSortOption>(initialFilter.sort);

  const syncUrl = React.useCallback(
    (next: { q: string; region: string; category: string; sort: PlannedSortOption }) => {
      const params = new URLSearchParams();
      if (next.q.trim()) params.set("q", next.q.trim());
      if (next.region !== "all") params.set("region", next.region);
      if (next.category !== "all") params.set("category", next.category);
      if (next.sort !== "newest") params.set("sort", next.sort);

      const search = params.toString();
      router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
    },
    [pathname, router]
  );

  const updateFilter = (
    patch: Partial<{ q: string; region: string; category: string; sort: PlannedSortOption }>
  ) => {
    const next = {
      q: patch.q ?? query,
      region: patch.region ?? region,
      category: patch.category ?? category,
      sort: patch.sort ?? sort,
    };
    setQuery(next.q);
    setRegion(next.region);
    setCategory(next.category);
    setSort(next.sort);
    syncUrl(next);
  };

  const handleResetFilters = () => {
    updateFilter({ q: "", region: "all", category: "all", sort: "newest" });
  };

  const result = React.useMemo(
    () =>
      getPlannedProjects(
        {
          q: query,
          region,
          category,
          sort,
        },
        projects
      ),
    [category, projects, query, region, sort]
  );

  const hasActiveFilters = query.trim() !== "" || region !== "all" || category !== "all";

  return (
    <div className="space-y-6">
      {/* A. Page Header */}
      <section className="space-y-5">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Planned Projects
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Daftar rencana proyek pembangunan publik di Provinsi Bali untuk tahun anggaran
            mendatang. Proyek pada halaman ini masih berada pada tahap perencanaan dan belum
            memasuki pelaksanaan konstruksi.
          </p>
        </div>

        {/* B. Planned Project Statistics */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="border-t border-dashed border-border pt-3">
            <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {result.summary.totalPlanned}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Total Proyek Direncanakan</p>
          </div>

          <div className="border-t border-dashed border-border pt-3">
            <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {formatCurrencyCompact(result.summary.totalEstimatedBudget)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Estimasi Total Anggaran</p>
          </div>

          {result.summary.byYear.slice(0, 2).map((item) => (
            <div key={item.year} className="border-t border-dashed border-border pt-3">
              <p className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
                {item.count}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Tahun Anggaran {item.year}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* C. Sticky Search, Filter & Sort Bar */}
      <section
        aria-label="Pencarian dan filter rencana proyek"
        className="sticky top-16 z-40 -mx-4 border-b border-border/80 bg-background/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
      >
        <div className="rounded-2xl bg-muted p-3 md:p-3.5">
          <div className="space-y-2.5">
            {/* Search & Sort Row */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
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
                  placeholder="Cari nama proyek, lokasi, instansi, atau deskripsi..."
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

              <div className="relative sm:w-52">
                <select
                  id="planned-sort"
                  aria-label="Urutkan rencana proyek"
                  value={sort}
                  onChange={(e) => updateFilter({ sort: e.target.value as PlannedSortOption })}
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

            {/* Region & Category Filter Row */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5 sm:grid sm:flex-1 sm:grid-cols-2 sm:overflow-visible sm:pb-0">
                <div className="min-w-[175px] shrink-0 sm:min-w-0">
                  <select
                    id="planned-filter-region"
                    aria-label="Filter wilayah rencana proyek"
                    value={region}
                    onChange={(e) => updateFilter({ region: e.target.value })}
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

                <div className="min-w-[165px] shrink-0 sm:min-w-0">
                  <select
                    id="planned-filter-category"
                    aria-label="Filter kategori rencana proyek"
                    value={category}
                    onChange={(e) => updateFilter({ category: e.target.value })}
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
              </div>

              <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                <p className="text-xs text-muted-foreground tabular-nums">
                  <span className="font-semibold text-foreground">{result.items.length}</span> dari{" "}
                  <span className="font-semibold text-foreground">{result.totalAllPlanned}</span>{" "}
                  rencana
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
                    <span>Reset</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* D. Planned Project List */}
      <section aria-label="Daftar proyek direncanakan" className="pt-2">
        {result.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-muted px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card text-foreground shadow-sm">
              <CalendarClock className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="max-w-md space-y-1.5">
              <h2 className="font-heading text-lg font-bold text-foreground">
                Tidak ada rencana proyek yang sesuai
              </h2>
              <p className="text-sm text-muted-foreground">
                Tidak ditemukan rencana pembangunan untuk kata kunci, wilayah, atau kategori yang
                dipilih.
              </p>
            </div>
            <Button type="button" variant="dark" size="default" onClick={handleResetFilters}>
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Reset Semua Filter</span>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {result.items.map((project) => {
              const budgetYear = getPlannedBudgetYear(project);

              return (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="group flex h-full flex-col rounded-3xl bg-muted p-2.5 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-card">
                    <Image
                      src={project.imageUrl}
                      alt={project.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                    <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
                      <ProjectStatusBadge status="planned" className="shadow-sm backdrop-blur-sm" />
                      <span className="rounded-full border border-border bg-card/95 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-foreground shadow-sm tabular-nums backdrop-blur-sm">
                        TA {budgetYear}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-1 flex-col justify-between space-y-3 rounded-2xl bg-card p-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                        <span className="truncate">
                          {project.region.replace("Kabupaten ", "")} · {project.agency}
                        </span>
                        <span className="shrink-0 font-mono tabular-nums">{project.code}</span>
                      </div>

                      <h2 className="line-clamp-2 font-heading text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                        {project.name}
                      </h2>

                      <p className="text-[11px] font-medium text-muted-foreground">
                        {project.category}
                      </p>

                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {project.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3">
                      <div className="min-w-0">
                        <p className="text-[11px] text-muted-foreground">Estimasi Anggaran</p>
                        <p className="font-mono text-sm font-bold text-foreground tabular-nums">
                          {formatCurrencyCompact(project.budgetCeiling)}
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
        )}
      </section>
    </div>
  );
}
