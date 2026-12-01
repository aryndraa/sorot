"use client";

import * as React from "react";
import Image from "next/image";
import {
  Activity,
  CalendarClock,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TimelineEventModal } from "@/components/public/projects/timeline/timeline-event-modal";
import { TimelineProgressChart } from "@/components/public/projects/timeline/timeline-progress-chart";
import type { MilestoneStatus, ProjectTimelineMilestone } from "@/types/project.types";

interface ProjectTimelineProps {
  milestones: ProjectTimelineMilestone[];
  isMockTimeline?: boolean;
}

const STATUS_META: Record<
  MilestoneStatus,
  {
    label: string;
    badgeClass: string;
    nodeClass: string;
    Icon: typeof CheckCircle2;
  }
> = {
  completed: {
    label: "Selesai",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    nodeClass: "border-emerald-600 bg-emerald-50 text-emerald-700",
    Icon: CheckCircle2,
  },
  active: {
    label: "Berlangsung",
    badgeClass: "border-zinc-900 bg-zinc-900 text-white",
    nodeClass: "border-primary bg-primary text-white ring-4 ring-primary/15",
    Icon: Activity,
  },
  upcoming: {
    label: "Akan Datang",
    badgeClass: "border-zinc-200 bg-zinc-100 text-zinc-700",
    nodeClass: "border-border bg-card text-muted-foreground",
    Icon: CalendarClock,
  },
};

function formatCompactVariance(actual: number, target: number): {
  text: string;
  toneClass: string;
} {
  const diff = Math.round((actual - target) * 10) / 10;
  const absDiff = Math.abs(diff).toLocaleString("id-ID", { maximumFractionDigits: 1 });

  if (diff > 0) {
    return {
      text: `${absDiff} poin di atas target`,
      toneClass: "text-emerald-700",
    };
  }
  if (diff < 0) {
    return {
      text: `${absDiff} poin di bawah target`,
      toneClass: diff <= -15 ? "text-primary" : "text-muted-foreground",
    };
  }
  return {
    text: "Sesuai target progres",
    toneClass: "text-emerald-700",
  };
}

