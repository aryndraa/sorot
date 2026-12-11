"use client";

import * as React from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isAfter,
  isSameDay,
  startOfDay,
  startOfMonth,
  subMonths,
} from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

const WEEKDAY_HEADERS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"] as const;

function parseIsoDate(value: string): Date | null {
  if (!value) return null;
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

interface ReportIncidentDatePickerProps {
  id?: string;
  value: string;
  onChange: (nextIsoDate: string) => void;
  hasError?: boolean;
}

export function ReportIncidentDatePicker({
  id = "report-incident-date",
  value,
  onChange,
  hasError = false,
}: ReportIncidentDatePickerProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const selectedDate = React.useMemo(() => parseIsoDate(value), [value]);
  const [isOpen, setIsOpen] = React.useState(false);
  const [viewMonth, setViewMonth] = React.useState<Date>(() => selectedDate ?? new Date());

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

  const canGoNextMonth = !isAfter(startOfMonth(addMonths(viewMonth, 1)), startOfMonth(today));

  const handleSelectDay = (day: Date) => {
    if (isAfter(startOfDay(day), today)) return;
    onChange(format(day, "yyyy-MM-dd"));
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <button
          id={id}
          type="button"
          onClick={() => {
            if (!isOpen) {
              setViewMonth(selectedDate ?? new Date());
            }
            setIsOpen((prev) => !prev);
          }}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          className={cn(
            "flex h-10 w-full items-center justify-between gap-2 rounded-md border border-input bg-card px-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            value ? "pr-9 font-medium text-foreground" : "text-muted-foreground",
            hasError && "border-destructive focus-visible:ring-destructive"
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <CalendarIcon
              className="h-4 w-4 shrink-0 text-muted-foreground"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="truncate">
              {selectedDate
                ? format(selectedDate, "d MMMM yyyy", { locale: idLocale })
                : "Pilih tanggal kejadian..."}
            </span>
          </span>
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Hapus tanggal kejadian"
            className="absolute right-2 flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Pilih tanggal kejadian"
          className="absolute right-0 left-0 z-40 mt-2 w-full min-w-[272px] rounded-2xl border border-border bg-card p-3.5 shadow-xl sm:left-auto sm:w-[296px]"
        >
          {/* Month Navigation */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setViewMonth((prev) => subMonths(prev, 1))}
              aria-label="Bulan sebelumnya"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>

            <span className="font-heading text-xs font-bold text-foreground">
              {format(viewMonth, "MMMM yyyy", { locale: idLocale })}
            </span>

            <button
              type="button"
              disabled={!canGoNextMonth}
              onClick={() => setViewMonth((prev) => addMonths(prev, 1))}
              aria-label="Bulan berikutnya"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="mb-1 grid grid-cols-7 gap-1 text-center">
            {WEEKDAY_HEADERS.map((dayName) => (
              <span
                key={dayName}
                className="py-1 text-[11px] font-semibold text-muted-foreground"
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
              const isFuture = isAfter(startOfDay(day), today);
              const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;
              const isToday = isSameDay(day, today);

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  disabled={isFuture}
                  onClick={() => handleSelectDay(day)}
                  className={cn(
                    "flex h-8 w-full items-center justify-center rounded-lg font-mono text-xs tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isSelected
                      ? "bg-foreground font-bold text-background"
                      : isToday
                        ? "border border-primary/40 bg-primary/10 font-bold text-primary hover:bg-primary/15"
                        : "text-foreground hover:bg-muted",
                    isFuture && "pointer-events-none opacity-30"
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
              className="font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Hari Ini ({format(today, "d MMM", { locale: idLocale })})
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
