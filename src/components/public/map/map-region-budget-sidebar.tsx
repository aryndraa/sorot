"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  FolderOpen,
  Info,
  Layers,
  MapPin,
  Wallet,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  formatCurrencyCompact,
  formatCurrencyFull,
  formatPercentage,
} from "@/lib/helpers/format-currency";
import type { RegionBudgetSummary } from "@/services/public/budget-map.types";
import { ProjectStatusBadge } from "@/components/shared/status-badge";

interface MapRegionBudgetSidebarProps {
  summary: RegionBudgetSummary;
  childDistrictSummaries?: RegionBudgetSummary[];
  onSelectDistrict?: (districtCode: string) => void;
  onBackToRegency?: () => void;
  onBackToIsland: () => void;
  onClose: () => void;
}

export function MapRegionBudgetSidebar({
  summary,
  childDistrictSummaries = [],
  onSelectDistrict,
  onBackToRegency,
  onBackToIsland,
  onClose,
}: MapRegionBudgetSidebarProps) {
  const isDistrict = summary.level === "district";
  const clampedAbsorption =
    summary.absorptionRate !== null ? Math.min(100, Math.max(0, summary.absorptionRate)) : 0;

  return (
    <div className="flex h-full flex-col bg-card">
      {/* Top Bar (mirrors MapProjectPreview top bar) */}
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center">
          {isDistrict && onBackToRegency ? (
            <button
              type="button"
              onClick={onBackToRegency}
              className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-border/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span className="truncate">{summary.parentRegencyName ?? "Kabupaten"}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onBackToIsland}
              className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-border/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Seluruh Bali</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup panel rincian wilayah"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
        {/* Region Header & Tier Pill */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground">
              <MapPin className="h-3 w-3 text-primary" strokeWidth={1.75} aria-hidden="true" />
              <span>{isDistrict ? "Tingkat Kecamatan" : "Tingkat Kabupaten/Kota"}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-medium text-foreground">
              <span
                className={cn("h-2.5 w-2.5 rounded-full border", summary.tier.swatchClass)}
                aria-hidden="true"
              />
              <span>{summary.tier.shortLabel}</span>
            </span>
          </div>

          <h2 className="font-heading text-lg font-bold leading-snug text-foreground sm:text-xl">
            {summary.name}
          </h2>
          {isDistrict && summary.parentRegencyName && (
            <p className="text-xs text-muted-foreground">
              Bagian dari <span className="font-semibold text-foreground">{summary.parentRegencyName}</span>
            </p>
          )}
        </div>

        {/* Budget Aggregation Summary Box */}
        {!summary.hasData || summary.totalBudgetCeiling === null ? (
          <div className="space-y-2 rounded-2xl border border-dashed border-border bg-muted/50 p-4 text-center">
            <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-card text-muted-foreground shadow-xs">
              <Wallet className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <p className="text-xs font-bold text-foreground">Belum ada data anggaran proyek</p>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Belum terdapat proyek pembangunan tercatat pada wilayah ini untuk kombinasi filter
              saat ini. Wilayah tetap ditandai abu-abu (bukan dianggap Rp0).
            </p>
          </div>
        ) : (
          <div className="space-y-3 rounded-2xl bg-muted p-3.5">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">
                Total Pagu Proyek Tercatat
              </p>
              <p className="mt-0.5 font-mono text-lg font-bold tracking-tight text-foreground tabular-nums">
                {formatCurrencyFull(summary.totalBudgetCeiling)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-border/70 pt-2.5 text-xs">
              <div>
                <p className="text-[11px] text-muted-foreground">Total Realisasi</p>
                <p className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                  {summary.totalRealization !== null
                    ? formatCurrencyCompact(summary.totalRealization)
                    : "Belum tersedia"}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground">Jumlah Proyek</p>
                <p className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                  {summary.projectCount} proyek
                </p>
              </div>
            </div>

            <div className="space-y-1.5 border-t border-border/70 pt-2.5">
              <div className="flex items-baseline justify-between gap-2 text-xs tabular-nums">
                <span className="text-[11px] font-medium text-muted-foreground">
                  Persentase Penyerapan
                </span>
                <span className="font-mono font-bold text-foreground">
                  {summary.absorptionRate !== null
                    ? formatPercentage(summary.absorptionRate, 1)
                    : "Belum dapat dihitung"}
                </span>
              </div>
              {summary.absorptionRate !== null && (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-background">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${clampedAbsorption}%` }}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Note when a Kabupaten has projects without district-level assignment */}
        {!isDistrict && summary.unassignedDistrictProjectCount > 0 && (
          <div className="flex items-start gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-[11px] text-muted-foreground">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground" strokeWidth={1.75} aria-hidden="true" />
            <p className="leading-relaxed">
              Terdapat{" "}
              <strong className="font-mono text-foreground">
                {summary.unassignedDistrictProjectCount}
              </strong>{" "}
              proyek lintas koridor yang tercatat pada tingkat kabupaten tanpa atribusi kecamatan
              spesifik (tidak dibagi rata ke kecamatan).
            </p>
          </div>
        )}

        {/* Child Kecamatan Breakdown (Shown when viewing a Kabupaten) */}
        {!isDistrict && childDistrictSummaries.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-foreground">
                <Layers className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
                <span>Sebaran per Kecamatan ({childDistrictSummaries.length})</span>
              </span>
              <span className="text-[11px] text-muted-foreground">Klik untuk fokus</span>
            </div>

            <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background">
              {childDistrictSummaries.map((dist) => (
                <button
                  key={dist.code}
                  type="button"
                  onClick={() => onSelectDistrict?.(dist.code)}
                  className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn("h-2.5 w-2.5 shrink-0 rounded-full border", dist.tier.swatchClass)}
                      aria-hidden="true"
                    />
                    <span className="truncate font-medium text-foreground">{dist.shortName}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                    {dist.hasData && dist.totalBudgetCeiling !== null
                      ? `${formatCurrencyCompact(dist.totalBudgetCeiling)} (${dist.projectCount})`
                      : "Tidak ada data"}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Recorded Projects List */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-foreground">
              Daftar Proyek di Wilayah Ini ({summary.projects.length})
            </h3>
          </div>

          {summary.projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center">
              <FolderOpen className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
              <p className="text-xs font-medium text-muted-foreground">
                Belum ada proyek tercatat pada wilayah ini.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {summary.projects.map((project) => (
                <div
                  key={project.id}
                  className="space-y-2 rounded-2xl border border-border bg-background p-3 transition-colors hover:border-foreground/25"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                      {project.code} · TA {project.budgetYear}
                    </span>
                    <ProjectStatusBadge status={project.status} />
                  </div>

                  <p className="text-xs font-bold leading-snug text-foreground">{project.name}</p>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                    <span>{project.category}</span>
                    <span>·</span>
                    <span>{project.fundingSource}</span>
                    {project.districtName && !isDistrict && (
                      <>
                        <span>·</span>
                        <span className="font-medium text-foreground">
                          {project.districtName.replace("Kecamatan ", "")}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-border/70 pt-2 text-[11px]">
                    <div className="font-mono tabular-nums">
                      <span className="text-muted-foreground">Pagu: </span>
                      <span className="font-bold text-foreground">
                        {project.budgetCeiling !== null && project.budgetCeiling > 0
                          ? formatCurrencyCompact(project.budgetCeiling)
                          : "Belum tersedia"}
                      </span>
                    </div>

                    <Link
                      href={`/projects/${encodeURIComponent(project.code)}`}
                      className="inline-flex items-center gap-0.5 font-semibold text-foreground transition-colors hover:text-primary"
                    >
                      <span>Detail</span>
                      <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer Disclaimer */}
      <div className="border-t border-border bg-muted/40 px-4 py-2.5 text-[11px] leading-relaxed text-muted-foreground sm:px-5">
        Angka di atas adalah akumulasi pagu proyek tercatat (data simulasi), bukan total APBD daerah.
      </div>
    </div>
  );
}
