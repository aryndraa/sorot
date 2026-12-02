"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { PROJECT_STATUS_LABELS } from "@/lib/constants/project-status";
import {
  filterProjectFeatures,
  getDynamicMapCategories,
  getDynamicMapYears,
  type ProjectGeoFeatureCollection,
} from "@/services/public/map.service";
import { MapProjectPreview } from "@/components/public/map/map-project-preview";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProjectStatus } from "@/types/project.types";

const InteractiveBaliMap = dynamic(
  () =>
    import("@/components/public/map/interactive-bali-map").then(
      (mod) => mod.InteractiveBaliMap
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-muted p-6">
        <Skeleton className="h-5 w-48 rounded-full bg-card" />
        <Skeleton className="h-3.5 w-64 rounded-full bg-card" />
      </div>
    ),
  }
);

const LEGEND_ITEMS: { status: ProjectStatus; label: string; dotClass: string }[] = [
  { status: "ongoing", label: PROJECT_STATUS_LABELS.ongoing, dotClass: "bg-zinc-900" },
  { status: "delayed", label: PROJECT_STATUS_LABELS.delayed, dotClass: "bg-primary" },
  { status: "completed", label: PROJECT_STATUS_LABELS.completed, dotClass: "bg-emerald-600" },
  { status: "planned", label: PROJECT_STATUS_LABELS.planned, dotClass: "bg-zinc-500" },
];

interface PublicMapExplorerProps {
  collection: ProjectGeoFeatureCollection;
}

