"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertOctagon,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldAlert,
  X,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatCurrencyCompact, formatPercentage } from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import { cn } from "@/lib/utils";
import type { AiRiskLevel, ProjectRiskAnalysisItem } from "@/types/ai.types";

export const AI_RISK_BADGE_CONFIG: Record<
  AiRiskLevel,
  {
    label: string;
    className: string;
    Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }
> = {
  critical: {
    label: "Kritis",
    className: "border-red-300 bg-red-100 text-red-900",
    Icon: AlertOctagon,
  },
  high: {
    label: "Tinggi",
    className: "border-red-200 bg-red-50 text-primary",
    Icon: ShieldAlert,
  },
  medium: {
    label: "Sedang",
    className: "border-amber-200 bg-amber-50 text-amber-800",
    Icon: AlertTriangle,
  },
  low: {
    label: "Rendah",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    Icon: CheckCircle2,
  },
};

const CONFIDENCE_LABELS = {
  high: "Tinggi",
  medium: "Sedang",
  low: "Rendah",
} as const;

interface RiskAnalysisDetailModalProps {
  item: ProjectRiskAnalysisItem | null;
  isReanalyzing: boolean;
  canAnalyze: boolean;
  onClose: () => void;
  onReanalyze: (projectId: string) => void;
}

export function RiskAnalysisDetailModal({
  item,
  isReanalyzing,
  canAnalyze,
  onClose,
  onReanalyze,
}: RiskAnalysisDetailModalProps) {
  React.useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  const riskCfg = AI_RISK_BADGE_CONFIG[item.riskLevel];
  const RiskIcon = riskCfg.Icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="risk-analysis-modal-title"
    >
      <div
        className="fixed inset-0 bg-foreground/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600">
              <span className="font-mono font-bold text-foreground">{item.projectCode}</span>
              <span>·</span>
              <span>{item.regionName}</span>
              <span>·</span>
              <span className="truncate">{item.agencyName}</span>
            </div>
            <h2
              id="risk-analysis-modal-title"
              className="text-lg font-bold tracking-tight text-foreground"
            >
              {item.projectName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail hasil analisis"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-secondary"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 text-sm sm:px-6">
          {/* Status & Metadata Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-secondary/40 p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold",
                  riskCfg.className
                )}
              >
                <RiskIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Risiko {riskCfg.label}</span>
              </span>
              <span className="rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground">
                Tingkat Keyakinan: {CONFIDENCE_LABELS[item.confidenceLevel]}
              </span>
              {item.isStale && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                  Data proyek berubah
                </span>
              )}
            </div>

            <span className="text-xs font-medium text-zinc-600 tabular-nums">
              Dianalisis: {formatDateId(item.analyzedAt)}
            </span>
          </div>

          {/* Progress & Budget */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-background p-3">
              <p className="text-[11px] font-medium text-zinc-500">Progres Fisik</p>
              <p className="mt-0.5 font-mono text-base font-bold text-foreground tabular-nums">
                {formatPercentage(item.progress)}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background p-3">
              <p className="text-[11px] font-medium text-zinc-500">Pagu Anggaran</p>
              <p className="mt-0.5 font-mono text-base font-bold text-foreground tabular-nums">
                {formatCurrencyCompact(item.budgetCeiling)}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background p-3">
              <p className="text-[11px] font-medium text-zinc-500">Realisasi Anggaran</p>
              <p className="mt-0.5 font-mono text-base font-bold text-foreground tabular-nums">
                {formatCurrencyCompact(item.realization)}
              </p>
            </div>
          </div>

          {/* Summary */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold text-zinc-500">Ringkasan Analisis</h3>
            <p className="leading-relaxed font-medium text-foreground">{item.summary}</p>
          </div>

          {/* Risk Reason */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold text-zinc-500">Alasan Tingkat Risiko</h3>
            <p className="leading-relaxed text-zinc-700">{item.riskReason}</p>
          </div>

          {/* Indicators */}
          {item.riskIndicators.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-zinc-500">Indikator Pendukung</h3>
              <ul className="space-y-1.5 rounded-xl border border-border bg-secondary/30 p-3.5 text-xs text-foreground">
                {item.riskIndicators.map((indicator, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" />
                    <span className="leading-relaxed font-medium">{indicator}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendations */}
          {item.recommendations.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-zinc-500">
                Rekomendasi Tindak Lanjut Pengawasan
              </h3>
              <ol className="space-y-1.5 rounded-xl border border-border bg-background p-3.5 text-xs text-foreground">
                {item.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono font-bold text-zinc-500">{idx + 1}.</span>
                    <span className="leading-relaxed font-medium">{rec}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Data Limitations */}
          {item.dataLimitations && (
            <div className="space-y-1 rounded-xl border border-dashed border-border bg-secondary/20 p-3.5 text-xs">
              <h3 className="font-bold text-zinc-600">Keterbatasan Data</h3>
              <p className="leading-relaxed text-zinc-600">{item.dataLimitations}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border bg-secondary/30 px-5 py-3.5 sm:px-6">
          <Link
            href={`/admin/projects/${item.projectId}`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <span>Detail Proyek</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="dark"
              size="sm"
              disabled={!canAnalyze || isReanalyzing}
              onClick={() => onReanalyze(item.projectId)}
            >
              {isReanalyzing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>{isReanalyzing ? "Menganalisis..." : "Analisis Ulang"}</span>
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Tutup
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
