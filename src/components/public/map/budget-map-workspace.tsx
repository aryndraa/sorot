"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import {
  AlertCircle,
  ChevronRight,
  Info,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PROJECT_STATUS_LABELS } from "@/lib/constants/project-status";
import { formatCurrencyCompact } from "@/lib/helpers/format-currency";
import { MOCK_BUDGET_MAP_PROJECTS } from "@/services/public/budget-map-mock-data";
import {
  aggregateDistrictBudgetsForRegency,
  aggregateRegencyBudgets,
  ALL_BUDGET_COLOR_TIERS,
  filterBudgetMapProjects,
  getBudgetFilterOptions,
} from "@/services/public/budget-map.service";
import type {
  BoundaryFeatureCollection,
  DistrictBoundaryFeature,
  RegencyBoundaryFeature,
} from "@/services/public/budget-map.types";
import { MapRegionBudgetSidebar } from "@/components/public/map/map-region-budget-sidebar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const BaliBudgetMap = dynamic(
  () => import("@/components/public/map/bali-budget-map").then((mod) => mod.BaliBudgetMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-muted p-6">
        <Skeleton className="h-5 w-52 rounded-full bg-card" />
        <Skeleton className="h-3.5 w-64 rounded-full bg-card" />
      </div>
    ),
  }
);

type BoundaryLoadState =
  | { status: "loading" }
  | {
      status: "ready";
      regencies: RegencyBoundaryFeature[];
      districts: DistrictBoundaryFeature[];
    }
  | { status: "error"; message: string };

