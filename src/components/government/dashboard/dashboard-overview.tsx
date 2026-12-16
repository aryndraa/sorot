"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  Plus,
  ShieldAlert,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ProjectStatusBadge,
  ReportStatusBadge,
  RiskLevelBadge,
} from "@/components/shared/status-badge";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import {
  formatCurrencyCompact,
  formatPercentage,
} from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import { ANOMALY_LABELS } from "@/lib/constants/project-status";
import {
  PRIORITY_LABELS,
  PRIORITY_ORDER,
} from "@/services/government/government-demo.service";
import { useGovernmentDemoStore } from "@/services/government/use-government-demo";
import type { ReportPriority } from "@/lib/constants/report-status";

const PRIORITY_STYLES: Record<ReportPriority, string> = {
  critical: "border-red-200 bg-red-50 text-red-700",
  high: "border-amber-200 bg-amber-50 text-amber-800",
  medium: "border-zinc-200 bg-zinc-100 text-zinc-700",
  low: "border-zinc-200 bg-white text-zinc-600",
};

interface ChartDatum {
  id: string;
  code: string;
  fullCode: string;
  name: string;
  progresAktual: number;
  targetJadwal: number;
  serapanAnggaran: number;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{
    dataKey?: string | number;
    value?: number | string;
    color?: string;
    payload?: ChartDatum;
  }>;
}

function ProjectComparisonTooltip({ active, payload }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const project = payload[0]?.payload;
  if (!project) return null;

  const labels: Record<string, string> = {
    progresAktual: "Progres Aktual",
    targetJadwal: "Target Jadwal",
    serapanAnggaran: "Serapan Anggaran",
  };

  return (
    <div className="min-w-[230px] rounded-xl border border-border bg-card p-3.5 text-xs shadow-lg">
      <p className="font-mono text-[11px] font-semibold text-zinc-500 tabular-nums">
        {project.fullCode}
      </p>
      <p className="mt-0.5 line-clamp-2 font-bold text-foreground">{project.name}</p>

      <div className="mt-2.5 space-y-1.5 border-t border-border pt-2">
        {payload.map((entry) => {
          const key = String(entry.dataKey ?? "");
          return (
            <div key={key} className="flex items-center justify-between gap-4 tabular-nums">
              <span className="flex items-center gap-1.5 font-medium text-zinc-600">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.color ?? "#0D0D0F" }}
                />
                {labels[key] ?? key}
              </span>
              <span className="font-bold text-foreground">{entry.value}%</span>
            </div>
          );
        })}
      </div>

      <Link
        href={`/government/projects/${project.id}`}
        className="mt-3 inline-flex w-full items-center justify-between rounded-lg bg-foreground px-2.5 py-1.5 text-[11px] font-semibold text-background transition-opacity hover:opacity-90"
      >
        <span>Lihat Detail Proyek</span>
        <ArrowRight className="h-3 w-3" strokeWidth={2} />
      </Link>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <Skeleton className="h-10 w-40 rounded-full" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-32 rounded-2xl" />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-24 rounded-2xl" />
        ))}
      </div>

      <Skeleton className="h-80 rounded-2xl" />
    </div>
  );
}

