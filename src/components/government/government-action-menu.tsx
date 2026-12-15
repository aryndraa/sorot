"use client";

import * as React from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { AlertTriangle, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface GovernmentActionItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  href?: string;
  onSelect?: () => void;
  variant?: "default" | "destructive";
  disabled?: boolean;
  confirmTitle?: string;
  confirmDescription?: string;
}

interface GovernmentActionMenuProps {
  items: GovernmentActionItem[];
  triggerLabel?: string;
  triggerVariant?: "outline" | "dark";
  align?: "left" | "right";
  className?: string;
}

export function GovernmentActionMenu({
  items,
  triggerLabel = "Menu aksi lainnya",
  triggerVariant = "outline",
  align = "right",
  className,
}: GovernmentActionMenuProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [confirmItem, setConfirmItem] = React.useState<GovernmentActionItem | null>(null);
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
    const menuWidth = 208;
    const estimatedHeight = items.length * 38 + 16;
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
      if (event.key === "Escape") {
        setConfirmItem(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [confirmItem]);

  if (items.length === 0) return null;

  const handleActionClick = (item: GovernmentActionItem) => {
    if (item.disabled) return;
    setIsOpen(false);
    if (item.confirmTitle) {
      setConfirmItem(item);
      return;
    }
    item.onSelect?.();
  };

  return (
    <>
      <Button
        ref={triggerRef}
        type="button"
        variant={triggerVariant}
        size="icon"
        aria-label={triggerLabel}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn("h-9 w-9 shrink-0", className)}
      >
        <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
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
            className="z-50 w-52 rounded-xl border border-border bg-card p-1.5 shadow-lg"
          >
            <div className="flex flex-col gap-0.5">
              {items.map((item) => {
                const Icon = item.icon;
                const itemClasses = cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  item.variant === "destructive"
                    ? "text-red-700 hover:bg-red-50"
                    : "text-foreground hover:bg-secondary",
                  item.disabled && "pointer-events-none opacity-50"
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
                    disabled={item.disabled}
                    onClick={() => handleActionClick(item)}
                    className={itemClasses}
                  >
                    {Icon && <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />}
                    <span>{item.label}</span>
                  </button>
                );
              })}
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
            onClick={() => setConfirmItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dark/60 p-4 backdrop-blur-xs"
          >
            <div
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-xl"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700">
                  <AlertTriangle className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <div className="space-y-1">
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
                  onClick={() => setConfirmItem(null)}
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    const target = confirmItem;
                    setConfirmItem(null);
                    target.onSelect?.();
                  }}
                >
                  Konfirmasi
                </Button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
