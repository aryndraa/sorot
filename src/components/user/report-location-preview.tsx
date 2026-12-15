"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Map, MapPin, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { ReportCoordinates } from "@/types/report.types";

const ReportProjectLocationMap = dynamic(
  () =>
    import("@/components/user/report-project-location-map").then(
      (mod) => mod.ReportProjectLocationMap
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-muted p-6">
        <Skeleton className="h-4 w-44 rounded-full bg-card" />
        <Skeleton className="h-3 w-60 rounded-full bg-card" />
      </div>
    ),
  }
);

interface ReportLocationPreviewProps {
  location: string;
  projectName: string;
  projectCode: string;
  projectCoordinates?: ReportCoordinates;
  problemCoordinates?: ReportCoordinates;
}

export function ReportLocationPreview({
  location,
  projectName,
  projectCode,
  projectCoordinates,
  problemCoordinates,
}: ReportLocationPreviewProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const hasCoords = Boolean(projectCoordinates || problemCoordinates);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="group flex w-full items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-left transition-colors hover:border-foreground/30 hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex min-w-0 items-start gap-2 font-semibold text-foreground">
          <MapPin
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="text-xs leading-relaxed">{location}</span>
        </span>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
          <Map className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
          <span>Lihat Peta</span>
        </span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau lokasi masalah dan titik proyek di peta"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dark/75 p-3 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="flex w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
                  {projectCode}
                </p>
                <h3 className="font-heading text-base font-bold text-foreground sm:text-lg">
                  Lokasi Masalah &amp; Titik Proyek
                </h3>
                <p className="text-xs text-muted-foreground">{location}</p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup pratinjau peta"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {/* Interactive Map Area */}
            <div className="relative h-72 w-full bg-muted sm:h-80">
              {hasCoords ? (
                <ReportProjectLocationMap
                  projectName={projectName}
                  projectRegion={location}
                  projectCenter={projectCoordinates ?? null}
                  pinPosition={
                    problemCoordinates
                      ? {
                          latitude: problemCoordinates.latitude,
                          longitude: problemCoordinates.longitude,
                          isCustomPin: true,
                        }
                      : null
                  }
                  readOnly
                  fitBothPins
                />
              ) : (
                <div className="flex h-full items-center justify-center px-6 text-center text-xs text-muted-foreground">
                  Koordinat lokasi proyek dan titik masalah belum tersedia untuk laporan ini.
                </div>
              )}
            </div>

            {/* Legend & Coordinates Footer */}
            <div className="grid grid-cols-1 gap-3 border-t border-border bg-muted/40 px-5 py-3.5 text-xs sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <span
                  className="mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-white bg-primary shadow-xs"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-bold text-foreground">Titik Masalah Dilaporkan</p>
                  <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {problemCoordinates
                      ? `${problemCoordinates.latitude.toFixed(5)}, ${problemCoordinates.longitude.toFixed(5)}`
                      : "Koordinat belum tersedia"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span
                  className="mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-white bg-foreground shadow-xs"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="truncate font-bold text-foreground">Titik Proyek: {projectName}</p>
                  <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {projectCoordinates
                      ? `${projectCoordinates.latitude.toFixed(5)}, ${projectCoordinates.longitude.toFixed(5)}`
                      : "Koordinat belum tersedia"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
