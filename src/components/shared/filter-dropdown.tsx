"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";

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
  className?: string;
  triggerClassName?: string;
  align?: "left" | "right";
}

/**
 * Custom accessible dropdown for SOROT filter bars and form selects.
 * Matches SOROT's rounded-xl trigger and floating rounded-2xl popover design.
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
  className = "",
  triggerClassName = "",
  align = "left",
}: FilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption?.label ?? placeholder ?? value;
  const isPlaceholder = !selectedOption && Boolean(placeholder);
  const isActive = value !== defaultValue && value !== "";

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex h-9 w-full items-center justify-between gap-2 rounded-xl border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 ${
          hasError
            ? "border-destructive bg-background text-foreground"
            : isOpen
              ? "border-foreground/40 bg-background text-foreground"
              : isActive
                ? "border-primary/40 bg-primary/5 text-foreground hover:border-primary/60"
                : "border-border bg-background text-foreground hover:border-foreground/30"
        } ${triggerClassName}`}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          {icon ? (
            <span
              className={`shrink-0 ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
              aria-hidden="true"
            >
              {icon}
            </span>
          ) : null}
          {prefixLabel ? (
            <span className="shrink-0 text-muted-foreground">{prefixLabel}</span>
          ) : null}
          <span
            className={`truncate ${
              isPlaceholder ? "font-medium text-muted-foreground" : "font-semibold"
            }`}
          >
            {displayLabel}
          </span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150 ${
            isOpen ? "rotate-180 text-foreground" : ""
          }`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute top-full z-50 mt-2 max-h-64 min-w-full w-max max-w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-border bg-card p-1.5 shadow-lg ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {options.map((option) => {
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
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                  isSelected
                    ? "bg-primary/10 font-semibold text-primary"
                    : "font-medium text-foreground hover:bg-muted/70"
                }`}
              >
                <span className="truncate">{option.label}</span>
                {isSelected ? (
                  <Check
                    className="h-3.5 w-3.5 shrink-0 text-primary"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export const PublicFilterDropdown = FilterDropdown;
