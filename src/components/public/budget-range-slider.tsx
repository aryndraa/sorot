"use client";

import * as React from "react";
import { ChevronDown, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrencyCompact } from "@/lib/helpers/format-currency";
import { Button } from "@/components/ui/button";

interface BudgetRangeSliderProps {
  minBound: number;
  maxBound: number;
  step: number;
  minValue: number | null;
  maxValue: number | null;
  onChange: (next: { minBudget: number | null; maxBudget: number | null }) => void;
  idPrefix?: string;
}

export function BudgetRangeSlider({
  minBound,
  maxBound,
  step,
  minValue,
  maxValue,
  onChange,
  idPrefix = "budget-slider",
}: BudgetRangeSliderProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const safeMaxBound = Math.max(maxBound, step);
  const currentMin =
    minValue !== null ? Math.min(Math.max(minValue, minBound), safeMaxBound) : minBound;
  const currentMax =
    maxValue !== null ? Math.min(Math.max(maxValue, currentMin), safeMaxBound) : safeMaxBound;

  const span = Math.max(safeMaxBound - minBound, 1);
  const minPercent = ((currentMin - minBound) / span) * 100;
  const maxPercent = ((currentMax - minBound) / span) * 100;
  const isFiltered = currentMin > minBound || currentMax < safeMaxBound;

  React.useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleMinChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = Number(event.target.value);
    const clampedMin = Math.min(raw, currentMax);
    onChange({
      minBudget: clampedMin <= minBound ? null : clampedMin,
      maxBudget: currentMax >= safeMaxBound ? null : currentMax,
    });
  };

  const handleMaxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = Number(event.target.value);
    const clampedMax = Math.max(raw, currentMin);
    onChange({
      minBudget: currentMin <= minBound ? null : currentMin,
      maxBudget: clampedMax >= safeMaxBound ? null : clampedMax,
    });
  };

  const handleReset = () => {
    onChange({ minBudget: null, maxBudget: null });
  };

  const triggerLabel = isFiltered
    ? `${formatCurrencyCompact(currentMin)} – ${formatCurrencyCompact(currentMax)}`
    : "Semua Anggaran";

  return (
    <div ref={containerRef} className="relative">
      {/* Select-consistent Trigger */}
      <button
        type="button"
        id={`${idPrefix}-trigger`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label="Filter pagu anggaran"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "flex h-9 w-full items-center justify-between gap-2 rounded-xl border bg-card px-3 text-left text-xs font-medium text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isOpen
            ? "border-foreground/50 ring-2 ring-ring/20"
            : isFiltered
              ? "border-foreground/40"
              : "border-border hover:border-foreground/30"
        )}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          {isFiltered && (
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
          )}
          <span className={cn("truncate", isFiltered && "font-mono tabular-nums")}>
            {triggerLabel}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150",
            isOpen && "rotate-180 text-foreground"
          )}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      {/* Editorial Popover Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Pengaturan rentang pagu anggaran"
          className="absolute top-full right-0 z-50 mt-2 w-72 rounded-2xl border border-border bg-card p-4 shadow-md sm:w-80"
        >
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-heading text-xs font-bold text-foreground">
                Rentang Pagu Anggaran
              </p>
              <span className="text-[11px] font-medium text-muted-foreground">
                Geser untuk atur
              </span>
            </div>

            {/* Min / Max Summary Tiles */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-muted px-3 py-2">
                <p className="text-[11px] font-medium text-muted-foreground">Minimum</p>
                <p className="mt-0.5 font-mono text-xs font-bold text-foreground tabular-nums">
                  {formatCurrencyCompact(currentMin)}
                </p>
              </div>
              <div className="rounded-xl bg-muted px-3 py-2">
                <p className="text-[11px] font-medium text-muted-foreground">Maksimum</p>
                <p className="mt-0.5 font-mono text-xs font-bold text-foreground tabular-nums">
                  {formatCurrencyCompact(currentMax)}
                </p>
              </div>
            </div>

            {/* Progress Bar Track & Dual Handles */}
            <div className="pt-1">
              <div className="relative flex h-5 items-center">
                <div className="h-1.5 w-full rounded-full bg-muted" />

                <div
                  className="pointer-events-none absolute h-1.5 rounded-full bg-foreground transition-[left,width] duration-75"
                  style={{
                    left: `${minPercent}%`,
                    width: `${Math.max(maxPercent - minPercent, 0)}%`,
                  }}
                />

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-foreground bg-card shadow-xs"
                  style={{ left: `${minPercent}%` }}
                />

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-foreground bg-card shadow-xs"
                  style={{ left: `${maxPercent}%` }}
                />

                <input
                  id={`${idPrefix}-min`}
                  type="range"
                  min={minBound}
                  max={safeMaxBound}
                  step={step}
                  value={currentMin}
                  onChange={handleMinChange}
                  aria-label="Batas minimum pagu anggaran"
                  className="pointer-events-none absolute inset-0 z-20 h-full w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:opacity-0 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:opacity-0"
                />

                <input
                  id={`${idPrefix}-max`}
                  type="range"
                  min={minBound}
                  max={safeMaxBound}
                  step={step}
                  value={currentMax}
                  onChange={handleMaxChange}
                  aria-label="Batas maksimum pagu anggaran"
                  className="pointer-events-none absolute inset-0 z-30 h-full w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:opacity-0 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:opacity-0"
                />
              </div>

              <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-muted-foreground tabular-nums">
                <span>{formatCurrencyCompact(minBound)}</span>
                <span>{formatCurrencyCompact(safeMaxBound)}</span>
              </div>
            </div>

            {/* Consistent Footer Actions */}
            <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
                disabled={!isFiltered}
                className="h-8 gap-1.5 px-3 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Atur Ulang</span>
              </Button>

              <Button
                type="button"
                variant="dark"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="h-8 px-4 text-xs"
              >
                Terapkan
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
