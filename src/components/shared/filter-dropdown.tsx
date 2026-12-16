"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterDropdownOption {
  value: string;
  label: string;
}

export type PublicFilterDropdownOption = FilterDropdownOption;

interface FilterDropdownProps {
  id?: string;
  ariaLabel: string;
  value: string;
  defaultValue?: string;
  placeholder?: string;
  options: FilterDropdownOption[];
  onChange: (value: string) => void;
  icon?: ReactNode;
  prefixLabel?: string;
  hasError?: boolean;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  align?: "left" | "right";
}

/**
 * Unified accessible dropdown for SOROT Public & filter bars.
 * Matches PortalSelect (Admin & Government) in trigger, portal popover,
 * monochrome selected/hover states, and focus/open transitions.
 */
export function FilterDropdown({
  id,
  ariaLabel,
  value,
  defaultValue = "all",
  placeholder,
  options,
  onChange,
  icon,
  prefixLabel,
  hasError = false,
  disabled = false,
  className = "",
  triggerClassName = "",
  align = "left",
}: FilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
    openUpward: boolean;
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption?.label ?? placeholder ?? value;
  const isPlaceholder = !selectedOption && Boolean(placeholder);
  const isActive = value !== defaultValue && value !== "";

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const menuWidth = Math.max(rect.width, 190);
    const estimatedHeight = Math.min(options.length * 36 + 16, 260);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < estimatedHeight + 16 && rect.top > estimatedHeight + 16;

    const rawLeft = align === "right" ? rect.right - menuWidth : rect.left;
    const clampedLeft = Math.max(8, Math.min(rawLeft, window.innerWidth - menuWidth - 8));

    setCoords({
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      left: clampedLeft,
      width: menuWidth,
      openUpward,
    });
  }, [align, options.length]);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) {
        return;
      }
      setIsOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    function handleScrollOrResize(event: Event) {
      if (
        event.type === "scroll" &&
        menuRef.current &&
        event.target instanceof Node &&
        menuRef.current.contains(event.target)
      ) {
        return;
      }
      setIsOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [isOpen, updatePosition]);

  return (
    <div className={cn("relative", className)}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={cn(
          "inline-flex h-9 w-full items-center justify-between gap-2 rounded-xl border border-input bg-card px-3 text-left text-xs font-medium text-foreground transition-colors duration-150 hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50",
          hasError && "border-destructive",
          isOpen && "border-foreground/40 ring-2 ring-ring/20",
          isActive && !isOpen && !hasError && "border-foreground/30",
          triggerClassName
        )}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          {icon ? (
            <span className="shrink-0 text-muted-foreground" aria-hidden="true">
              {icon}
            </span>
          ) : null}
          {prefixLabel ? (
            <span className="shrink-0 text-muted-foreground">{prefixLabel}</span>
          ) : null}
          <span className={cn("truncate", isPlaceholder && "text-muted-foreground")}>
            {displayLabel}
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

      {isOpen &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              width: coords.width,
              transform: coords.openUpward ? "translateY(-100%)" : undefined,
            }}
            className="z-[90] max-h-64 overflow-y-auto rounded-2xl border border-border bg-popover p-1.5 shadow-lg animate-in fade-in-0 zoom-in-95 duration-150"
          >
            {options.length === 0 ? (
              <p className="px-3 py-2 text-xs text-muted-foreground">Tidak ada pilihan.</p>
            ) : (
              options.map((option) => {
                const isSelected = option.value === value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                      triggerRef.current?.focus();
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25",
                      isSelected
                        ? "bg-secondary font-bold text-foreground"
                        : "font-medium text-foreground/85 hover:bg-secondary/80 hover:text-foreground"
                    )}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected ? (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-foreground"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                );
              })
            )}
          </div>,
          document.body
        )}
    </div>
  );
}

export const PublicFilterDropdown = FilterDropdown;
