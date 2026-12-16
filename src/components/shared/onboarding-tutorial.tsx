"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { HelpCircle } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";

export type TutorialPanelType = "admin" | "government";

export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  targetSelector?: string;
  mobileTargetSelector?: string;
  preferredPlacement?: "top" | "bottom" | "left" | "right";
}

export function getTutorialStorageKey(
  panel: TutorialPanelType,
  pageKey: string,
  userId: string
): string {
  const safeUser = userId.trim() || "anonymous";
  return `sorot:tutorial:${panel}:${pageKey}:${safeUser}`;
}

export function isTutorialPageCompleted(
  panel: TutorialPanelType,
  pageKey: string,
  userId: string
): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(getTutorialStorageKey(panel, pageKey, userId)) === "done";
  } catch {
    return false;
  }
}

export function markTutorialPageCompleted(
  panel: TutorialPanelType,
  pageKey: string,
  userId: string
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getTutorialStorageKey(panel, pageKey, userId), "done");
  } catch {
    // Ignore storage quota/private mode errors so user is never locked out
  }
}

export function clearTutorialPageCompleted(
  panel: TutorialPanelType,
  pageKey: string,
  userId: string
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(getTutorialStorageKey(panel, pageKey, userId));
  } catch {
    // Ignore storage errors
  }
}

