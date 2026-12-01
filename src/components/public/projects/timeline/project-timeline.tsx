"use client";

import * as React from "react";
import Image from "next/image";
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Columns2,
  Expand,
  FileText,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  TimelinePhotoLightbox,
  type LightboxPhotoItem,
} from "@/components/public/projects/timeline/timeline-photo-lightbox";
import { TimelineProgressChart } from "@/components/public/projects/timeline/timeline-progress-chart";
import type {
  MilestoneStatus,
  ProjectTimelineMilestone,
  ScheduleAlignment,
} from "@/types/project.types";

interface ProjectTimelineProps {
  milestones: ProjectTimelineMilestone[];
  isMockTimeline?: boolean;
}

const STATUS_META: Record<
  MilestoneStatus,
  {
    label: string;
    badgeClass: string;
    Icon: typeof CheckCircle2;
  }
> = {
  completed: {
    label: "Selesai",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Icon: CheckCircle2,
  },
  active: {
    label: "Sedang Berlangsung",
    badgeClass: "border-zinc-900 bg-zinc-900 text-white",
    Icon: Activity,
  },
  upcoming: {
    label: "Akan Datang",
    badgeClass: "border-zinc-200 bg-zinc-100 text-zinc-700",
    Icon: CalendarClock,
  },
};

const ALIGNMENT_META: Record<
  ScheduleAlignment,
  {
    label: string;
    className: string;
    Icon: typeof CheckCircle2;
  }
> = {
  ahead: {
    label: "Lebih Cepat",
    className: "text-emerald-700",
    Icon: TrendingUp,
  },
  on_track: {
    label: "Sesuai Jadwal",
    className: "text-foreground",
    Icon: CheckCircle2,
  },
  behind: {
    label: "Tertinggal",
    className: "text-primary",
    Icon: AlertTriangle,
  },
};

