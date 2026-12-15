"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, ShieldAlert, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ProgressComparison } from "@/components/shared/progress-comparison";
import { ProjectStatusBadge, RiskLevelBadge } from "@/components/shared/status-badge";
import { AiRiskOversightPanel } from "@/components/admin/projects/ai-risk-oversight-panel";
import { ANOMALY_LABELS } from "@/lib/constants/project-status";
import { formatCurrencyCompact } from "@/lib/helpers/format-currency";
import { cn } from "@/lib/utils";
import type { AnomalyIndicator } from "@/types/project.types";
import type { AdminProjectItem } from "@/services/admin/admin-projects.service";
import type { AdminAiRiskOverviewData } from "@/types/ai.types";

const RISK_ORDER = { high: 0, medium: 1, low: 2 } as const;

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

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5">
        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500"
            strokeWidth={1.75}
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari proyek atau dinas..."
            className="pl-9"
          />
        </div>

        <select
          aria-label="Filter indikator anomali"
          value={anomalyFilter}
          onChange={(e) => setAnomalyFilter(e.target.value as "all" | AnomalyIndicator)}
          className="h-9 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
        >
          <option value="all">Semua Indikator Anomali</option>
          {(Object.keys(ANOMALY_LABELS) as AnomalyIndicator[]).map((key) => (
            <option key={key} value={key}>
              {ANOMALY_LABELS[key]}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter instansi"
          value={agencyFilter}
          onChange={(e) => setAgencyFilter(e.target.value)}
          className="h-9 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
        >
          <option value="all">Semua Instansi</option>
          {agencies.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter wilayah"
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          className="h-9 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
        >
          <option value="all">Semua Wilayah</option>
          {regions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>

      {anomalousProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-bold text-foreground">Tidak ada proyek beranomali</p>
          <p className="mt-1 text-xs font-medium text-zinc-600">
            Tidak ada proyek yang cocok dengan filter pengawasan saat ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {anomalousProjects.map((project) => (
            <Card key={project.id} className="border-border bg-card">
              <CardContent className="p-5 md:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium tabular-nums text-zinc-500">{project.code}</p>
                    <h2 className="mt-0.5 text-base font-bold text-foreground">{project.name}</h2>
                    <p className="mt-0.5 text-xs font-medium text-zinc-600">
                      {project.agencyName} · {project.regionName}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <RiskLevelBadge riskLevel={project.riskLevel} />
                    <ProjectStatusBadge status={project.status} />
                  </div>
                </div>

                {project.anomalies.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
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

                <div className="mt-4">
                  <ProgressComparison
                    actualProgress={project.progress}
                    targetProgress={project.targetProgress}
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                  <span className="font-medium tabular-nums text-zinc-600">
                    Pagu {formatCurrencyCompact(project.budgetCeiling)} · Realisasi{" "}
                    {formatCurrencyCompact(project.realization)}
                  </span>
                  <Link
                    href={`/admin/projects/${project.id}`}
                    className="inline-flex items-center gap-1 font-bold text-foreground hover:text-primary"
                  >
                    Detail Pengawasan
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
        </>
      )}
    </div>
  );
}
