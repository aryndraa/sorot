"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, Tag, X } from "lucide-react";
import { formatCurrencyCompact } from "@/lib/helpers/format-currency";
import { ProjectStatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import type { ProjectGeoFeatureProperties } from "@/services/public/map.service";

const FALLBACK_PROJECT_IMAGE = "/assets/images/hero-bali-infra.jpg";

interface MapProjectPreviewProps {
  project: ProjectGeoFeatureProperties;
  onClose: () => void;
}

export function MapProjectPreview({ project, onClose }: MapProjectPreviewProps) {
  const [hasImageError, setHasImageError] = React.useState(false);

  const isPlannedProject = project.isPlanned || project.status === "planned";
  const clampedProgress = Math.min(100, Math.max(0, project.progress));
  const resolvedImageSrc =
    hasImageError || !project.imageUrl ? FALLBACK_PROJECT_IMAGE : project.imageUrl;

  return (
    <div className="flex h-full flex-col bg-card">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
          {project.code}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pratinjau proyek"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
        {/* Thumbnail */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-muted">
          <Image
            src={resolvedImageSrc}
            alt={project.name}
            fill
            sizes="(max-width: 768px) 100vw, 420px"
            onError={() => setHasImageError(true)}
            className="object-cover"
          />
          <div className="absolute top-3 left-3">
            <ProjectStatusBadge status={project.status} className="shadow-sm backdrop-blur-sm" />
          </div>
        </div>

        {/* Title & Location / Category */}
        <div className="space-y-2">
          <h2 className="font-heading text-lg font-bold leading-snug text-foreground">
            {project.name}
          </h2>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
              {project.region}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              {project.category}
            </span>
          </div>
        </div>

        {/* Progress (only for non-planned projects) & Budget */}
        <div className="space-y-2.5 rounded-2xl bg-muted p-3.5">
          {isPlannedProject ? (
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-medium text-muted-foreground">Status Tahapan</span>
              <span className="font-semibold text-foreground">Dalam Perencanaan</span>
            </div>
          ) : (
            <>
              <div className="flex items-baseline justify-between gap-2 text-xs tabular-nums">
                <span className="font-medium text-muted-foreground">Progres Aktual</span>
                <span className="font-mono text-sm font-bold text-foreground">
                  {clampedProgress}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-background">
                <div
                  className={
                    project.status === "delayed"
                      ? "h-full rounded-full bg-primary"
                      : project.status === "completed"
                        ? "h-full rounded-full bg-emerald-600"
                        : "h-full rounded-full bg-foreground"
                  }
                  style={{ width: `${clampedProgress}%` }}
                />
              </div>
            </>
          )}

          <div className="flex items-center justify-between border-t border-border/70 pt-2 text-[11px] text-muted-foreground tabular-nums">
            <span>{isPlannedProject ? "Pagu Rencana" : "Pagu Anggaran"}</span>
            <span className="font-mono font-semibold text-foreground">
              {project.budgetCeiling > 0
                ? formatCurrencyCompact(project.budgetCeiling)
                : "Belum tersedia"}
            </span>
          </div>
        </div>

        {/* Short Description */}
        <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
          {project.description || "Deskripsi proyek belum tersedia."}
        </p>
      </div>

      {/* Footer CTA using project.code */}
      <div className="border-t border-border bg-card px-4 py-3.5 sm:px-5">
        <Link
          href={`/projects/${project.code}`}
          className={buttonVariants({
            variant: "default",
            size: "default",
            className: "w-full group",
          })}
        >
          <span>Lihat Detail Proyek</span>
          <ArrowUpRight
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </Link>
      </div>
    </div>
  );
}