export function ProjectTimeline({ milestones, isMockTimeline = true }: ProjectTimelineProps) {
  const [selectedEventId, setSelectedEventId] = React.useState<string | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);

  const scrollTrack = (direction: "left" | "right") => {
    const container = trackRef.current;
    if (!container) return;
    const distance = direction === "left" ? -320 : 320;
    container.scrollBy({ left: distance, behavior: "smooth" });
  };

  return (
    <section aria-label="Linimasa dan dokumentasi proyek" className="space-y-6">
      {/* Header + Desktop Scroll Controls */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h2 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Perjalanan &amp; Dokumentasi Proyek
          </h2>
          <p className="text-sm text-muted-foreground">
            Klik setiap titik tahapan untuk membuka uraian lengkap, galeri foto, dan dokumen
            pendukung.
            {isMockTimeline && " (Data demonstrasi terstruktur)"}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="text-[11px] font-medium text-muted-foreground sm:hidden">
            Geser ke samping untuk melihat tahapan →
          </span>
          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => scrollTrack("left")}
              aria-label="Geser linimasa ke kiri"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack("right")}
              aria-label="Geser linimasa ke kanan"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Historical Progress Visualization (Placed above Timeline) */}
      <TimelineProgressChart milestones={milestones} />

      {/* Compact Horizontal Timeline */}
      <div className="rounded-3xl bg-muted/60 p-4 sm:p-5">
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 scroll-smooth"
        >
          {milestones.map((milestone, index) => {
            const statusMeta = STATUS_META[milestone.status];
            const StatusIcon = statusMeta.Icon;
            const coverPhoto = milestone.photos[0];
            const isActive = milestone.status === "active";
            const isUpcoming = milestone.status === "upcoming";
            const hasLast = index === milestones.length - 1;

            const variance =
              milestone.actualProgress !== null && milestone.targetProgress !== null
                ? formatCompactVariance(milestone.actualProgress, milestone.targetProgress)
                : null;

            return (
              <div
                key={milestone.id}
                className="relative flex w-[228px] shrink-0 snap-start flex-col sm:w-[244px]"
              >
                {/* Horizontal Connector Line + Status Marker */}
                <div className="relative mb-3 flex items-center">
                  <span
                    className={cn(
                      "relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border",
                      statusMeta.nodeClass
                    )}
                    aria-hidden="true"
                  >
                    <StatusIcon className="h-3.5 w-3.5" strokeWidth={2} />
                  </span>
                  <span className="relative z-10 ml-2 rounded-full border border-border/70 bg-card px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
                    {milestone.dateLabel}
                  </span>
                  {!hasLast && (
                    <span
                      className="absolute top-3.5 left-7 -right-4 z-0 h-px bg-border"
                      aria-hidden="true"
                    />
                  )}
                </div>

                {/* Compact Clickable Event Card */}
                <button
                  type="button"
                  onClick={() => setSelectedEventId(milestone.id)}
                  className={cn(
                    "group flex flex-1 flex-col overflow-hidden rounded-2xl border text-left transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "border-primary/45 bg-card ring-1 ring-primary/15"
                      : isUpcoming
                        ? "border-dashed border-border bg-card/70"
                        : "border-border bg-card"
                  )}
                >
                  {/* Thumbnail Photo Preview */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                    {coverPhoto ? (
                      <>
                        <Image
                          src={coverPhoto.url}
                          alt={coverPhoto.caption}
                          fill
                          sizes="244px"
                          className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                        />
                        {milestone.photos.length > 1 && (
                          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-surface-dark/80 px-2 py-0.5 font-mono text-[10px] font-medium text-white backdrop-blur-sm">
                            <Camera className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                            {milestone.photos.length}
                          </span>
                        )}
                      </>
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1 px-3 text-center text-muted-foreground">
                        <StatusIcon className="h-5 w-5 opacity-60" strokeWidth={1.5} aria-hidden="true" />
                        <span className="text-[11px] font-medium">
                          {isUpcoming ? "Tahap mendatang" : "Catatan progres"}
                        </span>
                      </div>
                    )}

                    <span
                      className={cn(
                        "absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium shadow-sm backdrop-blur-sm",
                        statusMeta.badgeClass
                      )}
                    >
                      <StatusIcon className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                      <span>{statusMeta.label}</span>
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5">
                    <div className="space-y-1">
                      <p className="text-[11px] font-medium text-muted-foreground">
                        {milestone.stageLabel}
                      </p>
                      <h3 className="line-clamp-2 font-heading text-sm font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                        {milestone.title}
                      </h3>
                    </div>

                    <div className="space-y-1 border-t border-border/70 pt-2">
                      {milestone.actualProgress !== null ? (
                        <div className="flex items-baseline justify-between gap-2 text-[11px] tabular-nums">
                          <span className="text-muted-foreground">Progres aktual</span>
                          <span className="font-mono font-bold text-foreground">
                            {milestone.actualProgress}%
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-baseline justify-between gap-2 text-[11px] tabular-nums">
                          <span className="text-muted-foreground">Target tahap</span>
                          <span className="font-mono font-semibold text-foreground">
                            {milestone.targetProgress ?? 100}%
                          </span>
                        </div>
                      )}

                      {variance ? (
                        <p className={cn("text-[11px] font-medium", variance.toneClass)}>
                          {variance.text}
                        </p>
                      ) : (
                        <p className="text-[11px] text-muted-foreground">
                          Klik untuk detail rencana
                        </p>
                      )}

                      {milestone.documents && milestone.documents.length > 0 && (
                        <p className="inline-flex items-center gap-1 pt-0.5 text-[10px] font-medium text-muted-foreground">
                          <FileText className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                          <span>{milestone.documents.length} dokumen pendukung</span>
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Event Full Documentation Modal */}
      <TimelineEventModal
        key={selectedEventId ?? "closed"}
        milestones={milestones}
        selectedId={selectedEventId}
        onClose={() => setSelectedEventId(null)}
        onSelectId={(id) => setSelectedEventId(id)}
      />
    </section>
  );
}