export function DashboardOverview() {
  const store = useGovernmentDemoStore();
  const [chartGroupPage, setChartGroupPage] = useState(0);
  const [chartGroupSize, setChartGroupSize] = useState(7);

  useEffect(() => {
    const updateSize = () => {
      if (window.innerWidth < 640) setChartGroupSize(4);
      else if (window.innerWidth < 1024) setChartGroupSize(5);
      else setChartGroupSize(7);
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  if (!store) {
    return <DashboardSkeleton />;
  }

  const projectsWithRisk = store.projects.map((project) => ({
    project,
    risk: calculateProjectRisk({
      startDate: project.startDate,
      endDate: project.endDate,
      actualProgress: project.progress,
      budgetCeiling: project.budgetCeiling,
      realization: project.realization,
    }),
  }));

  const totalProjects = store.projects.length;
  const ongoingProjects = store.projects.filter((p) => p.status === "ongoing").length;
  const completedProjects = store.projects.filter((p) => p.status === "completed").length;
  const riskyProjects = projectsWithRisk.filter(
    ({ project, risk }) =>
      project.status === "delayed" || risk.riskLevel === "high" || risk.riskLevel === "medium"
  );

  const totalBudget = store.projects.reduce((acc, p) => acc + p.budgetCeiling, 0);
  const totalRealization = store.projects.reduce((acc, p) => acc + p.realization, 0);
  const overallAbsorption = totalBudget > 0 ? (totalRealization / totalBudget) * 100 : 0;

  const receivedReports = store.reports.filter((r) => r.status === "received").length;
  const reviewQueueReports = store.reports.filter(
    (r) => r.status === "received" || r.status === "verified"
  ).length;
  const inProgressReports = store.reports.filter((r) => r.status === "in_progress").length;
  const resolvedReports = store.reports.filter((r) => r.status === "resolved").length;

  const chartData: ChartDatum[] = projectsWithRisk
    .filter(({ project }) => !project.isPlanned)
    .map(({ project, risk }) => ({
      id: project.id,
      code: project.code.replace("BLI-", ""),
      fullCode: project.code,
      name: project.name,
      progresAktual: project.progress,
      targetJadwal: Math.round(risk.targetProgress),
      serapanAnggaran: Math.round(risk.budgetAbsorptionRate),
    }));

  const totalChartGroups = Math.max(1, Math.ceil(chartData.length / chartGroupSize));
  const safeChartGroup = Math.min(chartGroupPage, totalChartGroups - 1);
  const chartStartIdx = safeChartGroup * chartGroupSize;
  const visibleChartData = chartData.slice(chartStartIdx, chartStartIdx + chartGroupSize);
  const chartRangeLabel =
    chartData.length > 0
      ? `${chartStartIdx + 1}–${Math.min(chartStartIdx + chartGroupSize, chartData.length)} dari ${chartData.length} proyek`
      : "0 proyek";

  const priorityReports = [...store.reports]
    .filter((report) => report.status !== "resolved" && report.status !== "rejected")
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority])
    .slice(0, 4);

  const projectKpis = [
    {
      label: "Total Proyek",
      value: totalProjects,
      helper: `Total pagu ${formatCurrencyCompact(totalBudget)}`,
      icon: FolderKanban,
      accent: "text-foreground bg-secondary",
    },
    {
      label: "Proyek Berjalan",
      value: ongoingProjects,
      helper: `Serapan rata-rata ${formatPercentage(overallAbsorption, 1)}`,
      icon: Activity,
      accent: "text-foreground bg-secondary",
    },
    {
      label: "Proyek Selesai",
      value: completedProjects,
      helper: "Telah serah terima lapangan",
      icon: CheckCircle2,
      accent: "text-foreground bg-secondary",
    },
    {
      label: "Terlambat / Berisiko",
      value: riskyProjects.length,
      helper: "Perlu evaluasi jadwal atau anggaran",
      icon: AlertTriangle,
      accent:
        riskyProjects.length > 0
          ? "text-primary bg-red-50"
          : "text-foreground bg-secondary",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Dashboard Instansi
          </h1>
          <p className="mt-1.5 text-sm font-medium text-zinc-600">
            Ringkasan progres proyek, serapan anggaran, dan antrean laporan warga untuk{" "}
            <span className="text-foreground">{store.agency.name}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/government/reports"
            className={buttonVariants({ variant: "outline" })}
          >
            <span>Lihat Antrean Laporan</span>
          </Link>
          <Link href="/government/projects/create" className={buttonVariants({ variant: "dark" })}>
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            <span>Tambah Proyek</span>
          </Link>
        </div>
      </div>

      {/* 4 Project KPI Cards */}
      <section aria-label="Ringkasan Proyek Instansi" data-tutorial-target="gov-kpi-grid">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {projectKpis.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-2xl border border-border bg-card p-5 transition-colors duration-150 hover:border-zinc-300"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-zinc-600">{item.label}</span>
                  <span
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl",
                      item.accent
                    )}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight text-foreground tabular-nums">
                  {item.value}
                </p>
                <p className="mt-1.5 text-xs font-medium text-zinc-600 tabular-nums">
                  {item.helper}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recharts: Progres Aktual vs Target Jadwal & Serapan Anggaran (Grouped Prev/Next) */}
      <section
        data-tutorial-target="gov-progress-chart"
        className="rounded-2xl border border-border bg-card p-5 sm:p-6"
      >
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Progres Aktual vs Target Jadwal &amp; Serapan Anggaran
            </h2>
            <p className="mt-0.5 text-xs font-medium text-zinc-600">
              Perbandingan persentase capaian fisik terhadap target jadwal dan serapan pagu proyek aktif.
            </p>
          </div>

          {chartData.length > 0 && (
            <div className="flex items-center gap-2 self-start sm:self-center">
              <span className="text-xs font-medium text-zinc-600 tabular-nums">
                {chartRangeLabel}
              </span>
              <div className="inline-flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  disabled={safeChartGroup <= 0}
                  onClick={() => setChartGroupPage((prev) => Math.max(0, prev - 1))}
                  aria-label="Kelompok proyek sebelumnya"
                  className="h-8 w-8"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  disabled={safeChartGroup >= totalChartGroups - 1}
                  onClick={() =>
                    setChartGroupPage((prev) => Math.min(totalChartGroups - 1, prev + 1))
                  }
                  aria-label="Kelompok proyek berikutnya"
                  className="h-8 w-8"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
                </Button>
              </div>
            </div>
          )}
        </div>

        {chartData.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-secondary/30 p-6 text-center">
            <p className="text-sm font-bold text-foreground">Belum ada data proyek aktif</p>
            <p className="mt-1 text-xs font-medium text-zinc-600">
              Tambahkan proyek pembangunan untuk melihat grafik capaian.
            </p>
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={visibleChartData}
                margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
                barGap={4}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                <XAxis
                  dataKey="code"
                  tick={{ fill: "#3F3F46", fontSize: 12, fontWeight: 500 }}
                  axisLine={{ stroke: "#E4E4E7" }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 120]}
                  tickFormatter={(value: number) => `${value}%`}
                  tick={{ fill: "#52525B", fontSize: 12, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  wrapperStyle={{ pointerEvents: "auto", zIndex: 30 }}
                  content={({ active, payload }) => (
                    <ProjectComparisonTooltip
                      active={active}
                      payload={payload as ChartTooltipProps["payload"]}
                    />
                  )}
                />
                <Legend
                  formatter={(value: string) => {
                    const labels: Record<string, string> = {
                      progresAktual: "Progres Aktual (%)",
                      targetJadwal: "Target Jadwal (%)",
                      serapanAnggaran: "Serapan Anggaran (%)",
                    };
                    return labels[value] ?? value;
                  }}
                  wrapperStyle={{ fontSize: "12px", fontWeight: 500, paddingTop: "12px" }}
                />
                <Bar
                  dataKey="progresAktual"
                  fill="#0D0D0F"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="targetJadwal"
                  fill="#A1A1AA"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="serapanAnggaran"
                  fill="#E62E2D"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Two-Column Operational Watchlists */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Sorotan Proyek Berisiko */}
        <section
          data-tutorial-target="gov-risky-projects"
          className="rounded-2xl border border-border bg-card p-5 sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-foreground">Sorotan Proyek Berisiko</h2>
              <p className="mt-0.5 text-xs font-medium text-zinc-600">
                Terdeteksi otomatis dari selisih jadwal, tenggat, atau serapan anggaran.
              </p>
            </div>
            <Link
              href="/government/projects"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-zinc-700 transition-colors duration-150 hover:text-foreground"
            >
              Semua proyek
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </div>

          {riskyProjects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-secondary/35 p-6 text-center">
              <p className="text-sm font-bold text-foreground">Tidak ada proyek berisiko tinggi</p>
              <p className="mt-1 text-xs font-medium text-zinc-600">
                Seluruh proyek instansi berjalan sesuai jadwal dan pagu anggaran.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {riskyProjects.slice(0, 3).map(({ project, risk }) => (
                <div
                  key={project.id}
                  className="rounded-xl border border-border bg-background p-4 transition-colors duration-150 hover:border-zinc-300"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-zinc-600 tabular-nums">
                      {project.code} · {project.region}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <ProjectStatusBadge status={project.status} />
                      <RiskLevelBadge riskLevel={risk.riskLevel} />
                    </div>
                  </div>

                  <Link
                    href={`/government/projects/${project.id}`}
                    className="mt-2 block text-sm font-bold text-foreground transition-colors duration-150 hover:text-primary"
                  >
                    {project.name}
                  </Link>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-zinc-700 tabular-nums">
                    <span>Progres: {project.progress}%</span>
                    <span>Target: {Math.round(risk.targetProgress)}%</span>
                    <span>Serapan: {formatPercentage(risk.budgetAbsorptionRate, 1)}</span>
                  </div>

                  {risk.anomalies.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {risk.anomalies.map((anomaly) => (
                        <span
                          key={anomaly}
                          className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-medium text-red-700"
                        >
                          {ANOMALY_LABELS[anomaly]}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
                    <Link
                      href={`/government/projects/${project.id}/progress`}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "w-full justify-center bg-card"
                      )}
                    >
                      <TrendingUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Perbarui Progres</span>
                    </Link>
                    <Link
                      href={`/government/projects/${project.id}/budget`}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "w-full justify-center bg-card"
                      )}
                    >
                      <Wallet className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Perbarui Anggaran</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Antrean Laporan Prioritas */}
        <section
          data-tutorial-target="gov-priority-reports"
          className="rounded-2xl border border-border bg-card p-5 sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-foreground">Antrean Laporan Prioritas</h2>
              <p className="mt-0.5 text-xs font-medium text-zinc-600 tabular-nums">
                Masuk {receivedReports} · Ditinjau {reviewQueueReports} · Diproses{" "}
                {inProgressReports} · Selesai {resolvedReports}
              </p>
            </div>
            <Link
              href="/government/reports"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-zinc-700 transition-colors duration-150 hover:text-foreground"
            >
              Semua laporan
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </div>

          {priorityReports.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-secondary/35 p-6 text-center">
              <ShieldAlert
                className="mx-auto h-6 w-6 text-zinc-500"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <p className="mt-2 text-sm font-bold text-foreground">Antrean laporan bersih</p>
              <p className="mt-1 text-xs font-medium text-zinc-600">
                Semua laporan masyarakat untuk proyek instansi telah ditindaklanjuti.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {priorityReports.map((report) => (
                <div
                  key={report.id}
                  className="rounded-xl border border-border bg-background p-4 transition-colors duration-150 hover:border-zinc-300"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                      {report.category} · {formatDateId(report.createdAt)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                          PRIORITY_STYLES[report.priority]
                        )}
                      >
                        Prioritas {PRIORITY_LABELS[report.priority]}
                      </span>
                      <ReportStatusBadge status={report.status} />
                    </div>
                  </div>

                  <p className="mt-2 text-sm font-bold text-foreground">{report.title}</p>
                  <p className="mt-1 truncate text-xs font-medium text-zinc-600">
                    {report.projectCode} — {report.projectName} · {report.location}
                  </p>

                  <div className="mt-3 border-t border-border pt-3">
                    <Link
                      href={`/government/reports/${report.id}`}
                      className={cn(
                        buttonVariants({ variant: "dark", size: "sm" }),
                        "w-full justify-center"
                      )}
                    >
                      <span>Tindak Lanjut</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
