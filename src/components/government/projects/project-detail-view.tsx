"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  MapPin,
  Pencil,
  ShieldAlert,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { GovernmentActionMenu } from "@/components/government/government-action-menu";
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
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "mb-5 bg-card",
            })}
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Kembali ke Daftar Proyek</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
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

        <div className="flex shrink-0 items-center gap-2 self-end lg:self-auto">
          <GovernmentActionMenu
            triggerLabel="Aksi pengelolaan proyek"
            triggerVariant="dark"
            items={[
              {
                id: "progress",
                label: "Perbarui Progres & Foto",
                icon: TrendingUp,
                href: `/government/projects/${project.id}/progress`,
              },
              {
                id: "edit",
                label: "Edit Proyek & Dokumen",
                icon: Pencil,
                href: `/government/projects/${project.id}/edit`,
              },
              {
                id: "budget",
                label: "Kelola Anggaran",
                icon: Wallet,
                href: `/government/projects/${project.id}/budget`,
              },
            ]}
          />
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
        {/* Left 2 columns */}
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
                  Perbarui &amp; Upload Foto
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
                  Kelola Rincian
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

          {/* Deskripsi, Lingkup Pekerjaan & Pihak Terlibat */}
          <section className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div>
              <h2 className="text-base font-bold text-foreground">Deskripsi &amp; Lingkup Pekerjaan</h2>
              <p className="mt-2 text-sm font-medium leading-relaxed text-zinc-700">
                {project.description}
              </p>
            </div>

            {project.scopeOfWork.length > 0 && (
              <div className="border-t border-border pt-4">
                <h3 className="text-xs font-bold text-foreground">Poin Lingkup Pekerjaan</h3>
                <ul className="mt-2.5 space-y-2">
                  {project.scopeOfWork.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-sm font-medium text-zinc-700"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-foreground"
                        strokeWidth={1.75}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.stakeholders.length > 0 && (
              <div className="border-t border-border pt-4">
                <h3 className="text-xs font-bold text-foreground">Pihak yang Terlibat</h3>
                <dl className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {project.stakeholders.map((party) => (
                    <div
                      key={`${party.role}-${party.name}`}
                      className="rounded-xl border border-border bg-secondary/45 px-3.5 py-2.5"
                    >
                      <dt className="text-[11px] font-medium text-zinc-600">{party.role}</dt>
                      <dd className="mt-0.5 text-xs font-bold text-foreground">{party.name}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </section>

          {/* Dokumen Pendukung Proyek (Proposal, RAB, Kontrak) */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-foreground">
                  Dokumen Pendukung Proyek
                </h2>
                <p className="mt-0.5 text-xs font-medium text-zinc-600">
                  Proposal proyek, dokumen kontrak, dan berkas teknis yang tampil di halaman publik.
                </p>
              </div>
              <Link
                href={`/government/projects/${project.id}/edit`}
                className="text-xs font-medium text-primary hover:underline"
              >
                Kelola Dokumen
              </Link>
            </div>

            {project.supportingDocuments.length === 0 ? (
              <p className="mt-3 text-xs font-medium text-zinc-600">
                Belum ada dokumen pendukung. Klik Kelola Dokumen untuk mengunggah Proposal Proyek
                atau kontrak.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {project.supportingDocuments.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-primary">
                        <FileText className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-foreground">{doc.title}</p>
                          <span className="rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-zinc-700">
                            {doc.docType}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-zinc-600">
                          {doc.fileName} · {doc.fileSizeLabel} · {formatDateId(doc.publishedAt)}
                        </p>
                        <p className="mt-1 text-xs font-medium text-zinc-700">{doc.summary}</p>
                      </div>
                    </div>

                    {doc.fileUrl ? (
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={doc.fileName || undefined}
                        className="inline-flex h-8 shrink-0 items-center gap-1.5 self-end rounded-full border border-border bg-card px-3 text-xs font-bold text-foreground transition-colors hover:bg-secondary sm:self-center"
                      >
                        <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Unduh</span>
                      </a>
                    ) : (
                      <span className="shrink-0 self-end text-[11px] font-medium text-zinc-500 sm:self-center">
                        Berkas belum tersedia
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Ringkasan Rincian Kategori Anggaran & Termin */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-foreground">
                  Rincian Pos Anggaran &amp; Serapan
                </h2>
                <p className="mt-0.5 text-xs font-medium text-zinc-600">
                  {project.budgetData.categories.length} pos belanja ·{" "}
                  {project.budgetData.expenditures.length} catatan pencairan ·{" "}
                  {project.budgetData.documents.length} dokumen keuangan
                </p>
              </div>
              <Link
                href={`/government/projects/${project.id}/budget`}
                className="text-xs font-medium text-primary hover:underline"
              >
                Edit Anggaran &amp; Termin
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {project.budgetData.categories.map((cat) => {
                const catRate = cat.allocated > 0 ? (cat.realized / cat.allocated) * 100 : 0;
                return (
                  <div
                    key={cat.id}
                    className="rounded-xl border border-border bg-background p-3.5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                      <span className="font-bold text-foreground">{cat.name}</span>
                      <span className="font-mono font-bold text-zinc-700 tabular-nums">
                        {formatCurrencyFull(cat.realized)} / {formatCurrencyFull(cat.allocated)} (
                        {formatPercentage(catRate, 1)})
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className={
                          catRate > 100
                            ? "h-full rounded-full bg-primary"
                            : "h-full rounded-full bg-foreground"
                        }
                        style={{ width: `${Math.min(catRate, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Riwayat Pembaruan Proyek & Galeri Foto */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-foreground">
                  Riwayat Pembaruan Progres &amp; Dokumentasi
                </h2>
                <p className="mt-0.5 text-xs font-medium text-zinc-600">
                  Log kronologis capaian fisik, foto lapangan, dan dokumen tahapan.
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
                  Tambahkan pembaruan progres fisik beserta foto dokumentasi lapangan.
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
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-full bg-foreground px-2.5 py-0.5 text-xs font-bold text-background tabular-nums">
                          Progres {update.progress}%
                        </span>
                        <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
                          {update.stageLabel}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-zinc-600">
                        {formatDateId(update.createdAt)} · {update.updatedByName}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-foreground">{update.title}</p>
                    <p className="mt-1 text-sm font-medium leading-relaxed text-zinc-700">
                      {update.notes}
                    </p>

                    {update.photos.length > 0 && (
                      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                        {update.photos.map((photo) => (
                          <figure
                            key={photo.id}
                            className="overflow-hidden rounded-xl border border-border bg-card"
                          >
                            <div className="aspect-[16/10] w-full bg-secondary">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={photo.url}
                                alt={photo.caption}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <figcaption className="truncate px-2 py-1.5 text-[11px] font-medium text-zinc-600">
                              {photo.caption}
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    )}

                    {update.documents.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {update.documents.map((doc) => (
                          <span
                            key={doc.id}
                            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-3 py-1 text-xs font-medium text-foreground"
                          >
                            <FileText className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} />
                            <span>{doc.title}</span>
                            <span className="text-zinc-500">({doc.sizeLabel})</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        {/* Right column: Photo, Contract Metadata & Linked Reports */}
        <div className="space-y-6">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="aspect-[16/10] w-full bg-secondary">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.imageUrl}
                alt={project.name}
                className="h-full w-full object-cover"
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

              {project.contract?.contractNumber && (
                <div className="flex items-start gap-2.5">
                  <FileText
                    className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500"
                    strokeWidth={1.75}
                  />
                  <div>
                    <p className="text-xs font-medium text-zinc-600">Nomor Kontrak</p>
                    <p className="font-mono text-xs font-bold text-foreground tabular-nums">
                      {project.contract.contractNumber}
                    </p>
                    {project.contract.procurementMethod && (
                      <p className="text-xs font-medium text-zinc-600">
                        {project.contract.procurementMethod}
                      </p>
                    )}
                  </div>
                </div>
              )}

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
                  <p className="text-xs font-medium text-zinc-600">Lokasi &amp; Koordinat</p>
                  {project.locationDetail?.addressOrArea && (
                    <p className="text-xs font-bold text-foreground">
                      {project.locationDetail.addressOrArea}
                    </p>
                  )}
                  <p className="font-mono text-xs font-medium text-zinc-600 tabular-nums">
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