export function PublicMapExplorer({ collection }: PublicMapExplorerProps) {
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [categoryFilter, setCategoryFilter] = React.useState("all");
  const [yearFilter, setYearFilter] = React.useState("all");
  const [isFilterOpen, setIsFilterOpen] = React.useState(false);
  const [isSearchFocused, setIsSearchFocused] = React.useState(false);
  const [selectedProjectId, setSelectedProjectId] = React.useState<string | null>(null);

  const dynamicCategories = React.useMemo(
    () => getDynamicMapCategories(collection),
    [collection]
  );
  const dynamicYears = React.useMemo(() => getDynamicMapYears(collection), [collection]);

  const filteredFeatures = React.useMemo(
    () =>
      filterProjectFeatures(collection, {
        q: query,
        status: statusFilter,
        category: categoryFilter,
        year: yearFilter,
      }),
    [categoryFilter, collection, query, statusFilter, yearFilter]
  );

  const selectedFeature = React.useMemo(
    () =>
      filteredFeatures.find((item) => item.properties.id === selectedProjectId) ?? null,
    [filteredFeatures, selectedProjectId]
  );

  const activeFilterCount = [
    statusFilter !== "all",
    categoryFilter !== "all",
    yearFilter !== "all",
  ].filter(Boolean).length;

  const hasAnyFilter = query.trim() !== "" || activeFilterCount > 0;

  const handleResetFilters = () => {
    setQuery("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setYearFilter("all");
  };

  const handleSelectFromSearch = (projectId: string) => {
    setSelectedProjectId(projectId);
    setIsSearchFocused(false);
  };

  const isPreviewOpen = selectedFeature !== null;

  return (
    <div className="relative flex h-[calc(100vh-4rem)] w-full overflow-hidden bg-muted">
      {/* Left / Full-Width Map Container */}
      <div
        className={cn(
          "relative h-full transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          isPreviewOpen ? "w-full md:w-[calc(100%-380px)] lg:w-[calc(100%-420px)]" : "w-full"
        )}
      >
        <InteractiveBaliMap
          features={filteredFeatures}
          selectedProjectId={selectedFeature?.properties.id ?? null}
          onSelectProject={(id) =>
            setSelectedProjectId((prev) => (prev === id ? null : id))
          }
        />

        {/* Floating Top-Left Search & Filter Controls */}
        <div className="pointer-events-none absolute top-3 right-3 left-3 z-20 flex flex-col items-start gap-2 sm:top-4 sm:right-auto sm:left-4 sm:w-[390px]">
          <div className="pointer-events-auto flex w-full items-center gap-2 rounded-2xl border border-border bg-card/95 p-1.5 shadow-md backdrop-blur-md">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 160)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIsSearchFocused(true);
                }}
                placeholder="Cari proyek atau wilayah Bali..."
                aria-label="Cari proyek di peta"
                className="h-9 w-full rounded-xl bg-transparent pr-8 pl-9 text-xs font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Hapus pencarian peta"
                  className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsFilterOpen((prev) => !prev)}
              aria-expanded={isFilterOpen}
              aria-label="Buka filter peta"
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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

          {/* Search Results Dropdown */}
          {isSearchFocused && query.trim() !== "" && (
            <div className="pointer-events-auto max-h-64 w-full overflow-y-auto rounded-2xl border border-border bg-card/95 p-1.5 shadow-lg backdrop-blur-md">
              {filteredFeatures.length === 0 ? (
                <p className="px-3 py-2.5 text-xs text-muted-foreground">
                  Tidak ada proyek yang cocok di peta.
                </p>
              ) : (
                filteredFeatures.slice(0, 6).map((feature) => (
                  <button
                    key={feature.properties.id}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelectFromSearch(feature.properties.id)}
                    className="flex w-full flex-col rounded-xl px-3 py-2 text-left transition-colors hover:bg-muted"
                  >
                    <span className="line-clamp-1 text-xs font-bold text-foreground">
                      {feature.properties.name}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {feature.properties.region} · {PROJECT_STATUS_LABELS[feature.properties.status]}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}

          {/* Compact Filter Popover */}
          {isFilterOpen && (
            <div className="pointer-events-auto w-full space-y-2.5 rounded-2xl border border-border bg-card/95 p-3.5 shadow-lg backdrop-blur-md">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <select
                  aria-label="Filter status proyek di peta"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="all">Semua Status</option>
                  {(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((status) => (
                    <option key={status} value={status}>
                      {PROJECT_STATUS_LABELS[status]}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter kategori proyek di peta"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="all">Semua Kategori</option>
                  {dynamicCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter tahun proyek di peta"
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  className="h-9 rounded-xl border border-border bg-background px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="all">Semua Tahun</option>
                  {dynamicYears.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2 text-[11px] text-muted-foreground">
                <span className="tabular-nums">
                  Menampilkan <strong className="text-foreground">{filteredFeatures.length}</strong>{" "}
                  proyek
                </span>
                {hasAnyFilter && (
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

        {/* Floating Bottom-Left Compact Legend */}
        <div
          className={cn(
            "pointer-events-auto absolute bottom-4 left-3 z-20 rounded-2xl border border-border bg-card/95 px-3 py-2.5 shadow-md backdrop-blur-md sm:left-4",
            isPreviewOpen && "hidden md:block"
          )}
        >
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
            {LEGEND_ITEMS.map((item) => (
              <span
                key={item.status}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-foreground"
              >
                <span className={cn("h-2.5 w-2.5 rounded-full", item.dotClass)} aria-hidden="true" />
                {item.label}
              </span>
            ))}
          </div>
          <p className="mt-1 text-[10px] text-muted-foreground">
            Titik lokasi menggunakan koordinat demonstrasi
          </p>
        </div>
      </div>

      {/* Desktop Right-Side Preview Panel */}
      {selectedFeature && (
        <aside
          aria-label="Pratinjau proyek terpilih"
          className="hidden h-full shrink-0 border-l border-border bg-card md:block md:w-[380px] lg:w-[420px]"
        >
          <MapProjectPreview
            project={selectedFeature.properties}
            onClose={() => setSelectedProjectId(null)}
          />
        </aside>
      )}

      {/* Mobile Bottom Sheet Preview */}
      {selectedFeature && (
        <aside
          aria-label="Pratinjau proyek terpilih"
          className="fixed inset-x-0 bottom-0 z-30 flex max-h-[68vh] flex-col overflow-hidden rounded-t-3xl border-t border-border bg-card shadow-2xl md:hidden"
        >
          <div className="flex justify-center pt-2 pb-1">
            <span className="h-1 w-10 rounded-full bg-border" aria-hidden="true" />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <MapProjectPreview
              project={selectedFeature.properties}
              onClose={() => setSelectedProjectId(null)}
            />
          </div>
        </aside>
      )}
    </div>
  );
}
