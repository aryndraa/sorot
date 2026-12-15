"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldAlert, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProgressComparison } from "@/components/shared/progress-comparison";
import { ProjectStatusBadge, RiskLevelBadge } from "@/components/shared/status-badge";
import { AdminFilterBar } from "@/components/admin/admin-filter-bar";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AdminSelect } from "@/components/admin/admin-select";
import { AiRiskOversightPanel } from "@/components/admin/projects/ai-risk-oversight-panel";
import { ANOMALY_LABELS } from "@/lib/constants/project-status";
import { formatCurrencyCompact } from "@/lib/helpers/format-currency";
import { cn } from "@/lib/utils";
import type { AnomalyIndicator } from "@/types/project.types";
import type { AdminProjectItem } from "@/services/admin/admin-projects.service";
import type { AdminAiRiskOverviewData } from "@/types/ai.types";

const RISK_ORDER = { high: 0, medium: 1, low: 2 } as const;
const OVERSIGHT_PAGE_SIZE = 6;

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
  const [activeTab, setActiveTab] = useState<"ai" | "anomaly">("ai");
  const [search, setSearch] = useState("");
  const [anomalyFilter, setAnomalyFilter] = useState<"all" | AnomalyIndicator>("all");
  const [agencyFilter, setAgencyFilter] = useState("all");
  const [regionFilter, setRegionFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const anomalousProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects
      .filter((p) => p.anomalies.length > 0 || p.riskLevel !== "low")
      .filter((p) => {
        if (anomalyFilter !== "all" && !p.anomalies.includes(anomalyFilter)) return false;
        if (agencyFilter !== "all" && p.agencyId !== agencyFilter) return false;
        if (regionFilter !== "all" && p.regionId !== regionFilter) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.agencyName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => RISK_ORDER[a.riskLevel] - RISK_ORDER[b.riskLevel] || a.progressGap - b.progressGap);
  }, [projects, anomalyFilter, agencyFilter, regionFilter, search]);

  const totalPages = Math.max(1, Math.ceil(anomalousProjects.length / OVERSIGHT_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedAnomalousProjects = useMemo(
    () =>
      anomalousProjects.slice(
        (safePage - 1) * OVERSIGHT_PAGE_SIZE,
        safePage * OVERSIGHT_PAGE_SIZE
      ),
    [anomalousProjects, safePage]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Pengawasan Proyek Berisiko
          </h1>
          <p className="mt-1 text-sm font-medium text-zinc-600">
            Analisis risiko berbasis Gemini AI dan indikator anomali lintas dinas, diurutkan dari risiko tertinggi.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-border bg-card p-1">
          <button
            type="button"
            onClick={() => setActiveTab("ai")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
              activeTab === "ai"
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Analisis Risiko AI</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("anomaly")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
              activeTab === "anomaly"
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Indikator Anomali ({anomalousProjects.length})</span>
          </button>
        </div>
      </div>

      {activeTab === "ai" ? (
        <AiRiskOversightPanel
          initialOverview={aiOverview}
          migrationMissing={aiMigrationMissing}
        />
      ) : (
        <>

      <AdminFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari proyek atau dinas..."
      >
        <AdminSelect
          ariaLabel="Filter indikator anomali"
          value={anomalyFilter}
          onChange={(v) => setAnomalyFilter(v as "all" | AnomalyIndicator)}
          className="h-9 w-full rounded-xl text-xs sm:w-auto sm:max-w-[210px]"
          options={[
            { value: "all", label: "Semua Indikator Anomali" },
            ...(Object.keys(ANOMALY_LABELS) as AnomalyIndicator[]).map((key) => ({
              value: key,
              label: ANOMALY_LABELS[key],
            })),
          ]}
        />

        <AdminSelect
          ariaLabel="Filter instansi"
          value={agencyFilter}
          onChange={setAgencyFilter}
          className="h-9 w-full rounded-xl text-xs sm:w-auto sm:max-w-[200px]"
          options={[
            { value: "all", label: "Semua Instansi" },
            ...agencies.map((a) => ({ value: a.id, label: a.name })),
          ]}
        />

        <AdminSelect
          ariaLabel="Filter wilayah"
          value={regionFilter}
          onChange={setRegionFilter}
          className="h-9 w-full rounded-xl text-xs sm:w-auto sm:max-w-[180px]"
          options={[
            { value: "all", label: "Semua Wilayah" },
            ...regions.map((r) => ({ value: r.id, label: r.name })),
          ]}
        />
      </AdminFilterBar>

      {anomalousProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-bold text-foreground">Tidak ada proyek beranomali</p>
          <p className="mt-1 text-xs font-medium text-zinc-600">
            Tidak ada proyek yang cocok dengan filter pengawasan saat ini.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {paginatedAnomalousProjects.map((project) => (
              <Card key={project.id} className="flex h-full flex-col border-border bg-card">
                <CardContent className="flex flex-1 flex-col p-5 md:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium tabular-nums text-zinc-500">{project.code}</p>
                      <h2 className="mt-0.5 text-base font-bold text-foreground">{project.name}</h2>
                      <p className="mt-0.5 text-xs font-medium text-zinc-600">
                        {project.agencyName} · {project.regionName}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                      <RiskLevelBadge riskLevel={project.riskLevel} />
                      <ProjectStatusBadge status={project.status} />
                    </div>
                  </div>

                  {project.anomalies.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.anomalies.map((anomaly) => (
                        <span
                          key={anomaly}
                          className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-medium text-primary"
                        >
                          {ANOMALY_LABELS[anomaly]}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto pt-4">
                    <ProgressComparison
                      actualProgress={project.progress}
                      targetProgress={project.targetProgress}
                    />

                    <p className="mt-4 text-xs font-medium tabular-nums text-zinc-600">
                      Pagu {formatCurrencyCompact(project.budgetCeiling)} · Realisasi{" "}
                      {formatCurrencyCompact(project.realization)}
                    </p>

                    <div className="mt-3 border-t border-border pt-3">
                      <Link
                        href={`/admin/projects/${project.id}`}
                        className={cn(
                          buttonVariants({ variant: "dark", size: "sm" }),
                          "w-full justify-center"
                        )}
                      >
                        <span>Detail Pengawasan</span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <AdminPagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={anomalousProjects.length}
            pageSize={OVERSIGHT_PAGE_SIZE}
            itemLabel="proyek"
            onPageChange={setCurrentPage}
          />
        </>
      )}
        </>
      )}
    </div>
  );
}
