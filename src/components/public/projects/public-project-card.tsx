"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Calendar, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrencyCompact, formatPercentage } from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import { ProjectStatusBadge } from "@/components/shared/status-badge";
import type { PublicProjectSummary } from "@/types/project.types";

const FALLBACK_PROJECT_IMAGE = "/assets/images/hero-bali-infra.jpg";

interface PublicProjectCardProps {
  project: PublicProjectSummary;
}

export function PublicProjectCard({ project }: PublicProjectCardProps) {
  const [hasImageError, setHasImageError] = React.useState(false);

  const clampedProgress = Math.min(Math.max(project.progress, 0), 100);
  const resolvedImageSrc =
    hasImageError || !project.imageUrl ? FALLBACK_PROJECT_IMAGE : project.imageUrl;

  const progressBarClass =
    project.status === "delayed"
      ? "bg-primary"
      : project.status === "completed" || clampedProgress >= 100
        ? "bg-emerald-600"
        : "bg-foreground";

  return (
    <Link
      href={`/projects/${project.code}`}
      className="group flex h-full flex-col rounded-3xl bg-muted p-2.5 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Top 16:10 photo with floating status badge */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-card">
        <Image
          src={resolvedImageSrc}
          alt={project.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          onError={() => setHasImageError(true)}
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
        <div className="absolute top-3 left-3">
          <ProjectStatusBadge status={project.status} className="shadow-sm backdrop-blur-sm" />
        </div>
      </div>

      {/* Bottom white floating sub-container */}
      <div className="mt-2.5 flex flex-1 flex-col justify-between space-y-3.5 rounded-2xl bg-card p-4">
        <div className="space-y-2.5">
          {/* Agency & Project Code */}
          <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span className="truncate font-medium">{project.agency}</span>
            <span className="shrink-0 font-mono tabular-nums">{project.code}</span>
          </div>

          {/* Project Name */}
          <h3 className="line-clamp-2 font-heading text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
            {project.name}
          </h3>

          {/* Category & Region */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground">
              {project.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px]">
              <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span className="truncate">{project.region}</span>
            </span>
          </div>

          {/* Short Description */}
          {project.description && (
            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {project.description}
            </p>
          )}

          {/* Progress Bar strictly from projects.progress + Target End Date */}
          <div className="space-y-1.5 pt-0.5">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="text-muted-foreground">
                Progres{" "}
                <span className="font-mono font-bold text-foreground tabular-nums">
                  {formatPercentage(clampedProgress, clampedProgress % 1 === 0 ? 0 : 1)}
                </span>
              </span>
              {project.endDate && (
                <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
                  <Calendar className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Target selesai {formatDateId(project.endDate)}</span>
                </span>
              )}
            </div>

            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label="Persentase progres proyek"
              aria-valuenow={Math.round(clampedProgress)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={cn("h-full rounded-full transition-all duration-500", progressBarClass)}
                style={{ width: `${clampedProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Footer: Budget Ceiling & Realization + ArrowUpRight */}
        <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3">
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-2">
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground">Anggaran</p>
              <p className="truncate font-mono text-xs font-bold text-foreground tabular-nums sm:text-sm">
                {formatCurrencyCompact(project.budgetCeiling)}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground">Realisasi</p>
              <p className="truncate font-mono text-xs font-bold text-foreground tabular-nums sm:text-sm">
                {formatCurrencyCompact(project.realization)}
              </p>
            </div>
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
}