export function clearAllPanelTutorials(
  panel: TutorialPanelType,
  pageKeys: string[],
  userId: string
): void {
  if (typeof window === "undefined") return;
  try {
    for (const key of pageKeys) {
      window.localStorage.removeItem(getTutorialStorageKey(panel, key, userId));
    }
  } catch {
    // Ignore storage errors
  }
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface OnboardingTutorialProps {
  isOpen: boolean;
  steps: TutorialStep[];
  onComplete: () => void;
}

const SPOTLIGHT_PADDING = 8;
const VIEWPORT_MARGIN = 12;

export function OnboardingTutorial({
  isOpen,
  steps,
  onComplete,
}: OnboardingTutorialProps) {
  const prefersReducedMotion = useReducedMotion();
  const [stepIndex, setStepIndex] = React.useState(0);
  const [targetRect, setTargetRect] = React.useState<SpotlightRect | null>(null);
  const [bubbleStyle, setBubbleStyle] = React.useState<React.CSSProperties>({});

  const actionButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const bubbleRef = React.useRef<HTMLDivElement | null>(null);

  const safeIndex = Math.min(stepIndex, Math.max(0, steps.length - 1));
  const currentStep = steps[safeIndex] ?? null;
  const isLastStep = safeIndex >= steps.length - 1;

  const resolveTargetElement = React.useCallback((): HTMLElement | null => {
    if (!currentStep || typeof document === "undefined") return null;
    const isMobile = window.innerWidth < 1024;
    const selector =
      isMobile && currentStep.mobileTargetSelector
        ? currentStep.mobileTargetSelector
        : currentStep.targetSelector;

    if (!selector) return null;
    const el = document.querySelector<HTMLElement>(selector);
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return null;
    return el;
  }, [currentStep]);

  const measureAndPosition = React.useCallback(() => {
    if (!isOpen || !currentStep) return;

    const el = resolveTargetElement();
    if (!el) {
      setTargetRect(null);
      setBubbleStyle({
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
      });
      return;
    }

    const raw = el.getBoundingClientRect();
    const padded: SpotlightRect = {
      top: Math.max(4, raw.top - SPOTLIGHT_PADDING),
      left: Math.max(4, raw.left - SPOTLIGHT_PADDING),
      width: Math.min(window.innerWidth - 8, raw.width + SPOTLIGHT_PADDING * 2),
      height: Math.min(window.innerHeight - 8, raw.height + SPOTLIGHT_PADDING * 2),
    };
    setTargetRect(padded);

    const bubbleEl = bubbleRef.current;
    const bubbleWidth = bubbleEl ? Math.min(bubbleEl.offsetWidth || 340, window.innerWidth - 24) : 340;
    const bubbleHeight = bubbleEl ? bubbleEl.offsetHeight || 200 : 200;

    const spaceBelow = window.innerHeight - (padded.top + padded.height) - VIEWPORT_MARGIN;
    const spaceAbove = padded.top - VIEWPORT_MARGIN;
    const spaceRight = window.innerWidth - (padded.left + padded.width) - VIEWPORT_MARGIN;
    const spaceLeft = padded.left - VIEWPORT_MARGIN;

    const preferred = currentStep.preferredPlacement ?? "bottom";
    let top = 0;
    let left = 0;

    if (preferred === "right" && spaceRight >= bubbleWidth + 12) {
      left = padded.left + padded.width + 12;
      top = Math.max(
        VIEWPORT_MARGIN,
        Math.min(padded.top, window.innerHeight - bubbleHeight - VIEWPORT_MARGIN)
      );
    } else if (preferred === "left" && spaceLeft >= bubbleWidth + 12) {
      left = padded.left - bubbleWidth - 12;
      top = Math.max(
        VIEWPORT_MARGIN,
        Math.min(padded.top, window.innerHeight - bubbleHeight - VIEWPORT_MARGIN)
      );
    } else if (preferred === "top" && spaceAbove >= bubbleHeight + 12) {
      top = padded.top - bubbleHeight - 12;
      left = Math.max(
        VIEWPORT_MARGIN,
        Math.min(padded.left, window.innerWidth - bubbleWidth - VIEWPORT_MARGIN)
      );
    } else if (spaceBelow >= bubbleHeight + 12) {
      top = padded.top + padded.height + 12;
      left = Math.max(
        VIEWPORT_MARGIN,
        Math.min(padded.left, window.innerWidth - bubbleWidth - VIEWPORT_MARGIN)
      );
    } else if (spaceAbove >= bubbleHeight + 12) {
      top = padded.top - bubbleHeight - 12;
      left = Math.max(
        VIEWPORT_MARGIN,
        Math.min(padded.left, window.innerWidth - bubbleWidth - VIEWPORT_MARGIN)
      );
    } else if (spaceRight >= bubbleWidth + 12) {
      left = padded.left + padded.width + 12;
      top = Math.max(
        VIEWPORT_MARGIN,
        Math.min(padded.top, window.innerHeight - bubbleHeight - VIEWPORT_MARGIN)
      );
    } else {
      // Fallback: place near bottom center if target fills most of the screen
      top = Math.max(VIEWPORT_MARGIN, window.innerHeight - bubbleHeight - VIEWPORT_MARGIN);
      left = Math.max(VIEWPORT_MARGIN, (window.innerWidth - bubbleWidth) / 2);
    }

    setBubbleStyle({
      position: "fixed",
      top,
      left,
      width: bubbleWidth,
    });
  }, [currentStep, isOpen, resolveTargetElement]);

  // Scroll target into view when step changes, then measure
  React.useEffect(() => {
    if (!isOpen || !currentStep) return;

    const el = resolveTargetElement();
    if (el) {
      const rect = el.getBoundingClientRect();
      const isFullyVisible =
        rect.top >= 64 &&
        rect.bottom <= window.innerHeight - 24;
      if (!isFullyVisible) {
        el.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "center",
        });
      }
    }

    const raf1 = window.requestAnimationFrame(() => {
      measureAndPosition();
    });
    const timer = window.setTimeout(measureAndPosition, prefersReducedMotion ? 50 : 280);

    window.addEventListener("resize", measureAndPosition);
    window.addEventListener("scroll", measureAndPosition, true);
    return () => {
      window.cancelAnimationFrame(raf1);
      window.clearTimeout(timer);
      window.removeEventListener("resize", measureAndPosition);
      window.removeEventListener("scroll", measureAndPosition, true);
    };
  }, [isOpen, currentStep, safeIndex, resolveTargetElement, measureAndPosition, prefersReducedMotion]);

  // Forced interaction lock: prevent scroll, block Escape, trap Tab focus on action button
  React.useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      actionButtonRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (event.key === "Tab") {
        event.preventDefault();
        actionButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [isOpen, safeIndex]);

  if (!isOpen || !currentStep || typeof document === "undefined") {
    return null;
  }

  const handleNext = () => {
    if (isLastStep) {
      setStepIndex(0);
      onComplete();
    } else {
      setStepIndex((prev) => prev + 1);
    }
  };

  const blockInteraction = (event: React.MouseEvent | React.PointerEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-tutorial-title"
      aria-describedby="onboarding-tutorial-desc"
      className="fixed inset-0 z-[100]"
    >
      {/* Blurred backdrop around spotlighted element (4 quadrants) or full-screen fallback */}
      {targetRect ? (
        <>
          {/* Top */}
          <div
            onClick={blockInteraction}
            onMouseDown={blockInteraction}
            style={{ top: 0, left: 0, right: 0, height: targetRect.top }}
            className="fixed bg-foreground/45 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          {/* Bottom */}
          <div
            onClick={blockInteraction}
            onMouseDown={blockInteraction}
            style={{
              top: targetRect.top + targetRect.height,
              left: 0,
              right: 0,
              bottom: 0,
            }}
            className="fixed bg-foreground/45 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          {/* Left */}
          <div
            onClick={blockInteraction}
            onMouseDown={blockInteraction}
            style={{
              top: targetRect.top,
              left: 0,
              width: targetRect.left,
              height: targetRect.height,
            }}
            className="fixed bg-foreground/45 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          {/* Right */}
          <div
            onClick={blockInteraction}
            onMouseDown={blockInteraction}
            style={{
              top: targetRect.top,
              left: targetRect.left + targetRect.width,
              right: 0,
              height: targetRect.height,
            }}
            className="fixed bg-foreground/45 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          {/* Transparent interaction shield + highlight ring over the target element */}
          <div
            onClick={blockInteraction}
            onMouseDown={blockInteraction}
            style={{
              top: targetRect.top,
              left: targetRect.left,
              width: targetRect.width,
              height: targetRect.height,
            }}
            className="fixed rounded-2xl ring-2 ring-foreground shadow-[0_0_0_2px_rgba(255,255,255,0.85)] transition-all duration-200"
            aria-hidden="true"
          />
        </>
      ) : (
        <div
          onClick={blockInteraction}
          onMouseDown={blockInteraction}
          className="fixed inset-0 bg-foreground/50 backdrop-blur-[2px]"
          aria-hidden="true"
        />
      )}

      {/* Speech Bubble */}
      <div
        ref={bubbleRef}
        style={bubbleStyle}
        onClick={(e) => e.stopPropagation()}
        className="z-[101] w-[min(340px,calc(100vw-24px))] rounded-2xl border border-border bg-card p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary">
            <HelpCircle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Panduan Dashboard</span>
          </span>
          <span className="font-mono text-[11px] font-semibold text-zinc-500 tabular-nums">
            {safeIndex + 1} / {steps.length}
          </span>
        </div>

        <h3
          id="onboarding-tutorial-title"
          className="mt-2.5 text-base font-bold tracking-tight text-foreground"
        >
          {currentStep.title}
        </h3>

        <p
          id="onboarding-tutorial-desc"
          className="mt-1.5 text-xs font-medium leading-relaxed text-zinc-600"
        >
          {currentStep.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-3.5">
          <div className="flex items-center gap-1" aria-hidden="true">
            {steps.map((s, idx) => (
              <span
                key={s.id}
                className={
                  idx === safeIndex
                    ? "h-1.5 w-4 rounded-full bg-foreground transition-all"
                    : idx < safeIndex
                      ? "h-1.5 w-1.5 rounded-full bg-foreground/50"
                      : "h-1.5 w-1.5 rounded-full bg-border"
                }
              />
            ))}
          </div>

          <Button
            ref={actionButtonRef}
            type="button"
            variant="dark"
            size="sm"
            onClick={handleNext}
            className="px-5"
          >
            {isLastStep ? "Mengerti" : "Oke"}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
