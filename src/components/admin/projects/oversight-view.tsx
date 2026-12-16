"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  FileSearch,
  FolderKanban,
  Loader2,
  Play,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AdminActionMenu, type AdminActionItem } from "@/components/admin/admin-action-menu";
import { AdminFilterBar } from "@/components/admin/admin-filter-bar";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AdminSelect } from "@/components/admin/admin-select";
import {
  AI_RISK_BADGE_CONFIG,
  RiskAnalysisDetailModal,
} from "@/components/admin/projects/risk-analysis-detail-modal";
import { formatDateId } from "@/lib/helpers/format-date";
import { cn } from "@/lib/utils";
import type { AdminProjectItem } from "@/services/admin/admin-projects.service";
import type {
  AdminAiRiskOverviewData,
  AiRiskLevel,
} from "@/types/ai.types";

type OversightMode = "results" | "queue";
type ResultsSortOption = "risk_desc" | "date_desc" | "date_asc";
type ProjectAnalysisStatusKey =
  | "unanalyzed"
  | "pending"
  | "processing"
  | "completed"
  | "stale"
  | "failed";

const PAGE_SIZE = 10;

const RISK_ORDER: Record<AiRiskLevel, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const ANALYSIS_STATUS_META: Record<
  ProjectAnalysisStatusKey,
  {
    label: string;
    className: string;
    Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }
> = {
  unanalyzed: {
    label: "Belum dianalisis",
    className: "border-border bg-secondary text-zinc-700",
    Icon: Clock,
  },
  pending: {
    label: "Menunggu",
    className: "border-amber-200 bg-amber-50 text-amber-800",
    Icon: Clock,
  },
  processing: {
    label: "Sedang diproses",
    className: "border-foreground/20 bg-foreground text-background",
    Icon: Loader2,
  },
  completed: {
    label: "Berhasil",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    Icon: CheckCircle2,
  },
  stale: {
    label: "Data berubah",
    className: "border-amber-200 bg-amber-50 text-amber-800",
    Icon: AlertTriangle,
  },
  failed: {
    label: "Gagal",
    className: "border-red-200 bg-red-50 text-primary",
    Icon: AlertCircle,
  },
};

function RiskBadgePill({ riskLevel }: { riskLevel: AiRiskLevel }) {
  const cfg = AI_RISK_BADGE_CONFIG[riskLevel];
  const Icon = cfg.Icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        cfg.className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
      <span>{cfg.label}</span>
    </span>
  );
}

function AnalysisStatusPill({ status }: { status: ProjectAnalysisStatusKey }) {
  const meta = ANALYSIS_STATUS_META[status];
  const Icon = meta.Icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        meta.className
      )}
    >
      <Icon
        className={cn("h-3 w-3 shrink-0", status === "processing" && "animate-spin")}
        strokeWidth={1.75}
      />
      <span>{meta.label}</span>
    </span>
  );
}

