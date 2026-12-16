"use client";

import * as React from "react";
import Image from "next/image";
import {
  Activity,
  AlertTriangle,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  TrendingUp,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { downloadProjectDocument } from "@/components/public/projects/documents/project-documents-helper";
import type { MilestoneStatus, ProjectTimelineMilestone } from "@/types/project.types";

interface TimelineEventModalProps {
  milestones: ProjectTimelineMilestone[];
  selectedId: string | null;
  onClose: () => void;
  onSelectId: (id: string) => void;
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

function getVarianceExplanation(actual: number, target: number): {
  headline: string;
  detail: string;
  toneClass: string;
  Icon: typeof CheckCircle2;
} {
  const diff = Math.round((actual - target) * 10) / 10;
  const absDiff = Math.abs(diff).toLocaleString("id-ID", { maximumFractionDigits: 1 });

  if (diff > 0) {
    return {
      headline: "Di atas target progres",
      detail: `Capaian pekerjaan fisik berada ${absDiff} poin persentase di atas target progres jadwal pada tanggal laporan ini.`,
      toneClass: "text-emerald-700",
      Icon: TrendingUp,
    };
  }
  if (diff < 0) {
    return {
      headline: diff <= -15 ? "Di bawah target progres (Perlu perhatian)" : "Sedikit di bawah target progres",
      detail: `Capaian pekerjaan fisik berada ${absDiff} poin persentase di bawah target progres jadwal pada tanggal laporan ini.`,
      toneClass: diff <= -15 ? "text-primary" : "text-foreground",
      Icon: AlertTriangle,
    };
  }
  return {
    headline: "Sesuai target progres",
    detail: "Capaian pekerjaan fisik tepat sesuai target progres jadwal pada tanggal laporan ini.",
    toneClass: "text-emerald-700",
    Icon: CheckCircle2,
  };
}

export function TimelineEventModal({
  milestones,
  selectedId,
  onClose,
  onSelectId,
}: TimelineEventModalProps) {
  const selectedIndex = milestones.findIndex((item) => item.id === selectedId);
  const event = selectedIndex >= 0 ? milestones[selectedIndex] : undefined;

  const [activePhotoIndex, setActivePhotoIndex] = React.useState(0);
  const [selectedDocNotice, setSelectedDocNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!event) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [event, onClose]);

  if (!event) return null;

  const statusMeta = STATUS_META[event.status];
  const StatusIcon = statusMeta.Icon;
  const photos = event.photos;
  const currentPhoto = photos[activePhotoIndex] ?? photos[0];

  const hasProgress = event.actualProgress !== null || event.targetProgress !== null;
  const variance =
    event.actualProgress !== null && event.targetProgress !== null
      ? getVarianceExplanation(event.actualProgress, event.targetProgress)
      : null;
  const VarianceIcon = variance?.Icon;

  const prevEvent = selectedIndex > 0 ? milestones[selectedIndex - 1] : undefined;
  const nextEvent =
    selectedIndex < milestones.length - 1 ? milestones[selectedIndex + 1] : undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detail dokumentasi: ${event.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dark/80 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                {event.stageLabel}
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                  statusMeta.badgeClass
                )}
              >
                <StatusIcon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{statusMeta.label}</span>
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground tabular-nums">
                <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                {event.dateLabel}
              </span>
            </div>

            <h3 className="font-heading text-lg font-bold text-foreground sm:text-xl">
              {event.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail tahapan"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Larger Photo Gallery */}
          {photos.length > 0 && currentPhoto && (
            <div className="space-y-2.5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-muted">
                <Image
                  src={currentPhoto.url}
                  alt={currentPhoto.caption}
                  fill
                  sizes="(max-width: 768px) 100vw, 720px"
                  className="object-cover"
                />
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhotoIndex((prev) => (prev - 1 + photos.length) % photos.length)
                      }
                      aria-label="Foto sebelumnya"
                      className="absolute top-1/2 left-3 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-md transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePhotoIndex((prev) => (prev + 1) % photos.length)}
                      aria-label="Foto berikutnya"
                      className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-md transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                    <span className="absolute right-3 bottom-3 rounded-full bg-surface-dark/80 px-2.5 py-0.5 font-mono text-[11px] font-medium text-white tabular-nums backdrop-blur-sm">
                      {activePhotoIndex + 1} / {photos.length}
                    </span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <p className="font-medium text-foreground">{currentPhoto.caption}</p>
                <span className="shrink-0 text-muted-foreground">
                  {currentPhoto.date}
                  {currentPhoto.phaseLabel ? ` · ${currentPhoto.phaseLabel}` : ""}
                </span>
              </div>

              {photos.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pt-1">
                  {photos.map((photo, index) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setActivePhotoIndex(index)}
                      className={cn(
                        "relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        index === activePhotoIndex
                          ? "border-foreground ring-1 ring-foreground"
                          : "border-border opacity-70 hover:opacity-100"
                      )}
                    >
                      <Image
                        src={photo.url}
                        alt={photo.caption}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Narrative Description */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold text-foreground">Uraian Tahapan</h4>
            <p className="text-sm leading-relaxed text-muted-foreground">{event.description}</p>
          </div>

          {/* Clear Progress Transparency Block */}
          {hasProgress && (
            <div className="space-y-3 rounded-2xl bg-muted p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {event.actualProgress !== null && (
                  <div className="rounded-xl bg-card p-3">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Progres Fisik Aktual
                    </p>
                    <p className="mt-0.5 font-mono text-xl font-bold text-foreground tabular-nums">
                      {event.actualProgress}%
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      Porsi pekerjaan fisik yang telah selesai
                    </p>
                  </div>
                )}

                {event.targetProgress !== null && (
                  <div className="rounded-xl bg-card p-3">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Target Progres Jadwal
                    </p>
                    <p className="mt-0.5 font-mono text-xl font-bold text-foreground tabular-nums">
                      {event.targetProgress}%
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      Target kumulatif pada tanggal laporan
                    </p>
                  </div>
                )}
              </div>

              {variance && VarianceIcon && (
                <div className="flex items-start gap-2.5 border-t border-border/70 pt-3">
                  <VarianceIcon
                    className={cn("mt-0.5 h-4 w-4 shrink-0", variance.toneClass)}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div className="space-y-0.5 text-xs">
                    <p className={cn("font-bold", variance.toneClass)}>{variance.headline}</p>
                    <p className="leading-relaxed text-muted-foreground">{variance.detail}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Additional Notes */}
          {event.notes && (
            <div className="rounded-2xl border border-border bg-muted/50 p-4">
              <p className="text-xs font-bold text-foreground">Catatan Lapangan</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{event.notes}</p>
            </div>
          )}

          {/* Supporting Documents */}
          {event.documents && event.documents.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-foreground">Dokumen Pendukung</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {event.documents.map((doc) => {
                  const docUrl = doc.url || doc.fileUrl;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => {
                        if (docUrl) {
                          setSelectedDocNotice(null);
                          void downloadProjectDocument(docUrl, doc.title).catch((err) => {
                            setSelectedDocNotice(
                              err instanceof Error
                                ? err.message
                                : "Gagal mengunduh dokumen pendukung."
                            );
                          });
                        } else {
                          setSelectedDocNotice(
                            `Berkas "${doc.title}" (${doc.fileType} · ${doc.sizeLabel}) belum memiliki tautan unduhan di penyimpanan.`
                          );
                        }
                      }}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-3.5 py-2.5 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <FileText
                          className="h-4 w-4 shrink-0 text-primary"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span className="truncate text-xs font-medium text-foreground">
                          {doc.title}
                        </span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                        <span>
                          {doc.fileType} · {doc.sizeLabel}
                        </span>
                        {docUrl && (
                          <Download className="h-3.5 w-3.5 text-foreground" strokeWidth={1.75} aria-hidden="true" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
              {selectedDocNotice && (
                <p className="rounded-xl bg-muted px-3 py-2 text-[11px] text-muted-foreground">
                  {selectedDocNotice}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer Event Navigation */}
        <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/40 px-5 py-3 sm:px-6">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!prevEvent}
            onClick={() => prevEvent && onSelectId(prevEvent.id)}
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Tahap Sebelumnya</span>
          </Button>

          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {selectedIndex + 1} / {milestones.length}
          </span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!nextEvent}
            onClick={() => nextEvent && onSelectId(nextEvent.id)}
          >
            <span>Tahap Berikutnya</span>
            <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
