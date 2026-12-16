"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { HelpCircle, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface TutorialHelpMenuProps {
  hasCurrentPageTutorial: boolean;
  onReplayCurrentPage: () => void;
  onResetAllPages: () => void;
}

export function TutorialHelpMenu({
  hasCurrentPageTutorial,
  onReplayCurrentPage,
  onResetAllPages,
}: TutorialHelpMenuProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [coords, setCoords] = React.useState<{ top: number; left: number } | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  const updatePosition = React.useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const menuWidth = 232;
    const left = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8));
    setCoords({ top: rect.bottom + 6, left });
  }, []);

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
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setIsOpen(false);
    };

    const handleScrollOrResize = () => setIsOpen(false);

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

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Panduan penggunaan panel"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25",
          isOpen && "bg-secondary"
        )}
      >
        <HelpCircle className="h-3.5 w-3.5 text-zinc-600" strokeWidth={1.75} aria-hidden="true" />
        <span className="hidden sm:inline">Panduan</span>
      </button>

      {isOpen &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label="Opsi panduan tutorial"
            style={{ position: "fixed", top: coords.top, left: coords.left, width: 232 }}
            className="z-[90] rounded-2xl border border-border bg-popover p-1.5 shadow-lg animate-in fade-in-0 zoom-in-95 duration-150"
          >
            {hasCurrentPageTutorial && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsOpen(false);
                  onReplayCurrentPage();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-secondary/80"
              >
                <HelpCircle className="h-3.5 w-3.5 shrink-0 text-zinc-600" strokeWidth={1.75} />
                <span>Ulangi Panduan Halaman Ini</span>
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                onResetAllPages();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-secondary/80"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0 text-zinc-600" strokeWidth={1.75} />
              <span>Ulangi Semua Panduan Panel</span>
            </button>
          </div>,
          document.body
        )}
    </>
  );
}
