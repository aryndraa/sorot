"use client";

import * as React from "react";
import {
  addMonths,
  addYears,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isSameDay,
  startOfDay,
  startOfMonth,
  subMonths,
  subYears,
} from "date-fns";
import { id as idLocale } from "date-fns/locale";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const WEEKDAY_HEADERS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"] as const;

function parseIsoDate(value: string): Date | null {
  if (!value) return null;
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export interface DatePickerProps {
  id?: string;
  value: string;
  onChange: (nextIsoDate: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  size?: "sm" | "default";
  allowClear?: boolean;
  hasError?: boolean;
  className?: string;
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = "Pilih tanggal...",
  ariaLabel,
  size = "default",
  allowClear = false,
  hasError = false,
  className,
}: DatePickerProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const selectedDate = React.useMemo(() => parseIsoDate(value), [value]);
  const [isOpen, setIsOpen] = React.useState(false);
  const [viewMonth, setViewMonth] = React.useState<Date>(
    () => selectedDate ?? new Date()
  );

  const today = React.useMemo(() => startOfDay(new Date()), []);

  React.useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const leadingEmptyDays = getDay(monthStart);

  const handleSelectDay = (day: Date) => {
    onChange(format(day, "yyyy-MM-dd"));
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <div className="relative flex items-center">
        <button
          id={id}
          type="button"
          aria-label={ariaLabel ?? placeholder}
          onClick={() => {
            if (!isOpen) {
              setViewMonth(selectedDate ?? new Date());
            }
            setIsOpen((prev) => !prev);
          }}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          className={cn(
            "flex w-full items-center justify-between gap-2 rounded-xl border bg-background text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
            size === "sm" ? "h-9 px-3 text-xs" : "h-10 px-3.5 text-sm",
            isOpen
              ? "border-foreground/40 bg-background"
              : "border-input hover:border-foreground/30 hover:bg-secondary/40",
            value ? "font-medium text-foreground" : "text-muted-foreground",
            allowClear && value && "pr-8",
            hasError && "border-primary focus-visible:ring-primary/40"
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <CalendarIcon
              className={cn(
                "shrink-0 text-zinc-500",
                size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"
              )}
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="truncate">
              {selectedDate
                ? format(selectedDate, size === "sm" ? "d MMM yyyy" : "d MMMM yyyy", {
                    locale: idLocale,
                  })
                : placeholder}
            </span>
          </span>
        </button>

        {allowClear && value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Hapus tanggal"
            className="absolute right-2 flex h-5 w-5 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Pilih tanggal"
          className="absolute left-0 z-50 mt-2 w-[292px] rounded-2xl border border-border bg-card p-3.5 shadow-xl sm:w-[304px]"
        >
          {/* Year & Month Navigation */}
          <div className="mb-3 flex items-center justify-between gap-1">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setViewMonth((prev) => subYears(prev, 1))}
                aria-label="Tahun sebelumnya"
                title="Tahun sebelumnya"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-secondary"
              >
                <ChevronsLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMonth((prev) => subMonths(prev, 1))}
                aria-label="Bulan sebelumnya"
                title="Bulan sebelumnya"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-secondary"
              >
                <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <span className="text-xs font-bold text-foreground">
              {format(viewMonth, "MMMM yyyy", { locale: idLocale })}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setViewMonth((prev) => addMonths(prev, 1))}
                aria-label="Bulan berikutnya"
                title="Bulan berikutnya"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-secondary"
              >
                <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMonth((prev) => addYears(prev, 1))}
                aria-label="Tahun berikutnya"
                title="Tahun berikutnya"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-secondary"
              >
                <ChevronsRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="mb-1 grid grid-cols-7 gap-1 text-center">
            {WEEKDAY_HEADERS.map((dayName) => (
              <span
                key={dayName}
                className="py-1 text-[11px] font-semibold text-zinc-500"
              >
                {dayName}
              </span>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: leadingEmptyDays }).map((_, idx) => (
              <span key={`empty-${idx}`} className="h-8 w-full" aria-hidden="true" />
            ))}

            {daysInMonth.map((day) => {
              const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;
              const isToday = isSameDay(day, today);

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => handleSelectDay(day)}
                  className={cn(
                    "flex h-8 w-full items-center justify-center rounded-lg font-mono text-xs tabular-nums transition-colors",
                    isSelected
                      ? "bg-foreground font-bold text-background"
                      : isToday
                        ? "border border-primary/40 bg-primary/10 font-bold text-primary hover:bg-primary/15"
                        : "text-foreground hover:bg-secondary"
                  )}
                >
                  {format(day, "d")}
                </button>
              );
            })}
          </div>

          {/* Footer Shortcuts */}
          <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 text-[11px]">
            <button
              type="button"
              onClick={() => handleSelectDay(today)}
              className="font-semibold text-primary hover:underline"
            >
              Hari Ini ({format(today, "d MMM yyyy", { locale: idLocale })})
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="font-medium text-zinc-500 hover:text-foreground"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