export function OversightView({
  projects,
  agencies,
  regions,
  aiOverview,
  aiMigrationMissing = false,
}: {
  projects: AdminProjectItem[];
  agencies: Array<{ id: string; name: string }>;
  regions: Array<{ id: string; name: string }>;
  aiOverview: AdminAiRiskOverviewData;
  aiMigrationMissing?: boolean;
}) {
  const [activeMode, setActiveMode] = useState<OversightMode>("results");
  const [overview, setOverview] = useState<AdminAiRiskOverviewData>(aiOverview);

  // Batch & single analysis action states
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeSingleId, setActiveSingleId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Detail modal state
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string | null>(null);

  // Mode 1: Results filters & pagination
  const [resultsSearch, setResultsSearch] = useState("");
  const [resultsRiskFilter, setResultsRiskFilter] = useState<"all" | AiRiskLevel>("all");
  const [resultsRegionFilter, setResultsRegionFilter] = useState("all");
  const [resultsAgencyFilter, setResultsAgencyFilter] = useState("all");
  const [resultsSort, setResultsSort] = useState<ResultsSortOption>("risk_desc");
  const [resultsPage, setResultsPage] = useState(1);

  // Mode 2: All projects to analyze filters & pagination
  const [queueSearch, setQueueSearch] = useState("");
  const [queueRegionFilter, setQueueRegionFilter] = useState("all");
  const [queueAgencyFilter, setQueueAgencyFilter] = useState("all");
  const [queueStatusFilter, setQueueStatusFilter] = useState<"all" | ProjectAnalysisStatusKey>("all");
  const [queueRiskFilter, setQueueRiskFilter] = useState<"all" | AiRiskLevel>("all");
  const [queuePage, setQueuePage] = useState(1);

  const { summary, analyses, unanalyzedProjects } = overview;

  const agencyNameById = useMemo(
    () => new Map(agencies.map((a) => [a.id, a.name])),
    [agencies]
  );
  const regionNameById = useMemo(
    () => new Map(regions.map((r) => [r.id, r.name])),
    [regions]
  );

  const analysisByProjectId = useMemo(
    () => new Map(analyses.map((a) => [a.projectId, a])),
    [analyses]
  );
  const unanalyzedByProjectId = useMemo(
    () => new Map(unanalyzedProjects.map((u) => [u.id, u])),
    [unanalyzedProjects]
  );

  const selectedAnalysis = useMemo(
    () => (selectedAnalysisId ? analysisByProjectId.get(selectedAnalysisId) ?? null : null),
    [analysisByProjectId, selectedAnalysisId]
  );

  const canRunAnalysis = !aiMigrationMissing && summary.isGeminiConfigured;

  const runAnalysisAction = async (
    mode: "initial" | "single",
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
        data?: { overview?: AdminAiRiskOverviewData | null } | AdminAiRiskOverviewData | null;
      };

      const nextOverview =
        payload.data && "overview" in payload.data
          ? payload.data.overview
          : (payload.data as AdminAiRiskOverviewData | null | undefined);

      if (nextOverview) {
        setOverview(nextOverview);
      }

      if (!response.ok || !payload.success) {
        setErrorMessage(payload.message || "Gagal memproses analisis risiko proyek.");
      } else {
        setStatusMessage(payload.message);
      }
    } catch {
      setErrorMessage("Gagal terhubung ke layanan analisis risiko.");
    } finally {
      setIsProcessing(false);
      setActiveSingleId(null);
    }
  };

  // Mode 1: Filtered & sorted analyses
  const filteredResults = useMemo(() => {
    const q = resultsSearch.trim().toLowerCase();
    const targetRegionName =
      resultsRegionFilter !== "all" ? regionNameById.get(resultsRegionFilter) : null;
    const targetAgencyName =
      resultsAgencyFilter !== "all" ? agencyNameById.get(resultsAgencyFilter) : null;

    return analyses
      .filter((item) => {
        if (resultsRiskFilter !== "all" && item.riskLevel !== resultsRiskFilter) return false;
        if (targetRegionName && item.regionName !== targetRegionName) return false;
        if (targetAgencyName && item.agencyName !== targetAgencyName) return false;
        if (!q) return true;
        return (
          item.projectName.toLowerCase().includes(q) ||
          item.projectCode.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (resultsSort === "date_desc") {
          return Date.parse(b.analyzedAt) - Date.parse(a.analyzedAt);
        }
        if (resultsSort === "date_asc") {
          return Date.parse(a.analyzedAt) - Date.parse(b.analyzedAt);
        }
        return (
          RISK_ORDER[a.riskLevel] - RISK_ORDER[b.riskLevel] ||
          Date.parse(b.analyzedAt) - Date.parse(a.analyzedAt)
        );
      });
  }, [
    analyses,
    resultsSearch,
    resultsRiskFilter,
    resultsRegionFilter,
    resultsAgencyFilter,
    resultsSort,
    regionNameById,
    agencyNameById,
  ]);

  const resultsTotalPages = Math.max(1, Math.ceil(filteredResults.length / PAGE_SIZE));
  const safeResultsPage = Math.min(resultsPage, resultsTotalPages);
  const paginatedResults = useMemo(
    () =>
      filteredResults.slice(
        (safeResultsPage - 1) * PAGE_SIZE,
        safeResultsPage * PAGE_SIZE
      ),
    [filteredResults, safeResultsPage]
  );

  // Mode 2: All projects merged with live analysis & job state
  const allProjectsWithStatus = useMemo(() => {
    return projects.map((project) => {
      const analysis = analysisByProjectId.get(project.id) ?? null;
      const unanalyzedMeta = unanalyzedByProjectId.get(project.id) ?? null;
      const jobStatus = analysis?.jobStatus ?? unanalyzedMeta?.jobStatus ?? null;
      const isCurrentlyRunning = isProcessing && activeSingleId === project.id;

      let statusKey: ProjectAnalysisStatusKey = "unanalyzed";
      if (isCurrentlyRunning || jobStatus === "processing") {
        statusKey = "processing";
      } else if (jobStatus === "failed") {
        statusKey = "failed";
      } else if (jobStatus === "pending") {
        statusKey = "pending";
      } else if (analysis) {
        statusKey = analysis.isStale ? "stale" : "completed";
      }

      return {
        project,
        analysis,
        statusKey,
      };
    });
  }, [projects, analysisByProjectId, unanalyzedByProjectId, isProcessing, activeSingleId]);

  const filteredQueueProjects = useMemo(() => {
    const q = queueSearch.trim().toLowerCase();
    return allProjectsWithStatus.filter(({ project, analysis, statusKey }) => {
      if (queueRegionFilter !== "all" && project.regionId !== queueRegionFilter) return false;
      if (queueAgencyFilter !== "all" && project.agencyId !== queueAgencyFilter) return false;
      if (queueStatusFilter !== "all" && statusKey !== queueStatusFilter) return false;
      if (queueRiskFilter !== "all") {
        if (!analysis || analysis.riskLevel !== queueRiskFilter) return false;
      }
      if (!q) return true;
      return (
        project.name.toLowerCase().includes(q) ||
        project.code.toLowerCase().includes(q)
      );
    });
  }, [
    allProjectsWithStatus,
    queueSearch,
    queueRegionFilter,
    queueAgencyFilter,
    queueStatusFilter,
    queueRiskFilter,
  ]);

  const queueTotalPages = Math.max(1, Math.ceil(filteredQueueProjects.length / PAGE_SIZE));
  const safeQueuePage = Math.min(queuePage, queueTotalPages);
  const paginatedQueueProjects = useMemo(
    () =>
      filteredQueueProjects.slice(
        (safeQueuePage - 1) * PAGE_SIZE,
        safeQueuePage * PAGE_SIZE
      ),
    [filteredQueueProjects, safeQueuePage]
  );

  return (
    <div className="space-y-6">
      {/* Page Header & Two-Mode Navigation */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Pengawasan Proyek Berisiko
          </h1>
          <p className="mt-1 text-sm font-medium text-zinc-600">
            Pantau hasil analisis risiko dan lakukan pengawasan terhadap proyek pembangunan.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Mode pengawasan proyek"
          className="flex w-full flex-col gap-1 rounded-2xl border border-border bg-card p-1 sm:inline-flex sm:w-auto sm:flex-row sm:items-center sm:rounded-full lg:shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === "results"}
            onClick={() => setActiveMode("results")}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:rounded-full sm:py-1.5",
              activeMode === "results"
                ? "bg-foreground text-background"
                : "text-zinc-600 hover:text-foreground"
            )}
          >
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span>Hasil Analisis ({analyses.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === "queue"}
            onClick={() => setActiveMode("queue")}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:rounded-full sm:py-1.5",
              activeMode === "queue"
                ? "bg-foreground text-background"
                : "text-zinc-600 hover:text-foreground"
            )}
          >
            <FolderKanban className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span>Proyek untuk Dianalisis ({projects.length})</span>
          </button>
        </div>
      </div>

      {/* Concise Summary Stats Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
        <div className="rounded-xl border border-border bg-card px-3.5 py-3">
          <p className="text-[11px] font-medium text-zinc-500">Total Proyek</p>
          <p className="mt-0.5 font-mono text-lg font-bold text-foreground tabular-nums">
            {summary.totalProjects}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card px-3.5 py-3">
          <p className="text-[11px] font-medium text-zinc-500">Sudah Dianalisis</p>
          <p className="mt-0.5 font-mono text-lg font-bold text-foreground tabular-nums">
            {summary.totalAnalyzed}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card px-3.5 py-3">
          <p className="text-[11px] font-medium text-zinc-500">Belum Dianalisis</p>
          <p className="mt-0.5 font-mono text-lg font-bold text-foreground tabular-nums">
            {summary.unanalyzedCount}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card px-3.5 py-3">
          <p className="text-[11px] font-medium text-red-900">Risiko Kritis</p>
          <p className="mt-0.5 font-mono text-lg font-bold text-red-900 tabular-nums">
            {summary.criticalCount}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card px-3.5 py-3">
          <p className="text-[11px] font-medium text-primary">Risiko Tinggi</p>
          <p className="mt-0.5 font-mono text-lg font-bold text-primary tabular-nums">
            {summary.highCount}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card px-3.5 py-3">
          <p className="text-[11px] font-medium text-amber-800">Risiko Sedang</p>
          <p className="mt-0.5 font-mono text-lg font-bold text-amber-800 tabular-nums">
            {summary.mediumCount}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card px-3.5 py-3">
          <p className="text-[11px] font-medium text-emerald-800">Risiko Rendah</p>
          <p className="mt-0.5 font-mono text-lg font-bold text-emerald-800 tabular-nums">
            {summary.lowCount}
          </p>
        </div>
      </div>

      {/* Operational Notices */}
      {aiMigrationMissing && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <p className="font-medium leading-relaxed">
            Penyimpanan hasil analisis risiko belum aktif pada sistem. Hubungi administrator teknis
            untuk menyelesaikan konfigurasi skema pengawasan.
          </p>
        </div>
      )}

      {!summary.isGeminiConfigured && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50/80 p-4 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
          <p className="font-medium leading-relaxed">
            Layanan analisis risiko belum aktif pada konfigurasi server saat ini. Analisis baru tidak
            dapat dijalankan sebelum kunci layanan dikonfigurasi.
          </p>
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <p>{statusMessage}</p>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
          <p>{errorMessage}</p>
        </div>
      )}

      {/* MODE 1: HASIL ANALISIS */}
      {activeMode === "results" ? (
        <div className="space-y-4">
          <AdminFilterBar
            searchValue={resultsSearch}
            onSearchChange={(val) => {
              setResultsSearch(val);
              setResultsPage(1);
            }}
            searchPlaceholder="Cari nama atau kode proyek..."
          >
            <AdminSelect
              ariaLabel="Filter tingkat risiko"
              value={resultsRiskFilter}
              onChange={(val) => {
                setResultsRiskFilter(val as "all" | AiRiskLevel);
                setResultsPage(1);
              }}
              className="w-full sm:w-auto sm:min-w-[155px] sm:max-w-[200px]"
              options={[
                { value: "all", label: "Semua Tingkat Risiko" },
                { value: "critical", label: "Kritis" },
                { value: "high", label: "Tinggi" },
                { value: "medium", label: "Sedang" },
                { value: "low", label: "Rendah" },
              ]}
            />
            <AdminSelect
              ariaLabel="Filter wilayah"
              value={resultsRegionFilter}
              onChange={(val) => {
                setResultsRegionFilter(val);
                setResultsPage(1);
              }}
              className="w-full sm:w-auto sm:min-w-[155px] sm:max-w-[200px]"
              options={[
                { value: "all", label: "Semua Wilayah" },
                ...regions.map((r) => ({ value: r.id, label: r.name })),
              ]}
            />
            <AdminSelect
              ariaLabel="Filter instansi"
              value={resultsAgencyFilter}
              onChange={(val) => {
                setResultsAgencyFilter(val);
                setResultsPage(1);
              }}
              className="w-full sm:w-auto sm:min-w-[175px] sm:max-w-[220px]"
              options={[
                { value: "all", label: "Semua Instansi" },
                ...agencies.map((a) => ({ value: a.id, label: a.name })),
              ]}
            />
            <AdminSelect
              ariaLabel="Urutkan hasil analisis"
              value={resultsSort}
              onChange={(val) => {
                setResultsSort(val as ResultsSortOption);
                setResultsPage(1);
              }}
              className="w-full sm:w-auto sm:min-w-[155px] sm:max-w-[200px]"
              options={[
                { value: "risk_desc", label: "Risiko Tertinggi" },
                { value: "date_desc", label: "Analisis Terbaru" },
                { value: "date_asc", label: "Analisis Terlama" },
              ]}
            />
          </AdminFilterBar>

          {filteredResults.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
              <FileSearch className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
              <p className="mt-3 text-sm font-bold text-foreground">
                Belum ada hasil analisis risiko ditemukan
              </p>
              <p className="mt-1 text-xs font-medium text-zinc-600">
                Buka tab &ldquo;Proyek untuk Dianalisis&rdquo; untuk menjalankan analisis proyek,
                atau ubah filter pencarian Anda.
              </p>
            </div>
          ) : (
            <>
              <Card className="hidden overflow-hidden border-border bg-card md:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[960px] text-left text-sm">
                    <thead className="border-b border-border bg-secondary/60 text-left text-xs font-bold text-zinc-700">
                      <tr>
                        <th className="sticky left-0 z-20 min-w-[220px] max-w-[280px] border-r border-border bg-secondary px-4 py-3 text-left">
                          Nama Proyek
                        </th>
                        <th className="w-12 px-4 py-3 text-left">No.</th>
                        <th className="px-4 py-3 text-left">Kode Proyek</th>
                        <th className="px-4 py-3 text-left">Wilayah</th>
                        <th className="px-4 py-3 text-left">Instansi</th>
                        <th className="px-4 py-3 text-left">Tingkat Risiko</th>
                        <th className="px-4 py-3 text-left">Tanggal Analisis</th>
                        <th className="px-4 py-3 text-left">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {paginatedResults.map((item, idx) => {
                        const rowNum = (safeResultsPage - 1) * PAGE_SIZE + idx + 1;
                        const isRowBusy = isProcessing && activeSingleId === item.projectId;
                        const actionItems: AdminActionItem[] = [
                          {
                            id: "view-analysis",
                            label: "Lihat Hasil Analisis",
                            icon: Eye,
                            onSelect: () => setSelectedAnalysisId(item.projectId),
                          },
                          {
                            id: "project-detail",
                            label: "Detail Proyek",
                            icon: FolderKanban,
                            href: `/admin/projects/${item.projectId}`,
                          },
                          {
                            id: "reanalyze",
                            label: isRowBusy ? "Menganalisis..." : "Analisis Ulang",
                            icon: RefreshCw,
                            disabled: !canRunAnalysis || isProcessing,
                            onSelect: () => void runAnalysisAction("single", item.projectId),
                          },
                        ];

                        return (
                          <tr key={item.id} className="group transition-colors hover:bg-secondary/40">
                            <td className="sticky left-0 z-10 min-w-[220px] max-w-[280px] border-r border-border bg-card px-4 py-3.5 shadow-[4px_0_10px_-6px_rgba(0,0,0,0.08)] transition-colors group-hover:bg-zinc-50">
                              <button
                                type="button"
                                onClick={() => setSelectedAnalysisId(item.projectId)}
                                className="text-left font-bold text-foreground transition-colors hover:text-primary"
                              >
                                {item.projectName}
                              </button>
                              {item.isStale && (
                                <p className="mt-0.5 text-[11px] font-medium text-amber-800">
                                  Data berubah — disarankan analisis ulang
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs font-medium text-zinc-500 tabular-nums">
                              {rowNum}
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs font-semibold text-foreground tabular-nums whitespace-nowrap">
                              {item.projectCode}
                            </td>
                            <td className="px-4 py-3.5 text-xs font-medium text-zinc-700">
                              {item.regionName}
                            </td>
                            <td className="px-4 py-3.5 text-xs font-medium text-zinc-700">
                              {item.agencyName}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <RiskBadgePill riskLevel={item.riskLevel} />
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs font-medium text-zinc-600 tabular-nums whitespace-nowrap">
                              {formatDateId(item.analyzedAt)}
                            </td>
                            <td className="px-4 py-3.5 text-left">
                              <AdminActionMenu
                                triggerLabel={`Aksi analisis ${item.projectName}`}
                                isBusy={isRowBusy}
                                items={actionItems}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>

              {/* Mobile Cards (Mode 1) */}
              <div className="space-y-3 md:hidden">
                {paginatedResults.map((item, idx) => {
                  const rowNum = (safeResultsPage - 1) * PAGE_SIZE + idx + 1;
                  const isRowBusy = isProcessing && activeSingleId === item.projectId;
                  return (
                    <Card key={item.id} className="border-border bg-card">
                      <CardContent className="space-y-3 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-mono text-xs font-medium text-zinc-500 tabular-nums">
                              #{rowNum} · {item.projectCode}
                            </p>
                            <p className="mt-0.5 font-bold text-foreground">{item.projectName}</p>
                            <p className="mt-0.5 text-xs font-medium text-zinc-600">
                              {item.agencyName} · {item.regionName}
                            </p>
                          </div>
                          <RiskBadgePill riskLevel={item.riskLevel} />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                          <span className="font-mono text-zinc-500 tabular-nums">
                            {formatDateId(item.analyzedAt)}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Button
                              type="button"
                              variant="dark"
                              size="sm"
                              onClick={() => setSelectedAnalysisId(item.projectId)}
                            >
                              Lihat Hasil
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={!canRunAnalysis || isProcessing}
                              onClick={() => void runAnalysisAction("single", item.projectId)}
                            >
                              {isRowBusy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                              )}
                              <span>Ulang</span>
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <AdminPagination
                currentPage={safeResultsPage}
                totalPages={resultsTotalPages}
                totalItems={filteredResults.length}
                pageSize={PAGE_SIZE}
                itemLabel="hasil analisis"
                onPageChange={setResultsPage}
              />
            </>
          )}
        </div>
      ) : (
        /* MODE 2: PROYEK UNTUK DIANALISIS */
        <div className="space-y-4">
          {/* Initial Batch Analysis Bar */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center">
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-foreground">Analisis Awal Proyek</p>
              <p className="text-xs font-medium text-zinc-600">
                {summary.unanalyzedCount > 0
                  ? `${summary.unanalyzedCount} proyek belum memiliki hasil analisis dan siap diproses.`
                  : "Seluruh proyek yang tersedia sudah memiliki hasil analisis risiko."}
              </p>
            </div>

            <Button
              type="button"
              variant="dark"
              size="sm"
              disabled={isProcessing || !canRunAnalysis || summary.unanalyzedCount === 0}
              onClick={() => void runAnalysisAction("initial")}
              className="shrink-0"
            >
              {isProcessing && !activeSingleId ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>
                {isProcessing && !activeSingleId
                  ? "Memproses Analisis Awal..."
                  : `Analisis Awal (${summary.unanalyzedCount})`}
              </span>
            </Button>
          </div>

          <AdminFilterBar
            searchValue={queueSearch}
            onSearchChange={(val) => {
              setQueueSearch(val);
              setQueuePage(1);
            }}
            searchPlaceholder="Cari nama atau kode proyek..."
          >
            <AdminSelect
              ariaLabel="Filter wilayah proyek"
              value={queueRegionFilter}
              onChange={(val) => {
                setQueueRegionFilter(val);
                setQueuePage(1);
              }}
              className="w-full sm:w-auto sm:min-w-[150px] sm:max-w-[200px]"
              options={[
                { value: "all", label: "Semua Wilayah" },
                ...regions.map((r) => ({ value: r.id, label: r.name })),
              ]}
            />
            <AdminSelect
              ariaLabel="Filter instansi proyek"
              value={queueAgencyFilter}
              onChange={(val) => {
                setQueueAgencyFilter(val);
                setQueuePage(1);
              }}
              className="w-full sm:w-auto sm:min-w-[165px] sm:max-w-[220px]"
              options={[
                { value: "all", label: "Semua Instansi" },
                ...agencies.map((a) => ({ value: a.id, label: a.name })),
              ]}
            />
            <AdminSelect
              ariaLabel="Filter status analisis"
              value={queueStatusFilter}
              onChange={(val) => {
                setQueueStatusFilter(val as "all" | ProjectAnalysisStatusKey);
                setQueuePage(1);
              }}
              className="w-full sm:w-auto sm:min-w-[165px] sm:max-w-[220px]"
              options={[
                { value: "all", label: "Semua Status" },
                { value: "unanalyzed", label: "Belum dianalisis" },
                { value: "pending", label: "Menunggu" },
                { value: "processing", label: "Sedang diproses" },
                { value: "completed", label: "Berhasil" },
                { value: "stale", label: "Data berubah" },
                { value: "failed", label: "Gagal" },
              ]}
            />
            <AdminSelect
              ariaLabel="Filter tingkat risiko"
              value={queueRiskFilter}
              onChange={(val) => {
                setQueueRiskFilter(val as "all" | AiRiskLevel);
                setQueuePage(1);
              }}
              className="w-full sm:w-auto sm:min-w-[155px] sm:max-w-[200px]"
              options={[
                { value: "all", label: "Semua Risiko" },
                { value: "critical", label: "Kritis" },
                { value: "high", label: "Tinggi" },
                { value: "medium", label: "Sedang" },
                { value: "low", label: "Rendah" },
              ]}
            />
          </AdminFilterBar>

          {filteredQueueProjects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
              <FolderKanban className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
              <p className="mt-3 text-sm font-bold text-foreground">
                Tidak ada proyek yang sesuai
              </p>
              <p className="mt-1 text-xs font-medium text-zinc-600">
                Ubah kata kunci pencarian atau filter status untuk menampilkan proyek lainnya.
              </p>
            </div>
          ) : (
            <>
              <Card className="hidden overflow-hidden border-border bg-card md:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[980px] text-left text-sm">
                    <thead className="border-b border-border bg-secondary/60 text-left text-xs font-bold text-zinc-700">
                      <tr>
                        <th className="sticky left-0 z-20 min-w-[220px] max-w-[280px] border-r border-border bg-secondary px-4 py-3 text-left">
                          Nama Proyek
                        </th>
                        <th className="w-12 px-4 py-3 text-left">No.</th>
                        <th className="px-4 py-3 text-left">Kode Proyek</th>
                        <th className="px-4 py-3 text-left">Wilayah</th>
                        <th className="px-4 py-3 text-left">Instansi</th>
                        <th className="px-4 py-3 text-left">Status Analisis</th>
                        <th className="px-4 py-3 text-left">Tingkat Risiko</th>
                        <th className="px-4 py-3 text-left">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {paginatedQueueProjects.map(({ project, analysis, statusKey }, idx) => {
                        const rowNum = (safeQueuePage - 1) * PAGE_SIZE + idx + 1;
                        const isRowBusy = isProcessing && activeSingleId === project.id;

                        return (
                          <tr
                            key={project.id}
                            className="group transition-colors hover:bg-secondary/40"
                          >
                            <td className="sticky left-0 z-10 min-w-[220px] max-w-[280px] border-r border-border bg-card px-4 py-3.5 shadow-[4px_0_10px_-6px_rgba(0,0,0,0.08)] transition-colors group-hover:bg-zinc-50">
                              <Link
                                href={`/admin/projects/${project.id}`}
                                className="font-bold text-foreground transition-colors hover:text-primary"
                              >
                                {project.name}
                              </Link>
                              {analysis?.jobLastError && statusKey === "failed" && (
                                <p className="mt-0.5 line-clamp-1 text-[11px] font-medium text-primary">
                                  {analysis.jobLastError}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs font-medium text-zinc-500 tabular-nums">
                              {rowNum}
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs font-semibold text-foreground tabular-nums whitespace-nowrap">
                              {project.code}
                            </td>
                            <td className="px-4 py-3.5 text-xs font-medium text-zinc-700">
                              {project.regionName}
                            </td>
                            <td className="px-4 py-3.5 text-xs font-medium text-zinc-700">
                              {project.agencyName}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <AnalysisStatusPill status={statusKey} />
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              {analysis ? (
                                <RiskBadgePill riskLevel={analysis.riskLevel} />
                              ) : (
                                <span className="text-xs font-medium text-zinc-400">—</span>
                              )}
                            </td>
                            <td className="px-4 py-3.5 text-left whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                {statusKey === "processing" ? (
                                  <Button type="button" variant="outline" size="sm" disabled>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    <span>Diproses</span>
                                  </Button>
                                ) : statusKey === "pending" ? (
                                  <span className="text-xs font-medium text-zinc-600">
                                    Dalam antrean
                                  </span>
                                ) : statusKey === "failed" ? (
                                  <Button
                                    type="button"
                                    variant="dark"
                                    size="sm"
                                    disabled={!canRunAnalysis || isProcessing}
                                    onClick={() => void runAnalysisAction("single", project.id)}
                                  >
                                    <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                                    <span>Coba Lagi</span>
                                  </Button>
                                ) : analysis ? (
                                  <>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={() => setSelectedAnalysisId(project.id)}
                                    >
                                      <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                                      <span>Lihat Hasil</span>
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="dark"
                                      size="sm"
                                      disabled={!canRunAnalysis || isProcessing}
                                      onClick={() => void runAnalysisAction("single", project.id)}
                                    >
                                      {isRowBusy ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                      ) : (
                                        <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                                      )}
                                      <span>Analisis Ulang</span>
                                    </Button>
                                  </>
                                ) : (
                                  <Button
                                    type="button"
                                    variant="dark"
                                    size="sm"
                                    disabled={!canRunAnalysis || isProcessing}
                                    onClick={() => void runAnalysisAction("single", project.id)}
                                  >
                                    {isRowBusy ? (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                      <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                                    )}
                                    <span>Analisis</span>
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>

              {/* Mobile Cards (Mode 2) */}
              <div className="space-y-3 md:hidden">
                {paginatedQueueProjects.map(({ project, analysis, statusKey }, idx) => {
                  const rowNum = (safeQueuePage - 1) * PAGE_SIZE + idx + 1;
                  const isRowBusy = isProcessing && activeSingleId === project.id;
                  return (
                    <Card key={project.id} className="border-border bg-card">
                      <CardContent className="space-y-3 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-mono text-xs font-medium text-zinc-500 tabular-nums">
                              #{rowNum} · {project.code}
                            </p>
                            <p className="mt-0.5 font-bold text-foreground">{project.name}</p>
                            <p className="mt-0.5 text-xs font-medium text-zinc-600">
                              {project.agencyName} · {project.regionName}
                            </p>
                          </div>
                          <AnalysisStatusPill status={statusKey} />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                          {analysis ? (
                            <RiskBadgePill riskLevel={analysis.riskLevel} />
                          ) : (
                            <span className="text-xs font-medium text-zinc-400">
                              Belum ada skor risiko
                            </span>
                          )}

                          <div className="flex flex-wrap items-center gap-1.5">
                            {statusKey === "processing" ? (
                              <Button type="button" variant="outline" size="sm" disabled>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                <span>Diproses</span>
                              </Button>
                            ) : statusKey === "pending" ? (
                              <span className="text-xs font-medium text-zinc-600">
                                Dalam antrean
                              </span>
                            ) : analysis ? (
                              <>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedAnalysisId(project.id)}
                                >
                                  Lihat Hasil
                                </Button>
                                <Button
                                  type="button"
                                  variant="dark"
                                  size="sm"
                                  disabled={!canRunAnalysis || isProcessing}
                                  onClick={() => void runAnalysisAction("single", project.id)}
                                >
                                  {isRowBusy ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                                  )}
                                  <span>Analisis Ulang</span>
                                </Button>
                              </>
                            ) : (
                              <Button
                                type="button"
                                variant="dark"
                                size="sm"
                                disabled={!canRunAnalysis || isProcessing}
                                onClick={() => void runAnalysisAction("single", project.id)}
                              >
                                {isRowBusy ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                                )}
                                <span>{statusKey === "failed" ? "Coba Lagi" : "Analisis"}</span>
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <AdminPagination
                currentPage={safeQueuePage}
                totalPages={queueTotalPages}
                totalItems={filteredQueueProjects.length}
                pageSize={PAGE_SIZE}
                itemLabel="proyek"
                onPageChange={setQueuePage}
              />
            </>
          )}
        </div>
      )}

      {/* Detailed Risk Analysis Modal */}
      <RiskAnalysisDetailModal
        item={selectedAnalysis}
        isReanalyzing={
          Boolean(selectedAnalysis) &&
          isProcessing &&
          activeSingleId === selectedAnalysis?.projectId
        }
        canAnalyze={canRunAnalysis && !isProcessing}
        onClose={() => setSelectedAnalysisId(null)}
        onReanalyze={(projectId) => void runAnalysisAction("single", projectId)}
      />
    </div>
  );
}
