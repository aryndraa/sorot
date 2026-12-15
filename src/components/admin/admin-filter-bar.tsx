"use client";

import type { ReactNode } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface AdminFilterBarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  children?: ReactNode;
  className?: string;
}

export function AdminFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  children,
  className,
}: AdminFilterBarProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-3 lg:flex-row lg:items-center",
        className
      )}
    >
      <div className="relative min-w-0 flex-1 lg:min-w-[220px]">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <Input
          type="search"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="h-9 rounded-xl border-input bg-background pl-9 text-xs font-medium focus-visible:ring-1 focus-visible:ring-ring/40 focus-visible:ring-offset-0"
        />
      </div>

      {children ? (
        <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
          {children}
        </div>
      ) : null}
    </div>
  );
}
