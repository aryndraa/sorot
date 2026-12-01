"use client";

import * as React from "react";
import Image from "next/image";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { TimelinePhoto } from "@/types/project.types";

export interface LightboxPhotoItem extends TimelinePhoto {
  milestoneTitle: string;
}

interface TimelinePhotoLightboxProps {
  photos: LightboxPhotoItem[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export function TimelinePhotoLightbox({
  photos,
  activeIndex,
  onClose,
  onSelectIndex,
}: TimelinePhotoLightboxProps) {
  const isOpen = activeIndex !== null && photos[activeIndex] !== undefined;
  const currentPhoto = activeIndex !== null ? photos[activeIndex] : undefined;

  React.useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft") {
        onSelectIndex((activeIndex - 1 + photos.length) % photos.length);
      } else if (event.key === "ArrowRight") {
        onSelectIndex((activeIndex + 1) % photos.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, isOpen, onClose, onSelectIndex, photos.length]);

  if (!isOpen || !currentPhoto || activeIndex === null) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Dokumentasi foto: ${currentPhoto.caption}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dark/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-foreground">
              {currentPhoto.milestoneTitle}
            </p>
            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                {currentPhoto.date}
              </span>
              {currentPhoto.phaseLabel && (
                <>
                  <span>·</span>
                  <span>{currentPhoto.phaseLabel}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {activeIndex + 1} / {photos.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup galeri foto"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Image Stage */}
        <div className="relative aspect-[16/10] w-full bg-surface-dark">
          <Image
            src={currentPhoto.url}
            alt={currentPhoto.caption}
            fill
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-contain"
          />

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onSelectIndex((activeIndex - 1 + photos.length) % photos.length)}
                aria-label="Foto sebelumnya"
                className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-md transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onSelectIndex((activeIndex + 1) % photos.length)}
                aria-label="Foto berikutnya"
                className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-md transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {/* Caption Footer */}
        <div className="border-t border-border bg-card px-4 py-3.5 sm:px-6">
          <p className="text-sm font-medium text-foreground">{currentPhoto.caption}</p>
        </div>
      </div>
    </div>
  );
}
