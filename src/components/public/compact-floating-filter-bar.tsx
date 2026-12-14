"use client";

import * as React from "react";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface CompactFloatingFilterBarProps {
  /** Ref to the main in-flow filter section to observe visibility. */
  targetRef: React.RefObject<HTMLElement | null>;
  query: string;
  onQueryChange: (nextQuery: string) => void;
  searchPlaceholder: string;
  searchAriaLabel: string;
  activeFilterCount: number;
  hasAnyFilter: boolean;
  onResetFilters: () => void;
  summaryText: React.ReactNode;
  renderPopoverFilters: () => React.ReactNode;
}

/**
 * Compact floating search + filter bar that smoothly appears at the top of the viewport
 * when the main filter section scrolls out of view, sharing 100% of the parent's filter state.
 */
export function CompactFloatingFilterBar({
  targetRef,
  query,
  onQueryChange,
  searchPlaceholder,
  searchAriaLabel,
  activeFilterCount,
  hasAnyFilter,
  onResetFilters,
  summaryText,
  renderPopoverFilters,
}: CompactFloatingFilterBarProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isFloating, setIsFloating] = React.useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        const scrolledPastTop = !entry.isIntersecting && entry.boundingClientRect.top < 72;
        setIsFloating(scrolledPastTop);
        if (!scrolledPastTop) {
          setIsPopoverOpen(false);
        }
      },
      {
        rootMargin: "-72px 0px 0px 0px",
        threshold: 0,
      }
    );

    observer.observe(target);
    return () => {
      observer.disconnect();
    };
  }, [targetRef]);

  React.useEffect(() => {
    if (!isPopoverOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsPopoverOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsPopoverOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPopoverOpen]);

  return (
    <AnimatePresence>
      {isFloating && (
        <motion.div
          initial={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 0, y: -14, scale: 0.98 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 0, y: -12, scale: 0.98 }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.22, ease: [0.16, 1, 0.3, 1] }
          }
          className="pointer-events-none fixed inset-x-0 top-[4.5rem] z-40 px-4 sm:px-6"
        >
          <div ref={containerRef} className="mx-auto max-w-xl space-y-2">
            {/* Compact Pill Bar */}
            <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-border bg-card/95 p-1.5 shadow-lg backdrop-blur-md">
              <div className="relative min-w-0 flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => onQueryChange(event.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchAriaLabel}
                  className="h-9 w-full rounded-xl bg-transparent pr-8 pl-9 text-xs font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none sm:text-sm"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => onQueryChange("")}
                    aria-label="Hapus kata kunci pencarian"
                    className="absolute top-1/2 right-1.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsPopoverOpen((prev) => !prev)}
                aria-expanded={isPopoverOpen}
                aria-label="Buka panel filter"
                className={cn(
                  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isPopoverOpen || activeFilterCount > 0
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

            {/* Expandable Filter Popover */}
            <AnimatePresence>
              {isPopoverOpen && (
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: -6, scale: 0.99 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: -6, scale: 0.99 }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { duration: 0.16, ease: [0.16, 1, 0.3, 1] }
                  }
                  className="pointer-events-auto space-y-3 rounded-2xl border border-border bg-card/95 p-3.5 shadow-xl backdrop-blur-md"
                >
                  {renderPopoverFilters()}

                  <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-[11px] text-muted-foreground">
                    <span className="tabular-nums">{summaryText}</span>
                    {hasAnyFilter && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onResetFilters}
                        className="h-7 gap-1 px-2 text-[11px]"
                      >
                        <RotateCcw className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                        <span>Reset</span>
                      </Button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
