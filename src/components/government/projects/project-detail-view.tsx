"use client";

import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  MapPin,
  Pencil,
  ShieldAlert,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ProjectStatusBadge,
  ReportStatusBadge,
  RiskLevelBadge,
} from "@/components/shared/status-badge";
import { ProgressComparison } from "@/components/shared/progress-comparison";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import {
  formatCurrencyFull,
  formatPercentage,
} from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import { ANOMALY_LABELS } from "@/lib/constants/project-status";
import { useGovernmentDemoStore } from "@/services/government/use-government-demo";

export function ProjectDetailView({ projectId }: { projectId: string }) {
  const store = useGovernmentDemoStore();

  if (!store) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-80" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Skeleton className="h-64 rounded-2xl lg:col-span-2" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  const project = store.projects.find((item) => item.id === projectId);

  if (!project) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <h1 className="text-lg font-bold text-foreground">Proyek tidak ditemukan</h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          Kode atau ID proyek yang diminta tidak tersedia dalam data instansi.
        </p>
        <Link
          href="/government/projects"
          className={buttonVariants({ variant: "outline", className: "mt-4" })}
        >
          Kembali ke Daftar Proyek
        </Link>
      </div>
    );
  }

  const risk = calculateProjectRisk({
    startDate: project.startDate,
    endDate: project.endDate,
    actualProgress: project.progress,
    budgetCeiling: project.budgetCeiling,
    realization: project.realization,
  });

  const relatedReports = store.reports.filter((report) => report.projectId === project.id);
  const isOverrun = project.realization > project.budgetCeiling;
  const remainingBudget = project.budgetCeiling - project.realization;

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="min-w-0">
          <Link
            href="/government/projects"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 transition-colors duration-150 hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            Kembali ke Daftar Proyek
          </Link>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-zinc-600 tabular-nums">
              {project.code}
            </span>
            <ProjectStatusBadge status={project.status} />
            <RiskLevelBadge riskLevel={risk.riskLevel} />
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {project.name}
          </h1>
          <p className="mt-1.5 text-sm font-medium text-zinc-600">
            {project.region} · {project.category} · Pembaruan terakhir{" "}
            {formatDateId(project.updatedAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/government/projects/${project.id}/edit`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
            Edit Proyek
          </Link>
          <Link
            href={`/government/projects/${project.id}/budget`}
            className={buttonVariants({ variant: "dark", size: "sm" })}
          >
            <Wallet className="h-3.5 w-3.5" strokeWidth={1.75} />
            Perbarui Anggaran
          </Link>
          <Link
            href={`/government/projects/${project.id}/progress`}
            className={buttonVariants({ size: "sm" })}
          >
            <TrendingUp className="h-3.5 w-3.5" strokeWidth={1.75} />
            Perbarui Progres
          </Link>
        </div>
      </div>

      {/* Anomaly Alert Banner */}
      {risk.anomalies.length > 0 && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50/80 p-4 sm:p-5"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-primary"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-red-900">
                Indikator Risiko &amp; Anomali Terdeteksi Otomatis
              </p>
              <p className="mt-1 text-xs font-medium text-red-800">
                Sistem mendeteksi deviasi jadwal atau anggaran berdasarkan data kontrak dan
                realisasi terakhir.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {risk.anomalies.map((anomaly) => (
                  <span
                    key={anomaly}
                    className="inline-flex items-center rounded-full border border-red-200 bg-white px-2.5 py-0.5 text-xs font-bold text-red-700"
                  >
                    {ANOMALY_LABELS[anomaly]}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 columns: Progress, Budget, History */}
        <div className="space-y-6 lg:col-span-2">
          {/* Progress & Budget Summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <section className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-foreground">Progres Fisik Lapangan</h2>
                <Link
                  href={`/government/projects/${project.id}/progress`}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Perbarui
                </Link>
              </div>
              <p className="mt-3 text-3xl font-bold text-foreground tabular-nums">
                {project.progress}%
              </p>
              <div className="mt-3">
                <ProgressComparison
                  actualProgress={project.progress}
                  targetProgress={risk.targetProgress}
                />
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-foreground">Serapan Anggaran</h2>
                <Link
                  href={`/government/projects/${project.id}/budget`}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Perbarui
                </Link>
              </div>
              <p
                className={
                  isOverrun
                    ? "mt-3 text-3xl font-bold text-primary tabular-nums"
                    : "mt-3 text-3xl font-bold text-foreground tabular-nums"
                }
              >
                {formatPercentage(risk.budgetAbsorptionRate, 1)}
              </p>
              <div className="mt-3 space-y-1 text-xs font-medium text-zinc-700 tabular-nums">
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-600">Realisasi</span>
                  <span className="font-bold text-foreground">
                    {formatCurrencyFull(project.realization)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-600">Pagu Anggaran</span>
                  <span>{formatCurrencyFull(project.budgetCeiling)}</span>
                </div>
                <div className="flex justify-between gap-2 border-t border-border pt-1.5">
                  <span className="text-zinc-600">
                    {isOverrun ? "Kelebihan Pagu" : "Sisa Pagu"}
                  </span>
                  <span className={isOverrun ? "font-bold text-primary" : "text-foreground"}>
                    {formatCurrencyFull(Math.abs(remainingBudget))}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Description */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="text-base font-bold text-foreground">Lingkup Pekerjaan</h2>
            <p className="mt-2 text-sm font-medium leading-relaxed text-zinc-700">
              {project.description}
            </p>
          </section>

          {/* Riwayat Pembaruan Proyek */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-foreground">
                  Riwayat Pembaruan Proyek
                </h2>
                <p className="mt-0.5 text-xs font-medium text-zinc-600">
                  Log kronologis pembaruan progres fisik dan penyesuaian anggaran.
                </p>
              </div>
              <span className="text-xs font-medium text-zinc-600 tabular-nums">
                {project.updates.length} catatan
              </span>
            </div>

            {project.updates.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-secondary/35 p-6 text-center">
                <Clock
                  className="mx-auto h-5 w-5 text-zinc-500"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-bold text-foreground">
                  Belum ada riwayat pembaruan
                </p>
                <p className="mt-1 text-xs font-medium text-zinc-600">
                  Tambahkan pembaruan progres fisik pertama untuk mencatat perkembangan proyek ini.
                </p>
              </div>
            ) : (
              <ol className="space-y-4">
                {project.updates.map((update) => (
                  <li
                    key={update.id}
                    className="relative rounded-xl border border-border bg-background p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full bg-foreground px-2.5 py-0.5 text-xs font-bold text-background tabular-nums">
                        Progres {update.progress}%
                      </span>
                      <span className="text-xs font-medium text-zinc-600">
                        {formatDateId(update.createdAt)} · {update.updatedByName}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm font-medium leading-relaxed text-foreground">
                      {update.notes}
                    </p>
                    {update.evidenceCaption && (
                      <p className="mt-1.5 text-xs font-medium text-zinc-600">
                        Bukti lapangan: {update.evidenceCaption}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        {/* Right column: Photo, Metadata & Linked Reports */}
        <div className="space-y-6">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="relative aspect-[16/10] w-full bg-secondary">
              <Image
                src={project.imageUrl}
                alt={project.name}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 33vw"
              />
            </div>
            <div className="space-y-3 p-5 text-sm">
              <div className="flex items-start gap-2.5">
                <Building2
                  className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500"
                  strokeWidth={1.75}
                />
                <div>
                  <p className="text-xs font-medium text-zinc-600">Kontraktor Pelaksana</p>
                  <p className="font-bold text-foreground">{project.contractor}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" strokeWidth={1.75} />
                <div>
                  <p className="text-xs font-medium text-zinc-600">Sumber Pendanaan</p>
                  <p className="font-bold text-foreground">{project.fundingSource}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Calendar
                  className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500"
                  strokeWidth={1.75}
                />
                <div>
                  <p className="text-xs font-medium text-zinc-600">Jadwal Kontrak</p>
                  <p className="font-bold text-foreground">
                    {formatDateId(project.startDate)} — {formatDateId(project.endDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" strokeWidth={1.75} />
                <div>
                  <p className="text-xs font-medium text-zinc-600">Koordinat Lokasi</p>
                  <p className="font-mono text-xs font-bold text-foreground tabular-nums">
                    {project.latitude.toFixed(4)}, {project.longitude.toFixed(4)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Linked Citizen Reports */}
          <section className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-foreground">Laporan Warga Terkait</h2>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold text-foreground tabular-nums">
                {relatedReports.length}
              </span>
            </div>

            {relatedReports.length === 0 ? (
              <p className="mt-3 text-xs font-medium text-zinc-600">
                Belum ada laporan masyarakat untuk proyek ini.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {relatedReports.map((report) => (
                  <Link
                    key={report.id}
                    href={`/government/reports/${report.id}`}
                    className="block rounded-xl border border-border bg-background p-3 transition-colors duration-150 hover:border-zinc-300"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-zinc-600">
                        {formatDateId(report.createdAt)}
                      </span>
                      <ReportStatusBadge status={report.status} />
                    </div>
                    <p className="mt-1.5 text-xs font-bold text-foreground">{report.title}</p>
                  </Link>
                ))}
              </div>
            )}

            <Link
              href="/government/reports"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "mt-4 w-full",
              })}
            >
              <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.75} />
              Buka Antrean Laporan
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
