"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, MapPinOff } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { BALI_REGIONS } from "@/lib/constants/project-status";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal, SPRING_PILL_TRANSITION } from "@/components/public/motion-primitives";
import type { PublicProjectSummary } from "@/types/project.types";

const ProjectMap = dynamic(
  () => import("@/components/public/project-map").then((mod) => mod.ProjectMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-card p-6">
        <Skeleton className="h-5 w-44 rounded-full" />
        <Skeleton className="h-3.5 w-60 rounded-full" />
      </div>
    ),
  }
);

interface BaliMapPreviewProps {
  projects: PublicProjectSummary[];
  errorMessage?: string | null;
}

export function BaliMapPreview({
  projects,
  errorMessage = null,
}: BaliMapPreviewProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedRegion, setSelectedRegion] = React.useState<string>("all");

  const filteredProjects = React.useMemo(() => {
    if (selectedRegion === "all") return projects;
    return projects.filter((project) => project.region === selectedRegion);
  }, [projects, selectedRegion]);

  return (
    <section className="space-y-6 py-14 md:py-20">
      <Reveal className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Peta Pembangunan di Bali
          </h2>
          <p className="text-sm text-muted-foreground">
            Pilih kabupaten/kota untuk melihat titik lokasi proyek dan status pengerjaannya.
          </p>
        </div>

        <Link
          href="/map"
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "group shrink-0",
          })}
        >
          <span>Buka Peta Layar Penuh</span>
          <ArrowUpRight
            className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </Link>
      </Reveal>

      {/* Soft Bento Map Frame with Sliding Monochrome Region Filter Pills */}
      <Reveal delay={0.08} className="space-y-3 rounded-3xl bg-muted p-3 md:p-4">
        <div
          role="tablist"
          aria-label="Filter kabupaten atau kota pada peta Bali"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedRegion === "all"}
            onClick={() => setSelectedRegion("all")}
            className={cn(
              "relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selectedRegion === "all"
                ? "text-background"
                : "bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            {selectedRegion === "all" && (
              <motion.span
                layoutId={prefersReducedMotion ? undefined : "bali-map-region-pill"}
                transition={SPRING_PILL_TRANSITION}
                className="absolute inset-0 rounded-full bg-foreground"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">Semua Wilayah</span>
          </button>

          {BALI_REGIONS.map((region) => {
            const isSelected = selectedRegion === region;
            const shortLabel = region.replace("Kabupaten ", "").replace("Kota ", "");

            return (
              <button
                key={region}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedRegion(region)}
                className={cn(
                  "relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "text-background"
                    : "bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : "bali-map-region-pill"}
                    transition={SPRING_PILL_TRANSITION}
                    className="absolute inset-0 rounded-full bg-foreground"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{shortLabel}</span>
              </button>
            );
          })}
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="flex h-[380px] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-red-200 bg-red-50/70 px-6 text-center md:h-[440px]"
          >
            <AlertCircle className="h-6 w-6 text-primary" strokeWidth={1.75} aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-red-900">Gagal memuat peta proyek Bali</p>
              <p className="text-xs text-red-800">{errorMessage}</p>
            </div>
          </div>
        ) : (
          <div className="relative h-[380px] w-full overflow-hidden rounded-2xl bg-card md:h-[440px]">
            <ProjectMap projects={filteredProjects} selectedRegion={selectedRegion} />

            {filteredProjects.length === 0 && (
              <div className="pointer-events-none absolute inset-x-4 top-4 z-[400] flex justify-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/95 px-3.5 py-1.5 text-xs font-medium text-foreground shadow-sm backdrop-blur-sm">
                  <MapPinOff className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
                  <span>
                    {projects.length === 0
                      ? "Belum ada proyek berkoordinat valid di database."
                      : "Belum ada proyek berkoordinat valid pada wilayah ini."}
                  </span>
                </div>
              </div>
            )}

            <div className="pointer-events-auto absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-2xl border border-border bg-card p-3 text-xs text-muted-foreground shadow-sm">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-foreground" aria-hidden="true" />
                <span>Berjalan</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
                <span>Selesai</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                <span>Terlambat / Berisiko</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-zinc-500" aria-hidden="true" />
                <span>Direncanakan</span>
              </span>
            </div>
          </div>
        )}
      </Reveal>
    </section>
  );
}