export function BudgetMapWorkspace() {
  const [boundaryState, setBoundaryState] = React.useState<BoundaryLoadState>({
    status: "loading",
  });
  const [reloadToken, setReloadToken] = React.useState(0);

  // Hierarchical navigation state (Level 1: Island -> Level 2: Kabupaten -> Level Max: Kecamatan)
  const [activeRegencyCode, setActiveRegencyCode] = React.useState<string | null>(null);
  const [activeDistrictCode, setActiveDistrictCode] = React.useState<string | null>(null);
  const [isSidebarVisible, setIsSidebarVisible] = React.useState<boolean>(false);

  // Filter state
  const [yearFilter, setYearFilter] = React.useState<string>("all");
  const [categoryFilter, setCategoryFilter] = React.useState<string>("all");
  const [fundingFilter, setFundingFilter] = React.useState<string>("all");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const [isFilterOpen, setIsFilterOpen] = React.useState<boolean>(false);

  React.useEffect(() => {
    let isCancelled = false;

    async function loadBoundaries() {
      setBoundaryState({ status: "loading" });
      try {
        const [regRes, distRes] = await Promise.all([
          fetch("/data/bali-regencies.geojson"),
          fetch("/data/bali-districts.geojson"),
        ]);

        if (!regRes.ok || !distRes.ok) {
          throw new Error("Berkas batas wilayah GeoJSON tidak dapat dimuat.");
        }

        const regJson =
          (await regRes.json()) as BoundaryFeatureCollection<RegencyBoundaryFeature>;
        const distJson =
          (await distRes.json()) as BoundaryFeatureCollection<DistrictBoundaryFeature>;

        if (
          !Array.isArray(regJson.features) ||
          regJson.features.length === 0 ||
          !Array.isArray(distJson.features)
        ) {
          throw new Error("Format batas wilayah GeoJSON tidak valid atau kosong.");
        }

        if (!isCancelled) {
          setBoundaryState({
            status: "ready",
            regencies: regJson.features,
            districts: distJson.features,
          });
        }
      } catch (err) {
        if (!isCancelled) {
          setBoundaryState({
            status: "error",
            message:
              err instanceof Error
                ? err.message
                : "Gagal memuat geometri batas administratif Bali.",
          });
        }
      }
    }

    void loadBoundaries();
    return () => {
      isCancelled = true;
    };
  }, [reloadToken]);

  const filterOptions = React.useMemo(
    () => getBudgetFilterOptions(MOCK_BUDGET_MAP_PROJECTS),
    []
  );

  const filteredProjects = React.useMemo(
    () =>
      filterBudgetMapProjects(MOCK_BUDGET_MAP_PROJECTS, {
        year: yearFilter,
        category: categoryFilter,
        fundingSource: fundingFilter,
        status: statusFilter,
      }),
    [categoryFilter, fundingFilter, statusFilter, yearFilter]
  );

  const regencySummaries = React.useMemo(() => {
    if (boundaryState.status !== "ready") return {};
    return aggregateRegencyBudgets(
      boundaryState.regencies.map((f) => f.properties),
      filteredProjects
    );
  }, [boundaryState, filteredProjects]);

  const activeRegencyDistrictSummaries = React.useMemo(() => {
    if (boundaryState.status !== "ready" || !activeRegencyCode) return {};
    return aggregateDistrictBudgetsForRegency(
      boundaryState.districts.map((f) => f.properties),
      activeRegencyCode,
      filteredProjects
    );
  }, [activeRegencyCode, boundaryState, filteredProjects]);

  const sortedChildDistrictSummaries = React.useMemo(() => {
    return Object.values(activeRegencyDistrictSummaries).sort((a, b) => {
      if (a.hasData !== b.hasData) return a.hasData ? -1 : 1;
      const diff = (b.totalBudgetCeiling ?? 0) - (a.totalBudgetCeiling ?? 0);
      if (diff !== 0) return diff;
      return a.shortName.localeCompare(b.shortName, "id");
    });
  }, [activeRegencyDistrictSummaries]);

  const activeRegencySummary = activeRegencyCode
    ? (regencySummaries[activeRegencyCode] ?? null)
    : null;
  const activeDistrictSummary =
    activeRegencyCode && activeDistrictCode
      ? (activeRegencyDistrictSummaries[activeDistrictCode] ?? null)
      : null;

  const displayedSidebarSummary = activeDistrictSummary ?? activeRegencySummary;
  const isDrawerOpen = isSidebarVisible && displayedSidebarSummary !== null;

  const activeFilterCount = [
    yearFilter !== "all",
    categoryFilter !== "all",
    fundingFilter !== "all",
    statusFilter !== "all",
  ].filter(Boolean).length;

  const islandTotalCeiling = React.useMemo(
    () => filteredProjects.reduce((acc, item) => acc + (item.budgetCeiling ?? 0), 0),
    [filteredProjects]
  );

  const handleSelectRegency = React.useCallback((regencyCode: string) => {
    setActiveRegencyCode(regencyCode);
    setActiveDistrictCode(null);
    setIsSidebarVisible(true);
  }, []);

  const handleSelectDistrict = React.useCallback((districtCode: string) => {
    setActiveDistrictCode(districtCode);
    setIsSidebarVisible(true);
  }, []);

  const handleBackToRegency = React.useCallback(() => {
    setActiveDistrictCode(null);
    setIsSidebarVisible(true);
  }, []);

  const handleExitToIsland = React.useCallback(() => {
    setActiveDistrictCode(null);
    setActiveRegencyCode(null);
    setIsSidebarVisible(false);
  }, []);

  const handleResetFilters = () => {
    setYearFilter("all");
    setCategoryFilter("all");
    setFundingFilter("all");
    setStatusFilter("all");
  };

  if (boundaryState.status === "loading") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-muted/50 p-6">
        <Skeleton className="h-6 w-56 rounded-full bg-card" />
        <Skeleton className="h-4 w-72 rounded-full bg-card" />
      </div>
    );
  }

  if (boundaryState.status === "error") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-muted/40 px-6 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card text-primary shadow-xs">
          <AlertCircle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <h2 className="font-heading text-lg font-bold text-foreground">
          Batas wilayah administratif tidak dapat dimuat
        </h2>
        <p className="max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {boundaryState.message} Anda tetap dapat menggunakan mode{" "}
          <strong className="text-foreground">Sebaran Proyek</strong> atau mencoba memuat ulang.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setReloadToken((prev) => prev + 1)}
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Coba Muat Ulang Peta</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-0 flex-1 overflow-hidden bg-muted">
      {/* Left / Main 2D Administrative Map Canvas */}
      <div
        className={cn(
          "relative h-full transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          isDrawerOpen ? "w-full md:w-[calc(100%-380px)] lg:w-[calc(100%-420px)]" : "w-full"
        )}
      >
        <BaliBudgetMap
          regencyFeatures={boundaryState.regencies}
          districtFeatures={boundaryState.districts}
          regencySummaries={regencySummaries}
          activeRegencyDistrictSummaries={activeRegencyDistrictSummaries}
          activeRegencyCode={activeRegencyCode}
          activeDistrictCode={activeDistrictCode}
          isSidebarOpen={isDrawerOpen}
          onSelectRegency={handleSelectRegency}
          onSelectDistrict={handleSelectDistrict}
          onExitToIsland={handleExitToIsland}
        />

        {/* Floating Top-Left: Breadcrumb (Bali / Gianyar / Ubud) + Filter Trigger */}
        <div className="pointer-events-none absolute top-3 right-3 left-3 z-20 flex flex-col items-start gap-2 sm:top-4 sm:right-auto sm:left-4 sm:w-[440px]">
          <div className="pointer-events-auto flex w-full items-center justify-between gap-2 rounded-2xl border border-border bg-card/95 px-3 py-1.5 shadow-md backdrop-blur-md">
            {/* Hierarchical Breadcrumb */}
            <nav
              aria-label="Navigasi tingkat wilayah"
              className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto text-xs"
            >
              <button
                type="button"
                onClick={handleExitToIsland}
                aria-current={!activeRegencyCode ? "page" : undefined}
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  !activeRegencyCode
                    ? "bg-foreground font-semibold text-background"
                    : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                Bali
              </button>

              {activeRegencySummary && (
                <>
                  <ChevronRight
                    className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    onClick={handleBackToRegency}
                    aria-current={activeRegencyCode && !activeDistrictCode ? "page" : undefined}
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      !activeDistrictCode
                        ? "bg-foreground font-semibold text-background"
                        : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {activeRegencySummary.shortName}
                  </button>
                </>
              )}

              {activeDistrictSummary && (
                <>
                  <ChevronRight
                    className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span
                    aria-current="page"
                    className="shrink-0 rounded-full bg-foreground px-2.5 py-1 font-semibold text-background"
                  >
                    {activeDistrictSummary.shortName}
                  </span>
                </>
              )}
            </nav>

            {/* Filter Popover Toggle */}
            <button
              type="button"
              onClick={() => setIsFilterOpen((prev) => !prev)}
              aria-expanded={isFilterOpen}
              aria-label="Filter sebaran anggaran"
              className={cn(
                "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isFilterOpen || activeFilterCount > 0
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="font-mono text-[10px] font-bold tabular-nums">
                  ({activeFilterCount})
                </span>
              )}
            </button>
          </div>

          {/* Helper Cue Pill */}
          <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-border bg-card/90 px-3 py-1 text-[11px] text-muted-foreground shadow-xs backdrop-blur-sm">
            <Info className="h-3 w-3 shrink-0 text-foreground" strokeWidth={1.75} aria-hidden="true" />
            <span>
              {!activeRegencyCode
                ? "Klik kabupaten/kota untuk memperbesar ke tingkat kecamatan · Data Simulasi"
                : !activeDistrictCode
                  ? `Menampilkan kecamatan di ${activeRegencySummary?.name ?? "wilayah terpilih"} · Scroll out untuk kembali`
                  : `Fokus pada ${activeDistrictSummary?.name ?? "kecamatan"} · Klik breadcrumb untuk kembali`}
            </span>
          </div>

          {/* Filter Popover */}
          {isFilterOpen && (
            <div className="pointer-events-auto w-full space-y-2.5 rounded-2xl border border-border bg-card/95 p-3.5 shadow-lg backdrop-blur-md">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <select
                  aria-label="Filter tahun anggaran"
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="all">Semua Tahun Anggaran</option>
                  {filterOptions.years.map((yr) => (
                    <option key={yr} value={yr}>
                      TA {yr}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter kategori proyek"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="all">Semua Kategori</option>
                  {filterOptions.categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter sumber pendanaan"
                  value={fundingFilter}
                  onChange={(e) => setFundingFilter(e.target.value)}
                  className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="all">Semua Sumber Dana</option>
                  {filterOptions.fundingSources.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter status proyek"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="all">Semua Status</option>
                  {filterOptions.statuses.map((st) => (
                    <option key={st} value={st}>
                      {PROJECT_STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2 text-[11px] text-muted-foreground">
                <span className="tabular-nums">
                  <strong className="text-foreground">{filteredProjects.length}</strong> proyek ·
                  Total pagu{" "}
                  <strong className="font-mono text-foreground">
                    {filteredProjects.length > 0
                      ? formatCurrencyCompact(islandTotalCeiling)
                      : "Tidak ada data"}
                  </strong>
                </span>
                {activeFilterCount > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleResetFilters}
                    className="h-7 gap-1 px-2 text-[11px]"
                  >
                    <RotateCcw className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                    <span>Reset</span>
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Floating Bottom-Left: Choropleth Color Legend */}
        <div
          className={cn(
            "pointer-events-auto absolute bottom-4 left-3 z-20 max-w-[calc(100%-4.5rem)] rounded-2xl border border-border bg-card/95 p-3 shadow-md backdrop-blur-md sm:left-4 sm:max-w-md",
            isDrawerOpen && "hidden md:block"
          )}
        >
          <p className="mb-2 text-[11px] font-bold text-foreground">
            Total Pagu Proyek Tercatat{" "}
            <span className="font-normal text-muted-foreground">
              ({activeRegencyCode ? "Per Kecamatan" : "Per Kabupaten/Kota"})
            </span>
          </p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
            {ALL_BUDGET_COLOR_TIERS.map((tier) => (
              <span
                key={tier.id}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-foreground"
              >
                <span
                  className={cn("h-3 w-3 shrink-0 rounded-sm border", tier.swatchClass)}
                  aria-hidden="true"
                />
                <span className="truncate">{tier.shortLabel}</span>
              </span>
            ))}
          </div>
          <p className="mt-2 border-t border-border/70 pt-1.5 text-[10px] text-muted-foreground">
            Batas wilayah: HDX-BPS (CC BY-IGO) · Abu-abu menandakan belum ada proyek tercatat, bukan Rp0.
          </p>
        </div>
      </div>

      {/* Desktop Right Sidebar (reusing exact responsive aside shell from Sebaran Proyek) */}
      {isDrawerOpen && displayedSidebarSummary && (
        <aside
          aria-label="Informasi anggaran wilayah terpilih"
          className="hidden h-full shrink-0 border-l border-border bg-card md:block md:w-[380px] lg:w-[420px]"
        >
          <MapRegionBudgetSidebar
            key={displayedSidebarSummary.code}
            summary={displayedSidebarSummary}
            childDistrictSummaries={sortedChildDistrictSummaries}
            onSelectDistrict={handleSelectDistrict}
            onBackToRegency={handleBackToRegency}
            onBackToIsland={handleExitToIsland}
            onClose={() => setIsSidebarVisible(false)}
          />
        </aside>
      )}

      {/* Mobile Bottom Sheet */}
      {isDrawerOpen && displayedSidebarSummary && (
        <aside
          aria-label="Informasi anggaran wilayah terpilih"
          className="fixed inset-x-0 bottom-0 z-30 flex max-h-[65vh] flex-col overflow-hidden rounded-t-3xl border-t border-border bg-card shadow-2xl md:hidden"
        >
          <div className="flex justify-center pt-2 pb-1">
            <span className="h-1 w-10 rounded-full bg-border" aria-hidden="true" />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <MapRegionBudgetSidebar
              key={`mobile-${displayedSidebarSummary.code}`}
              summary={displayedSidebarSummary}
              childDistrictSummaries={sortedChildDistrictSummaries}
              onSelectDistrict={handleSelectDistrict}
              onBackToRegency={handleBackToRegency}
              onBackToIsland={handleExitToIsland}
              onClose={() => setIsSidebarVisible(false)}
            />
          </div>
        </aside>
      )}
    </div>
  );
}
