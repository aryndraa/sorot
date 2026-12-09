"use client";

import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FolderKanban,
  Inbox,
  Plus,
  ShieldAlert,
  Wrench,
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
import { buttonVariants } from "@/components/ui/button";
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

  const chartData = projectsWithRisk
    .filter(({ project }) => !project.isPlanned)
    .map(({ project, risk }) => ({
      code: project.code.replace("BLI-", ""),
      name: project.name,
      progresAktual: project.progress,
      targetJadwal: Math.round(risk.targetProgress),
      serapanAnggaran: Math.round(risk.budgetAbsorptionRate),
    }));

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
      accent: "text-emerald-700 bg-emerald-50",
    },
    {
      label: "Terlambat / Berisiko",
      value: riskyProjects.length,
      helper: "Perlu evaluasi jadwal atau anggaran",
      icon: AlertTriangle,
      accent: "text-primary bg-red-50",
    },
  ];

  const reportKpis = [
    {
      label: "Laporan Masuk",
      value: receivedReports,
      icon: Inbox,
      tone: "text-foreground",
    },
    {
      label: "Perlu Ditinjau",
      value: reviewQueueReports,
      icon: Clock,
      tone: "text-primary",
    },
    {
      label: "Ditindaklanjuti",
      value: inProgressReports,
      icon: Wrench,
      tone: "text-amber-700",
    },
    {
      label: "Selesai",
      value: resolvedReports,
      icon: ClipboardCheck,
      tone: "text-emerald-700",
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
            Lihat Antrean Laporan
          </Link>
          <Link href="/government/projects/create" className={buttonVariants()}>
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            Tambah Proyek
          </Link>
        </div>
      </div>

      {/* 4 Project KPI Cards */}
      <section aria-label="Ringkasan Proyek Instansi">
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

      {/* 4 Report Summary Cards */}
      <section aria-label="Ringkasan Laporan Masyarakat">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-foreground">Status Laporan Masyarakat</h2>
          <Link
            href="/government/reports"
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 transition-colors duration-150 hover:text-foreground"
          >
            Kelola semua laporan
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {reportKpis.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-2xl border border-border bg-secondary/45 px-4 py-4"
              >
                <div>
                  <p className="text-xs font-medium text-zinc-600">{item.label}</p>
                  <p className={cn("mt-1 text-2xl font-bold tabular-nums", item.tone)}>
                    {item.value}
                  </p>
                </div>
                <Icon className={cn("h-5 w-5", item.tone)} strokeWidth={1.75} aria-hidden="true" />
              </div>
            );
          })}
        </div>
      </section>

      {/* Recharts: Progres Aktual vs Target Jadwal & Serapan Anggaran */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Progres Aktual vs Target Jadwal &amp; Serapan Anggaran
            </h2>
            <p className="mt-0.5 text-xs font-medium text-zinc-600">
              Perbandingan persentase capaian fisik terhadap target jadwal dan serapan pagu proyek aktif.
            </p>
          </div>
          <span className="text-xs font-medium text-zinc-600 tabular-nums">
            {chartData.length} proyek aktif/selesai
          </span>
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
                data={chartData}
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
                  formatter={(value, name) => {
                    const labels: Record<string, string> = {
                      progresAktual: "Progres Aktual",
                      targetJadwal: "Target Jadwal",
                      serapanAnggaran: "Serapan Anggaran",
                    };
                    const key = String(name);
                    return [`${value}%`, labels[key] ?? key];
                  }}
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#E4E4E7",
                    backgroundColor: "#FFFFFF",
                    fontSize: "12px",
                    fontWeight: 500,
                    color: "#0D0D0F",
                  }}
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
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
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
              {riskyProjects.map(({ project, risk }) => (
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

                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                    <Link
                      href={`/government/projects/${project.id}/progress`}
                      className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary"
                    >
                      Perbarui Progres
                    </Link>
                    <Link
                      href={`/government/projects/${project.id}/budget`}
                      className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary"
                    >
                      Perbarui Anggaran
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Antrean Laporan Prioritas */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-foreground">Antrean Laporan Prioritas</h2>
              <p className="mt-0.5 text-xs font-medium text-zinc-600">
                Laporan warga aktif yang menunggu verifikasi atau penyelesaian lapangan.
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
                <Link
                  key={report.id}
                  href={`/government/reports/${report.id}`}
                  className="block rounded-xl border border-border bg-background p-4 transition-colors duration-150 hover:border-zinc-300"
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
                    {report.projectCode} — {report.projectName}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
