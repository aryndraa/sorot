"use client";

import * as React from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { AlertTriangle, Loader2, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface AdminActionItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  href?: string;
  onSelect?: () => void | Promise<void>;
  variant?: "default" | "destructive";
  disabled?: boolean;
  confirmTitle?: string;
  confirmDescription?: string;
  confirmButtonLabel?: string;
}

interface AdminActionMenuProps {
  items: AdminActionItem[];
  triggerLabel?: string;
  align?: "left" | "right";
  isBusy?: boolean;
  className?: string;
}

export function AdminActionMenu({
  items,
  triggerLabel = "Menu aksi lainnya",
  align = "right",
  isBusy = false,
  className,
}: AdminActionMenuProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [confirmItem, setConfirmItem] = React.useState<AdminActionItem | null>(null);
  const [isConfirming, setIsConfirming] = React.useState(false);
  const [coords, setCoords] = React.useState<{
    top: number;
    left: number;
    openUpward: boolean;
  } | null>(null);

  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  const updatePosition = React.useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const menuWidth = 220;
    const estimatedHeight = items.length * 40 + 20;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < estimatedHeight + 16 && rect.top > estimatedHeight + 16;

    const rawLeft = align === "right" ? rect.right - menuWidth : rect.left;
    const clampedLeft = Math.max(8, Math.min(rawLeft, window.innerWidth - menuWidth - 8));

    setCoords({
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      left: clampedLeft,
      openUpward,
    });
  }, [align, items.length]);

  React.useEffect(() => {
    if (!isOpen) return;
    updatePosition();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        menuRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleScrollOrResize = () => {
      setIsOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [isOpen, updatePosition]);

  React.useEffect(() => {
    if (!confirmItem) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isConfirming) {
        setConfirmItem(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [confirmItem, isConfirming]);

  if (items.length === 0) return null;

  const standardItems = items.filter((item) => item.variant !== "destructive");
  const destructiveItems = items.filter((item) => item.variant === "destructive");

  const handleActionClick = (item: AdminActionItem) => {
    if (item.disabled || isBusy) return;
    setIsOpen(false);
    if (item.confirmTitle) {
      setConfirmItem(item);
      return;
    }
    void item.onSelect?.();
  };

  const handleConfirmExecute = async () => {
    if (!confirmItem || isConfirming) return;
    setIsConfirming(true);
    try {
      await confirmItem.onSelect?.();
      setConfirmItem(null);
    } finally {
      setIsConfirming(false);
    }
  };

  const renderMenuItem = (item: AdminActionItem) => {
    const Icon = item.icon;
    const itemClasses = cn(
      "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      item.variant === "destructive"
        ? "text-red-700 hover:bg-red-50"
        : "text-foreground hover:bg-secondary",
      (item.disabled || isBusy) && "pointer-events-none opacity-50"
    );

    if (item.href) {
      return (
        <Link
          key={item.id}
          href={item.href}
          role="menuitem"
          onClick={() => setIsOpen(false)}
          className={itemClasses}
        >
          {Icon && <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />}
          <span>{item.label}</span>
        </Link>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        role="menuitem"
        disabled={item.disabled || isBusy}
        onClick={() => handleActionClick(item)}
        className={itemClasses}
      >
        {Icon && <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />}
        <span>{item.label}</span>
      </button>
    );
  };

  return (
    <>
      <Button
        ref={triggerRef}
        type="button"
        variant="outline"
        size="icon"
        disabled={isBusy}
        aria-label={triggerLabel}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn("h-9 w-9 shrink-0", className)}
      >
        {isBusy ? (
          <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        )}
      </Button>

      {isOpen &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={triggerLabel}
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              transform: coords.openUpward ? "translateY(-100%)" : undefined,
            }}
            className="z-50 w-56 rounded-xl border border-border bg-card p-1.5 shadow-lg"
          >
            <div className="flex flex-col gap-0.5">
              {standardItems.map(renderMenuItem)}
              {standardItems.length > 0 && destructiveItems.length > 0 && (
                <div className="my-1 border-t border-border" role="separator" />
              )}
              {destructiveItems.map(renderMenuItem)}
            </div>
          </div>,
          document.body
        )}

      {confirmItem &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={confirmItem.confirmTitle}
            onClick={() => {
              if (!isConfirming) setConfirmItem(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dark/60 p-4 backdrop-blur-xs"
          >
            <div
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-xl sm:p-6"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700">
                  <AlertTriangle className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <div className="min-w-0 space-y-1.5">
                  <h3 className="text-sm font-bold text-foreground">
                    {confirmItem.confirmTitle}
                  </h3>
                  {confirmItem.confirmDescription && (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {confirmItem.confirmDescription}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isConfirming}
                  onClick={() => setConfirmItem(null)}
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={isConfirming}
                  onClick={() => void handleConfirmExecute()}
                >
                  {isConfirming && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                  )}
                  <span>
                    {isConfirming
                      ? "Memproses..."
                      : confirmItem.confirmButtonLabel ?? "Ya, Hapus"}
                  </span>
                </Button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
