"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AdminSelect } from "@/components/admin/admin-select";
import { formatDateId } from "@/lib/helpers/format-date";
import { formatCurrencyCompact } from "@/lib/helpers/format-currency";
import { cn } from "@/lib/utils";
import type { AdminAiRiskOverviewData, AiRiskLevel } from "@/types/ai.types";

interface AiRiskOversightPanelProps {
  initialOverview: AdminAiRiskOverviewData;
  migrationMissing?: boolean;
}

const RISK_BADGE_CONFIG: Record<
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

export function AiRiskOversightPanel({
  initialOverview,
  migrationMissing = false,
}: AiRiskOversightPanelProps) {
  const [overview, setOverview] = useState<AdminAiRiskOverviewData>(initialOverview);
  const [riskFilter, setRiskFilter] = useState<"all" | AiRiskLevel>("all");
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeSingleId, setActiveSingleId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { summary, analyses, unanalyzedProjects } = overview;

  const filteredAnalyses =
    riskFilter === "all"
      ? analyses
      : analyses.filter((item) => item.riskLevel === riskFilter);

  const runBatchAction = async (
    mode: "queue" | "initial" | "single",
    projectId?: string
  ) => {
    if (isProcessing) return;
    setIsProcessing(true);
    setActiveSingleId(projectId ?? null);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/admin/ai-risk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          projectId,
          limit: mode === "single" ? 1 : 2,
        }),
      });

      const payload = (await response.json()) as {
        success: boolean;
        message: string;
        data?: {
          overview?: AdminAiRiskOverviewData | null;
        } | AdminAiRiskOverviewData | null;
      };

      const nextOverview =
        payload.data && "overview" in payload.data
          ? payload.data.overview
          : (payload.data as AdminAiRiskOverviewData | null | undefined);

      if (nextOverview) {
        setOverview(nextOverview);
      }

      if (!response.ok || !payload.success) {
        setErrorMessage(payload.message || "Gagal memproses analisis risiko AI.");
      } else {
        setStatusMessage(payload.message);
      }
    } catch {
      setErrorMessage("Gagal terhubung ke endpoint analisis risiko AI.");
    } finally {
      setIsProcessing(false);
      setActiveSingleId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Migration / API Key Setup Notices */}
      {migrationMissing && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <div className="space-y-1">
            <p className="font-bold">Tabel Analisis Risiko AI belum tersedia di Supabase</p>
            <p className="leading-relaxed">
              Terapkan migration{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                supabase/migrations/0008_ai_project_risk_analysis.sql
              </code>{" "}
              untuk mengaktifkan penyimpanan hasil dan antrean analisis otomatis.
            </p>
          </div>
        </div>
      )}

      {!summary.isGeminiConfigured && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50/80 p-4 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
          <div className="space-y-1">
            <p className="font-bold">GEMINI_API_KEY belum dikonfigurasi</p>
            <p className="leading-relaxed">
              Tambahkan <code className="rounded bg-red-100 px-1 py-0.5 font-mono">GEMINI_API_KEY</code>{" "}
              dari Google AI Studio ke file <code className="font-mono">.env.local</code> di server
              lalu muat ulang aplikasi untuk menjalankan analisis risiko Gemini.
            </p>
          </div>
        </div>
      )}

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-border bg-card p-3.5">
          <p className="text-[11px] font-medium text-muted-foreground">Total Dianalisis</p>
          <p className="mt-1 font-mono text-xl font-bold text-foreground tabular-nums">
            {summary.totalAnalyzed}
            <span className="text-xs font-medium text-muted-foreground">
              /{summary.totalProjects}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-red-200 bg-red-50/50 p-3.5">
          <p className="text-[11px] font-medium text-red-900">Risiko Kritis</p>
          <p className="mt-1 font-mono text-xl font-bold text-red-900 tabular-nums">
            {summary.criticalCount}
          </p>
        </div>
        <div className="rounded-2xl border border-red-200/70 bg-card p-3.5">
          <p className="text-[11px] font-medium text-primary">Risiko Tinggi</p>
          <p className="mt-1 font-mono text-xl font-bold text-primary tabular-nums">
            {summary.highCount}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200/80 bg-card p-3.5">
          <p className="text-[11px] font-medium text-amber-800">Risiko Sedang</p>
          <p className="mt-1 font-mono text-xl font-bold text-amber-800 tabular-nums">
            {summary.mediumCount}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200/80 bg-card p-3.5">
          <p className="text-[11px] font-medium text-emerald-800">Risiko Rendah</p>
          <p className="mt-1 font-mono text-xl font-bold text-emerald-800 tabular-nums">
            {summary.lowCount}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-3.5">
          <p className="text-[11px] font-medium text-muted-foreground">Analisis Terakhir</p>
          <p className="mt-1 text-xs font-semibold text-foreground">
            {summary.lastAnalyzedAt ? formatDateId(summary.lastAnalyzedAt) : "Belum ada"}
          </p>
        </div>
      </div>

      {/* Controls & Queue Status Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 lg:flex-row lg:items-center">
        <div className="space-y-1 text-xs">
          <div className="flex flex-wrap items-center gap-2 font-semibold text-foreground">
            <Sparkles className="h-4 w-4 text-primary" strokeWidth={1.75} />
            <span>Antrean Analisis Otomatis ({summary.activeModel})</span>
          </div>
          <p className="text-muted-foreground">
            Antrean pending: <strong className="text-foreground">{summary.pendingJobsCount}</strong>{" "}
            ({summary.dueJobsCount} siap diproses) · Data berubah:{" "}
            <strong className="text-foreground">{summary.staleCount}</strong> · Belum dianalisis:{" "}
            <strong className="text-foreground">{summary.unanalyzedCount}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <AdminSelect
            ariaLabel="Filter tingkat risiko AI"
            value={riskFilter}
            onChange={(v) => setRiskFilter(v as "all" | AiRiskLevel)}
            className="h-9 w-full rounded-xl text-xs sm:w-auto"
            options={[
              { value: "all", label: "Semua Tingkat Risiko" },
              { value: "critical", label: "Kritis" },
              { value: "high", label: "Tinggi" },
              { value: "medium", label: "Sedang" },
              { value: "low", label: "Rendah" },
            ]}
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={
              isProcessing ||
              !summary.isGeminiConfigured ||
              migrationMissing ||
              summary.dueJobsCount === 0
            }
            onClick={() => void runBatchAction("queue")}
          >
            {isProcessing && !activeSingleId ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
            <span>Proses Antrean (Maks. 2)</span>
          </Button>

          <Button
            type="button"
            variant="default"
            size="sm"
            disabled={
              isProcessing ||
              !summary.isGeminiConfigured ||
              migrationMissing ||
              summary.unanalyzedCount === 0
            }
            onClick={() => void runBatchAction("initial")}
          >
            {isProcessing && !activeSingleId ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
            <span>Analisis Awal (Maks. 2)</span>
          </Button>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <p>{statusMessage}</p>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
          <p>{errorMessage}</p>
        </div>
      )}

      {/* Analyzed Projects List (Sorted Critical -> High -> Medium -> Low) */}
      {filteredAnalyses.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-muted-foreground" strokeWidth={1.5} />
          <p className="mt-3 text-sm font-bold text-foreground">
            Belum ada hasil analisis risiko AI
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Klik tombol &ldquo;Analisis Awal (Maks. 2)&rdquo; untuk menganalisis proyek secara bertahap sesuai kuota Free Tier, atau ubah filter risiko.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAnalyses.map((item) => {
            const riskCfg = RISK_BADGE_CONFIG[item.riskLevel];
            const RiskIcon = riskCfg.Icon;
            const isSingleLoading = isProcessing && activeSingleId === item.projectId;

            return (
              <Card key={item.id} className="rounded-2xl border border-border bg-card">
                <CardContent className="space-y-4 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-mono font-semibold text-foreground">
                          {item.projectCode}
                        </span>
                        <span>·</span>
                        <span>{item.agencyName}</span>
                        <span>·</span>
                        <span>{item.regionName}</span>
                      </div>
                      <h3 className="text-base font-bold text-foreground">{item.projectName}</h3>
                    </div>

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

                      <span className="rounded-full border border-border bg-muted px-2.5 py-1 text-[11px] font-medium text-foreground">
                        Keyakinan: {CONFIDENCE_LABELS[item.confidenceLevel]}
                      </span>

                      {item.isStale && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                          <Clock className="h-3 w-3" strokeWidth={1.75} />
                          <span>Data Berubah</span>
                        </span>
                      )}

                      {item.jobStatus === "processing" && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2.5 py-1 text-[11px] font-semibold text-foreground">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          <span>Sedang Diproses</span>
                        </span>
                      )}

                      {item.jobStatus === "failed" && (
                        <span
                          title={item.jobLastError ?? undefined}
                          className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-primary"
                        >
                          <AlertCircle className="h-3 w-3" strokeWidth={1.75} />
                          <span>Analisis Ulang Gagal</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 rounded-xl bg-muted/40 p-3.5 text-xs">
                    <p className="font-semibold text-foreground">{item.summary}</p>
                    <p className="leading-relaxed text-muted-foreground">{item.riskReason}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <p className="text-[11px] font-bold text-foreground">Indikator Pendukung</p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                        {item.riskIndicators.map((ind, idx) => (
                          <li key={idx}>{ind}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold text-foreground">
                        Rekomendasi Tindak Lanjut Pengawasan
                      </p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                        {item.recommendations.map((rec, idx) => (
                          <li key={idx}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 rounded-xl border border-dashed border-border px-3 py-2 text-[11px] text-muted-foreground">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    <span>
                      <strong className="text-foreground">Keterbatasan data:</strong>{" "}
                      {item.dataLimitations}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs">
                    <div className="flex flex-wrap items-center gap-3 text-muted-foreground">
                      <span className="tabular-nums">
                        Progres {item.progress}% · Pagu {formatCurrencyCompact(item.budgetCeiling)} ·
                        Realisasi {formatCurrencyCompact(item.realization)}
                      </span>
                      <span>·</span>
                      <span>
                        Model <code className="font-mono text-[11px]">{item.modelUsed}</code> ·{" "}
                        {formatDateId(item.analyzedAt)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={
                          isProcessing ||
                          item.jobStatus === "processing" ||
                          !summary.isGeminiConfigured ||
                          migrationMissing
                        }
                        onClick={() => void runBatchAction("single", item.projectId)}
                      >
                        {isSingleLoading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                        )}
                        <span>Analisis Ulang</span>
                      </Button>

                      <Link
                        href={`/admin/projects/${item.projectId}`}
                        className="inline-flex items-center gap-1 font-bold text-foreground hover:text-primary"
                      >
                        Detail Proyek
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Unanalyzed Projects Queue Summary */}
      {unanalyzedProjects.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-bold text-foreground">
            Proyek Menunggu Analisis Awal ({unanalyzedProjects.length})
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {unanalyzedProjects.slice(0, 6).map((p) => {
              const jobStatusLabel =
                p.jobStatus === "processing"
                  ? "Sedang diproses"
                  : p.jobStatus === "pending"
                    ? "Menunggu"
                    : p.jobStatus === "failed"
                      ? "Gagal"
                      : "Belum dianalisis";
              const jobStatusClass =
                p.jobStatus === "processing"
                  ? "border-border bg-secondary text-foreground"
                  : p.jobStatus === "pending"
                    ? "border-amber-200 bg-amber-50 text-amber-800"
                    : p.jobStatus === "failed"
                      ? "border-red-200 bg-red-50 text-primary"
                      : "border-border bg-card text-zinc-600";

              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/30 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{p.name}</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[11px] text-muted-foreground">{p.code}</span>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                          jobStatusClass
                        )}
                      >
                        {jobStatusLabel}
                      </span>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={
                      isProcessing ||
                      p.jobStatus === "processing" ||
                      !summary.isGeminiConfigured ||
                      migrationMissing
                    }
                    onClick={() => void runBatchAction("single", p.id)}
                    className="shrink-0"
                  >
                    Analisis
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
