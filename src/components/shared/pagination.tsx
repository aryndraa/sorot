"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface SharedPaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  itemLabel?: string;
  onPageChange: (page: number) => void;
  className?: string;
}

export function SharedPagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  itemLabel = "data",
  onPageChange,
  className,
}: SharedPaginationProps) {
  const [draftPageInput, setDraftPageInput] = React.useState<string | null>(null);

  if (totalItems === 0 || totalPages <= 1) {
    return null;
  }

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);
  const displayedPageInput = draftPageInput ?? String(currentPage);

  const commitPageInput = () => {
    if (draftPageInput === null) return;
    const parsed = Number.parseInt(draftPageInput.trim(), 10);
    setDraftPageInput(null);
    if (!Number.isFinite(parsed) || parsed < 1) {
      return;
    }
    const clamped = Math.min(Math.max(1, parsed), totalPages);
    if (clamped !== currentPage) {
      onPageChange(clamped);
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-between gap-3 border-t border-border pt-4 text-xs sm:flex-row",
        className
      )}
    >
      <p className="font-medium text-muted-foreground tabular-nums">
        Menampilkan <span className="font-semibold text-foreground">{startItem}</span>–
        <span className="font-semibold text-foreground">{endItem}</span> dari{" "}
        <span className="font-semibold text-foreground">{totalItems}</span> {itemLabel}
      </p>

      <nav
        aria-label="Navigasi halaman"
        className="flex flex-wrap items-center justify-center gap-1.5"
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => {
            setDraftPageInput(null);
            onPageChange(currentPage - 1);
          }}
          aria-label="Halaman sebelumnya"
          className="h-8 px-3"
        >
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Back</span>
        </Button>

        {/* Active Page Badge */}
        <span
          aria-current="page"
          title="Halaman aktif saat ini"
          className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-foreground px-2.5 text-xs font-bold text-background tabular-nums"
        >
          {currentPage}
        </span>

        {/* Jump to Page Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            commitPageInput();
          }}
          className="inline-flex items-center gap-1"
        >
          <Input
            type="number"
            min={1}
            max={totalPages}
            inputMode="numeric"
            value={displayedPageInput}
            onChange={(e) => setDraftPageInput(e.target.value)}
            onBlur={commitPageInput}
            aria-label="Nomor halaman tujuan"
            className="h-8 w-21 rounded-full border-border bg-card px-2 text-center font-mono text-xs font-semibold tabular-nums"
          />
        </form>

        {/* Last Page Button */}
        <button
          type="button"
          onClick={() => {
            setDraftPageInput(null);
            onPageChange(totalPages);
          }}
          disabled={currentPage === totalPages}
          title={`Ke halaman terakhir (${totalPages})`}
          className={cn(
            "inline-flex h-8 min-w-8 items-center justify-center rounded-full border border-border bg-card px-2.5 text-xs font-semibold tabular-nums transition-colors",
            currentPage === totalPages
              ? "cursor-default opacity-50"
              : "text-foreground hover:bg-secondary"
          )}
        >
          {totalPages}
        </button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={currentPage >= totalPages}
          onClick={() => {
            setDraftPageInput(null);
            onPageChange(currentPage + 1);
          }}
          aria-label="Halaman berikutnya"
          className="h-8 px-3"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        </Button>
      </nav>
    </div>
  );
}
