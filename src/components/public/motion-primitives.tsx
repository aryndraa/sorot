"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { SOROT_EASE, SOROT_SPRING_PILL } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Ultra-smooth editorial Quint/Expo-Out curve */
export const EDITORIAL_EASE = SOROT_EASE;

/** Damped spring transition for sliding filter pills */
export const SPRING_PILL_TRANSITION = SOROT_SPRING_PILL;

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
}

/**
 * Ultra-smooth one-shot GPU-only scroll reveal (`transform` & `opacity` only, `once: true`).
 * Uses a subtle micro-scale (0.985 -> 1) + gentle vertical glide with early viewport margin.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  duration = 1.0,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12, margin: "0px 0px -40px 0px" }}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={cn("will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}

interface CountUpNumberProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  className?: string;
}

/**
 * Slow smooth one-shot count-up animation using ease-out-expo with `tabular-nums`.
 * Immediately displays the final value if `prefers-reduced-motion` is enabled.
 */
export function CountUpNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  durationMs = 1800,
  className,
}: CountUpNumberProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const prefersReducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = React.useState(value);
  const hasAnimatedRef = React.useRef(false);

  React.useEffect(() => {
    if (prefersReducedMotion || !isInView || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    let frameId = 0;
    const startTime = performance.now();

    function step(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      // Ease-out-expo so numbers decelerate gently near the final value
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplayValue(value * eased);

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        setDisplayValue(value);
      }
    }

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [durationMs, isInView, prefersReducedMotion, value]);

  const formatted = (prefersReducedMotion ? value : displayValue).toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

interface ScaleXBarProps {
  percentage: number;
  className?: string;
  delay?: number;
  duration?: number;
  title?: string;
}

/**
 * GPU-accelerated horizontal bar fill using `scaleX` from `origin-left` (no `width` animation).
 */
export function ScaleXBar({
  percentage,
  className,
  delay = 0.15,
  duration = 1.25,
  title,
}: ScaleXBarProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: "some" });
  const prefersReducedMotion = useReducedMotion();
  const clamped = Math.min(Math.max(percentage, 0), 100);

  if (prefersReducedMotion) {
    return (
      <div
        className={cn("h-full shrink-0 rounded-full", className)}
        style={{ width: `${clamped}%` }}
        title={title}
      />
    );
  }

  return (
    <div
      ref={ref}
      className="h-full shrink-0 overflow-hidden"
      style={{ width: `${clamped}%` }}
      title={title}
    >
      <motion.div
        initial={{ scaleX: 0 }}
        animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration, delay, ease: EDITORIAL_EASE }}
        className={cn("h-full w-full origin-left rounded-full will-change-transform", className)}
      />
    </div>
  );
}
