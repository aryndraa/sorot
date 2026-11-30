"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

interface ProgressComparisonProps {
  actualProgress: number;
  targetProgress: number;
  className?: string;
}

export function ProgressComparison({
  actualProgress,
  targetProgress,
  className,
}: ProgressComparisonProps) {
  const prefersReducedMotion = useReducedMotion();
  const clampedActual = Math.min(Math.max(actualProgress, 0), 100);
  const clampedTarget = Math.min(Math.max(targetProgress, 0), 100);
  const gap = Math.round((clampedActual - clampedTarget) * 10) / 10;
  const isCompleted = clampedActual >= 100;
  const isBehind = gap <= -15;

  const formattedGap = `${gap > 0 ? "+" : ""}${gap.toLocaleString("id-ID", {
    maximumFractionDigits: 0,
  })}%`;

  const barColorClass = isBehind
    ? "bg-primary"
    : isCompleted
      ? "bg-emerald-600"
      : "bg-foreground";

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="text-muted-foreground">
          Progres{" "}
          <span className="font-semibold text-foreground tabular-nums">
            {clampedActual.toLocaleString("id-ID", { maximumFractionDigits: 0 })}%
          </span>
        </span>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          Target {clampedTarget.toLocaleString("id-ID", { maximumFractionDigits: 0 })}%{" "}
          <span
            className={cn(
              "ml-1 font-medium",
              isBehind
                ? "text-primary"
                : isCompleted
                  ? "text-emerald-600"
                  : "text-foreground"
            )}
          >
            ({formattedGap})
          </span>
        </span>
      </div>

      <div
        className="relative h-1.5 w-full overflow-visible rounded-full bg-muted"
        role="progressbar"
        aria-label="Perbandingan progres aktual terhadap target jadwal"
        aria-valuenow={Math.round(clampedActual)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {prefersReducedMotion ? (
          <div
            className={cn("h-full rounded-full", barColorClass)}
            style={{ width: `${clampedActual}%` }}
          />
        ) : (
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 1.2, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className={cn("h-full origin-left rounded-full", barColorClass)}
            style={{ width: `${clampedActual}%` }}
          />
        )}

        {clampedTarget > 0 && clampedTarget < 100 && (
          <span
            className="absolute -top-0.5 h-2.5 w-0.5 rounded-full bg-foreground/65"
            style={{ left: `${clampedTarget}%` }}
            title={`Target jadwal: ${clampedTarget}%`}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}