export function ProjectTimeline({ milestones, isMockTimeline = true }: ProjectTimelineProps) {
  const defaultActiveId =
    milestones.find((item) => item.status === "active")?.id ?? milestones[0]?.id ?? "";

  const [selectedNavId, setSelectedNavId] = React.useState<string>(defaultActiveId);
  const [expandedIds, setExpandedIds] = React.useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const item of milestones) {
      if (item.status === "active") {
        initial[item.id] = true;
      }
    }
    return initial;
  });
  const [showComparison, setShowComparison] = React.useState(false);
  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);

  const milestoneRefs = React.useRef<Record<string, HTMLElement | null>>({});

  // Flatten all chronological photos for Lightbox navigation & Before/After comparison
  const allPhotos: LightboxPhotoItem[] = React.useMemo(() => {
    const list: LightboxPhotoItem[] = [];
    for (const milestone of milestones) {
      for (const photo of milestone.photos) {
        list.push({
          ...photo,
          milestoneTitle: milestone.title,
        });
      }
    }
    return list;
  }, [milestones]);

  const photoIndexById = React.useMemo(() => {
    const map = new Map<string, number>();
    allPhotos.forEach((photo, index) => {
      map.set(photo.id, index);
    });
    return map;
  }, [allPhotos]);

  const earliestPhoto = allPhotos[0];
  const latestPhoto = allPhotos.length >= 2 ? allPhotos[allPhotos.length - 1] : undefined;
  const canComparePhotos =
    earliestPhoto !== undefined &&
    latestPhoto !== undefined &&
    earliestPhoto.id !== latestPhoto.id;

  const handleJumpToMilestone = (milestoneId: string) => {
    setSelectedNavId(milestoneId);
    setExpandedIds((prev) => ({ ...prev, [milestoneId]: true }));
    const target = milestoneRefs.current[milestoneId];
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const toggleExpand = (milestoneId: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [milestoneId]: !prev[milestoneId],
    }));
  };

  return (
    <section aria-label="Linimasa dan dokumentasi proyek" className="space-y-6">
      {/* Section Header + Comparison Toggle */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h2 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Perjalanan &amp; Dokumentasi Proyek
          </h2>
          <p className="text-sm text-muted-foreground">
            Riwayat tahapan, capaian progres aktual vs rencana jadwal, dan bukti foto lapangan.
            {isMockTimeline && " (Data demonstrasi terstruktur)"}
          </p>
        </div>

        {canComparePhotos && (
          <Button
            type="button"
            variant={showComparison ? "dark" : "outline"}
            size="sm"
            onClick={() => setShowComparison((prev) => !prev)}
            aria-expanded={showComparison}
            className="self-start sm:self-auto"
          >
            <Columns2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{showComparison ? "Tutup Perbandingan Foto" : "Bandingkan Kondisi Awal vs Terbaru"}</span>
          </Button>
        )}
      </div>

      {/* Optional Side-by-Side Photo Comparison (Earliest vs Latest) */}
      {showComparison && earliestPhoto && latestPhoto && (
        <div className="rounded-2xl border border-border bg-muted p-4 md:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-heading text-sm font-bold text-foreground">
              Perbandingan Dokumentasi Lapangan
            </h3>
            <span className="text-xs text-muted-foreground">
              Klik foto untuk memperbesar
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              { label: "Kondisi Lebih Awal", item: earliestPhoto },
              { label: "Kondisi Terbaru", item: latestPhoto },
            ].map(({ label, item }) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(photoIndexById.get(item.id) ?? 0)}
                className="group overflow-hidden rounded-2xl border border-border bg-card text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                  <Image
                    src={item.url}
                    alt={item.caption}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-surface-dark/85 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                    {label} · {item.date}
                  </span>
                </div>
                <div className="p-3.5">
                  <p className="text-xs font-semibold text-foreground">{item.milestoneTitle}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Historical Progress Visualization */}
      <TimelineProgressChart milestones={milestones} />

      {/* Compact Milestone Navigator */}
      <div className="sticky top-16 z-30 -mx-4 border-y border-border/80 bg-background/95 px-4 py-2.5 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:px-3">
        <nav
          aria-label="Navigasi tahapan proyek"
          className="flex items-center gap-2 overflow-x-auto pb-0.5"
        >
          {milestones.map((milestone, index) => {
            const meta = STATUS_META[milestone.status];
            const StatusIcon = meta.Icon;
            const isSelected = selectedNavId === milestone.id;

            return (
              <button
                key={milestone.id}
                type="button"
                onClick={() => handleJumpToMilestone(milestone.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "border-foreground bg-foreground text-background"
                    : milestone.status === "active"
                      ? "border-primary/40 bg-card text-foreground hover:bg-muted"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                <StatusIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="font-mono text-[11px] opacity-75 tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="max-w-[160px] truncate">{milestone.stageLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Chronological Milestones & Updates */}
      <div className="relative space-y-4">
        {milestones.map((milestone, index) => {
          const statusMeta = STATUS_META[milestone.status];
          const StatusIcon = statusMeta.Icon;
          const isExpanded = Boolean(expandedIds[milestone.id]);
          const isMajor = milestone.importance === "major";
          const isActive = milestone.status === "active";
          const isUpcoming = milestone.status === "upcoming";
          const alignmentMeta = milestone.scheduleAlignment
            ? ALIGNMENT_META[milestone.scheduleAlignment]
            : null;
          const AlignmentIcon = alignmentMeta?.Icon;

          const hasExpandableContent =
            milestone.description !== milestone.summary ||
            Boolean(milestone.notes) ||
            milestone.photos.length > 1 ||
            Boolean(milestone.documents && milestone.documents.length > 0);

          const progressGap =
            milestone.actualProgress !== null && milestone.targetProgress !== null
              ? milestone.actualProgress - milestone.targetProgress
              : null;

          return (
            <article
              key={milestone.id}
              ref={(element) => {
                milestoneRefs.current[milestone.id] = element;
              }}
              aria-label={`${milestone.stageLabel}: ${milestone.title}`}
              className={cn(
                "rounded-2xl border transition-colors",
                isActive
                  ? "border-primary/45 bg-card ring-1 ring-primary/15"
                  : isUpcoming
                    ? "border-dashed border-border bg-muted/40"
                    : isMajor
                      ? "border-border bg-card"
                      : "border-border/80 bg-muted/35",
                isMajor ? "p-5 md:p-6" : "p-4 md:p-5"
              )}
            >
              {/* Top Meta Row: Stage + Step Number + Date + Status */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                    <span className="font-mono tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>·</span>
                    <span>{milestone.stageLabel}</span>
                  </span>

                  {!isMajor && (
                    <span className="text-[11px] font-medium text-muted-foreground">
                      Pembaruan Lapangan
                    </span>
                  )}

                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {milestone.dateLabel}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {milestone.progressDelta !== undefined &&
                    milestone.progressDelta !== null &&
                    milestone.progressDelta > 0 && (
                      <span className="rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[11px] font-semibold text-foreground tabular-nums">
                        +{milestone.progressDelta}%
                      </span>
                    )}

                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                      statusMeta.badgeClass
                    )}
                  >
                    <StatusIcon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>{statusMeta.label}</span>
                  </span>
                </div>
              </div>

              {/* Title & Summary */}
              <div className={cn("mt-3 space-y-1.5", isMajor ? "max-w-3xl" : "max-w-4xl")}>
                <h3
                  className={cn(
                    "font-heading font-bold text-foreground",
                    isMajor ? "text-lg sm:text-xl" : "text-base"
                  )}
                >
                  {milestone.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {milestone.summary}
                </p>
              </div>

              {/* Integrated Progress Comparison Strip (when progress data exists) */}
              {(milestone.actualProgress !== null || milestone.targetProgress !== null) && (
                <div className="mt-4 rounded-xl bg-muted/70 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
                      {milestone.actualProgress !== null && (
                        <span className="text-muted-foreground">
                          Progres Aktual:{" "}
                          <span className="font-mono font-bold text-foreground">
                            {milestone.actualProgress}%
                          </span>
                        </span>
                      )}
                      {milestone.targetProgress !== null && (
                        <span className="text-muted-foreground">
                          Target Jadwal:{" "}
                          <span className="font-mono font-semibold text-foreground">
                            {milestone.targetProgress}%
                          </span>
                        </span>
                      )}
                      {progressGap !== null && (
                        <span
                          className={cn(
                            "font-mono font-semibold",
                            progressGap <= -15
                              ? "text-primary"
                              : progressGap >= 0
                                ? "text-emerald-700"
                                : "text-foreground"
                          )}
                        >
                          ({progressGap > 0 ? `+${progressGap}%` : `${progressGap}%`})
                        </span>
                      )}
                    </div>

                    {alignmentMeta && AlignmentIcon && (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 text-xs font-semibold",
                          alignmentMeta.className
                        )}
                      >
                        <AlignmentIcon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>{alignmentMeta.label}</span>
                      </span>
                    )}
                  </div>

                  {milestone.actualProgress !== null && (
                    <div className="relative mt-2 h-1.5 w-full rounded-full bg-background">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          progressGap !== null && progressGap <= -15
                            ? "bg-primary"
                            : milestone.actualProgress >= 100
                              ? "bg-emerald-600"
                              : "bg-foreground"
                        )}
                        style={{ width: `${Math.min(100, Math.max(0, milestone.actualProgress))}%` }}
                      />
                      {milestone.targetProgress !== null &&
                        milestone.targetProgress > 0 &&
                        milestone.targetProgress < 100 && (
                          <span
                            className="absolute -top-0.5 h-2.5 w-0.5 rounded-full bg-foreground/70"
                            style={{ left: `${milestone.targetProgress}%` }}
                            title={`Target jadwal: ${milestone.targetProgress}%`}
                            aria-hidden="true"
                          />
                        )}
                    </div>
                  )}
                </div>
              )}

              {/* Primary Photo Preview (shown at a glance when available) */}
              {milestone.photos.length > 0 && (
                <div
                  className={cn(
                    "mt-4 grid gap-3",
                    isExpanded && milestone.photos.length > 1
                      ? "grid-cols-1 sm:grid-cols-2"
                      : "grid-cols-1 sm:max-w-md"
                  )}
                >
                  {(isExpanded ? milestone.photos : milestone.photos.slice(0, 1)).map((photo) => {
                    const globalIndex = photoIndexById.get(photo.id) ?? 0;

                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setLightboxIndex(globalIndex)}
                        className="group overflow-hidden rounded-2xl border border-border bg-card text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                          <Image
                            src={photo.url}
                            alt={photo.caption}
                            fill
                            sizes="(max-width: 640px) 100vw, 448px"
                            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                          />
                          <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-surface-dark/80 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                            <Expand className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                            <span>Perbesar</span>
                          </span>
                        </div>
                        <div className="p-3">
                          <p className="text-[11px] font-medium text-muted-foreground">
                            {photo.date}
                            {photo.phaseLabel ? ` · ${photo.phaseLabel}` : ""}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-xs font-medium text-foreground">
                            {photo.caption}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Expandable Details Section */}
              {isExpanded && (
                <div className="mt-4 space-y-3 border-t border-border/70 pt-4">
                  <p className="text-sm leading-relaxed text-foreground">
                    {milestone.description}
                  </p>

                  {milestone.notes && (
                    <div className="rounded-xl border border-border bg-muted/60 px-3.5 py-2.5">
                      <p className="text-xs font-bold text-foreground">Catatan Lapangan</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        {milestone.notes}
                      </p>
                    </div>
                  )}

                  {milestone.documents && milestone.documents.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-foreground">Dokumen Pendukung</p>
                      <div className="flex flex-wrap gap-2">
                        {milestone.documents.map((doc) => (
                          <span
                            key={doc.id}
                            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground"
                          >
                            <FileText
                              className="h-3.5 w-3.5 text-primary"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <span>{doc.title}</span>
                            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                              {doc.fileType} · {doc.sizeLabel}
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Expand / Collapse Trigger */}
              {hasExpandableContent && (
                <div className="mt-3 flex items-center justify-between pt-1">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleExpand(milestone.id)}
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>Sembunyikan detail</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>
                          Lihat detail lengkap
                          {milestone.photos.length > 1
                            ? ` (+${milestone.photos.length - 1} foto)`
                            : ""}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Photo Lightbox */}
      <TimelinePhotoLightbox
        photos={allPhotos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={(index) => setLightboxIndex(index)}
      />
    </section>
  );
}
