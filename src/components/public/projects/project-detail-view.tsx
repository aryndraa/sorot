"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  Calendar,
  Clock,
  FileText,
  FolderOpen,
  Layers,
  MapPin,
  MessageSquare,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PROJECT_STATUS_LABELS } from "@/lib/constants/project-status";
import {
  formatCurrencyCompact,
  formatCurrencyFull,
  formatPercentage,
} from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import type { LiveProjectDetailData } from "@/services/public/project-detail-supabase.service";
import { PublicProjectCard } from "@/components/public/projects/public-project-card";
import { ProjectStatusBadge } from "@/components/shared/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";

type DetailTab = "overview" | "budget" | "progress" | "timeline" | "feedback";

const DETAIL_TABS: { id: DetailTab; label: string }[] = [
  { id: "overview", label: "Ringkasan" },
  { id: "budget", label: "Anggaran" },
  { id: "progress", label: "Progres" },
  { id: "timeline", label: "Linimasa" },
  { id: "feedback", label: "Masukan" },
];

function SectionEmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof FolderOpen;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-10 text-center">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-muted-foreground shadow-xs">
        <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="max-w-md text-xs leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}

function SectionErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/70 px-4 py-3.5 sm:flex-row sm:items-center"
    >
      <div className="flex items-center gap-2.5 text-xs text-red-800">
        <AlertCircle className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
        <span className="font-medium">{message}</span>
      </div>
      <Button type="button" variant="outline" size="sm" onClick={onRetry} className="shrink-0">
        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        <span>Coba Muat Ulang</span>
      </Button>
    </div>
  );
}

interface ProjectDetailViewProps {
  detail: LiveProjectDetailData;
}

export function ProjectDetailView({ detail }: ProjectDetailViewProps) {
  const router = useRouter();
  const { project, availability, updates, media, feedbacks, relatedProjects, partialErrors } =
    detail;
  const [activeTab, setActiveTab] = React.useState<DetailTab>("overview");
  const [failedMediaIds, setFailedMediaIds] = React.useState<Record<string, boolean>>({});

  const isPlannedProject = project.isPlanned || project.status === "planned";
  const plannedBudgetYear = project.startDate
    ? String(new Date(project.startDate).getFullYear())
    : "Belum tersedia";

  const clampedProgress = Math.min(Math.max(project.progress, 0), 100);
  const absorptionRate =
    project.budgetCeiling > 0 ? (project.realization / project.budgetCeiling) * 100 : null;
  const remainingBudget = Math.max(0, project.budgetCeiling - project.realization);
  const isOverrun = project.realization > project.budgetCeiling;

  const progressBarClass =
    project.status === "delayed"
      ? "bg-primary"
      : project.status === "completed" || clampedProgress >= 100
        ? "bg-emerald-600"
        : "bg-foreground";

  const delayStatusLabel =
    project.status === "delayed"
      ? "Terlambat dari jadwal"
      : project.status === "completed"
        ? "Selesai"
        : project.status === "planned"
          ? "Belum dimulai"
          : "Sesuai status berjalan";

  const latestUpdate = updates[0] ?? null;

  return (
    <div className="space-y-8">
      {/* A. Breadcrumb: Home / Projects / Current Project Name */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
      >
        <Link href="/" className="font-medium transition-colors hover:text-foreground">
          Beranda
        </Link>
        <span>/</span>
        <Link href="/projects" className="font-medium transition-colors hover:text-foreground">
          Proyek
        </Link>
        <span>/</span>
        <span className="line-clamp-1 font-semibold text-foreground">{project.name}</span>
      </nav>

      {/* B. Project Header & C. Progress Summary */}
      <header className="grid grid-cols-1 gap-6 rounded-3xl border border-border bg-card p-5 md:p-7 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2">
            <ProjectStatusBadge status={project.status} />
            <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
              {project.category}
            </span>
            <span className="rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-xs text-muted-foreground tabular-nums">
              {project.code}
            </span>
          </div>

          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {project.name}
          </h1>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              {project.region}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              {project.agency}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              {project.startDate && project.endDate
                ? `${formatDateId(project.startDate)} – ${formatDateId(project.endDate)}`
                : "Jadwal belum tersedia"}
            </span>
          </div>

          {/* C. Planning Summary (for Planned) or Progress Summary (for Active/Completed) */}
          {isPlannedProject ? (
            <div className="space-y-2 rounded-2xl bg-muted/60 p-3.5">
              <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-[11px] text-muted-foreground">Status Tahapan</p>
                  <p className="mt-0.5 text-xs font-bold text-foreground">
                    Dalam Perencanaan
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Tahun Anggaran</p>
                  <p className="mt-0.5 font-mono text-xs font-bold text-foreground tabular-nums">
                    TA {plannedBudgetYear}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Pelaksanaan Fisik</p>
                  <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                    Belum dimulai
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 rounded-2xl bg-muted/60 p-3.5">
              <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <div>
                  <p className="text-[11px] text-muted-foreground">Progres Aktual</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-foreground tabular-nums">
                    {formatPercentage(clampedProgress, clampedProgress % 1 === 0 ? 0 : 1)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Target Progres</p>
                  <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                    {availability.hasTargetProgress ? "-" : "Belum tersedia"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Selisih Progres</p>
                  <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                    {availability.hasTargetProgress ? "-" : "Belum tersedia"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Status Jadwal</p>
                  <p
                    className={cn(
                      "mt-0.5 text-xs font-semibold",
                      project.status === "delayed" ? "text-primary" : "text-foreground"
                    )}
                  >
                    {delayStatusLabel}
                  </p>
                </div>
              </div>

              <div
                className="h-2 w-full overflow-hidden rounded-full bg-background"
                role="progressbar"
                aria-label="Progres fisik aktual proyek"
                aria-valuenow={Math.round(clampedProgress)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={cn("h-full rounded-full transition-all duration-500", progressBarClass)}
                  style={{ width: `${clampedProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-muted p-4 lg:col-span-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">
                {isPlannedProject ? "Pagu Rencana" : "Pagu Anggaran"}
              </p>
              <p className="mt-0.5 font-mono text-base font-bold text-foreground tabular-nums">
                {project.budgetCeiling > 0
                  ? formatCurrencyCompact(project.budgetCeiling)
                  : "Belum tersedia"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">
                {isPlannedProject ? "Tahun Anggaran" : "Serapan Dana"}
              </p>
              <p className="mt-0.5 font-mono text-base font-bold text-foreground tabular-nums">
                {isPlannedProject
                  ? `TA ${plannedBudgetYear}`
                  : absorptionRate !== null
                    ? formatPercentage(absorptionRate, 1)
                    : "Belum tersedia"}
              </p>
            </div>
          </div>

          <div className="border-t border-border/70 pt-3">
            <p className="text-[11px] text-muted-foreground">Pelaksana Kontrak</p>
            <p className="mt-0.5 text-xs font-semibold text-foreground">
              {availability.hasContractor ? project.contractor : "Informasi belum tersedia"}
            </p>
          </div>

          <Link
            href="/user/reports/create"
            className={buttonVariants({ variant: "default", size: "sm", className: "w-full group" })}
          >
            <span>Laporkan Kendala Proyek</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
        </div>
      </header>

      {/* D. Detail Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Bagian detail proyek"
        className="flex items-center gap-2 overflow-x-auto border-b border-border pb-3"
      >
        {DETAIL_TABS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
              {tab.id === "timeline" && (
                <span className="ml-1.5 font-mono text-[11px] tabular-nums">
                  ({updates.length})
                </span>
              )}
              {tab.id === "feedback" && (
                <span className="ml-1.5 font-mono text-[11px] tabular-nums">
                  ({feedbacks.length})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="space-y-5 rounded-2xl border border-border bg-card p-6 lg:col-span-7">
              <div className="space-y-2">
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Deskripsi Proyek
                </h2>
                {availability.hasDescription ? (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>
                ) : (
                  <p className="rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
                    Informasi deskripsi proyek belum tersedia.
                  </p>
                )}
              </div>

              <dl className="grid grid-cols-1 gap-4 border-t border-border/70 pt-5 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Instansi Penanggung Jawab</dt>
                  <dd className="mt-0.5 font-semibold text-foreground">{project.agency}</dd>
                </div>

                <div>
                  <dt className="text-muted-foreground">Pelaksana Kontrak</dt>
                  <dd
                    className={cn(
                      "mt-0.5 font-semibold",
                      availability.hasContractor ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {availability.hasContractor ? project.contractor : "Informasi belum tersedia"}
                  </dd>
                </div>

                <div>
                  <dt className="text-muted-foreground">Tanggal Mulai</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                    {project.startDate ? formatDateId(project.startDate) : "Belum tersedia"}
                  </dd>
                </div>

                <div>
                  <dt className="text-muted-foreground">Target Selesai</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                    {project.endDate ? formatDateId(project.endDate) : "Belum tersedia"}
                  </dd>
                </div>

                <div>
                  <dt className="text-muted-foreground">Sumber Dana</dt>
                  <dd
                    className={cn(
                      "mt-0.5 font-semibold",
                      availability.hasFundingSource ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {availability.hasFundingSource
                      ? project.fundingSource
                      : "Informasi belum tersedia"}
                  </dd>
                </div>

                <div>
                  <dt className="text-muted-foreground">Pembaruan Terakhir</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                    {project.updatedAt ? formatDateId(project.updatedAt) : "Belum tersedia"}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="space-y-4 rounded-2xl border border-border bg-card p-5 lg:col-span-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <MapPin className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  <span>Lokasi Proyek</span>
                </div>
                <p className="text-sm font-semibold text-foreground">{project.region}</p>
                <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {availability.hasCoordinates
                    ? `Koordinat: ${project.latitude.toFixed(4)}, ${project.longitude.toFixed(4)}`
                    : "Koordinat lokasi belum tersedia"}
                </p>
              </div>

              {availability.hasCoordinates ? (
                <Link
                  href="/map"
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "w-full group",
                  })}
                >
                  <span>Lihat di Peta Bali</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
              ) : (
                <div className="rounded-xl border border-dashed border-border bg-muted/40 px-3 py-2 text-center text-[11px] text-muted-foreground">
                  Tautan peta belum tersedia karena koordinat belum dicantumkan.
                </div>
              )}
            </div>
          </section>

          {/* E. Project Media (always rendered) */}
          <section aria-label="Media dan dokumentasi proyek" className="space-y-3">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Dokumentasi &amp; Media Proyek
            </h2>

            {partialErrors.media ? (
              <SectionErrorState
                message="Gagal memuat data media proyek dari database."
                onRetry={() => router.refresh()}
              />
            ) : media.length === 0 ? (
              <SectionEmptyState
                icon={FolderOpen}
                title="Belum ada dokumentasi media yang diunggah"
                description="Foto lapangan atau dokumen resmi proyek belum tersedia di database untuk saat ini."
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {media.map((item) => {
                  const isBrokenImage = Boolean(failedMediaIds[item.id]);

                  if (item.isImage && !isBrokenImage) {
                    return (
                      <div
                        key={item.id}
                        className="overflow-hidden rounded-2xl border border-border bg-card"
                      >
                        <div className="relative aspect-[16/10] w-full bg-muted">
                          <Image
                            src={item.url}
                            alt={item.caption ?? project.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            onError={() =>
                              setFailedMediaIds((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="object-cover"
                          />
                        </div>
                        <div className="space-y-1 p-3.5 text-xs">
                          <p className="font-medium text-foreground">
                            {item.caption || "Dokumentasi proyek"}
                          </p>
                          <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                            {formatDateId(item.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <a
                      key={item.id}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-muted/40"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <FileText
                          className="h-5 w-5 shrink-0 text-primary"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-foreground">
                            {item.caption || item.filePath}
                          </p>
                          <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                            {item.fileType} · {formatDateId(item.createdAt)}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Tab 2: Budget */}
      {activeTab === "budget" && (
        <section aria-label="Anggaran dan serapan" className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6">
            {isPlannedProject ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Pagu Anggaran Rencana</p>
                    <p className="mt-1 font-mono text-xl font-bold text-foreground tabular-nums">
                      {project.budgetCeiling > 0
                        ? formatCurrencyFull(project.budgetCeiling)
                        : "Belum tersedia"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Tahun Anggaran</p>
                    <p className="mt-1 font-mono text-xl font-bold text-foreground tabular-nums">
                      TA {plannedBudgetYear}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Sumber Dana</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {availability.hasFundingSource
                        ? project.fundingSource
                        : "Informasi belum tersedia"}
                    </p>
                  </div>
                </div>
                <p className="rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
                  Proyek masih berada pada tahap perencanaan sehingga belum memasuki tahap
                  pencairan atau realisasi anggaran.
                </p>
              </div>
            ) : project.budgetCeiling <= 0 && project.realization <= 0 ? (
              <SectionEmptyState
                icon={FileText}
                title="Data anggaran belum tersedia"
                description="Informasi pagu anggaran dan realisasi dana untuk proyek ini belum tercatat di database."
              />
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Pagu Anggaran</p>
                    <p className="mt-1 font-mono text-xl font-bold text-foreground tabular-nums">
                      {project.budgetCeiling > 0
                        ? formatCurrencyFull(project.budgetCeiling)
                        : "Belum tersedia"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Realisasi Anggaran</p>
                    <p className="mt-1 font-mono text-xl font-bold text-foreground tabular-nums">
                      {formatCurrencyFull(project.realization)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {isOverrun ? "Kelebihan Realisasi" : "Sisa Pagu"}
                    </p>
                    <p
                      className={cn(
                        "mt-1 font-mono text-xl font-bold tabular-nums",
                        isOverrun ? "text-primary" : "text-emerald-700"
                      )}
                    >
                      {project.budgetCeiling > 0
                        ? isOverrun
                          ? `+${formatCurrencyFull(project.realization - project.budgetCeiling)}`
                          : formatCurrencyFull(remainingBudget)
                        : "Belum tersedia"}
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-2 border-t border-border/70 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-foreground">
                      Persentase Serapan Anggaran:{" "}
                      <span className="font-mono font-bold tabular-nums">
                        {absorptionRate !== null
                          ? formatPercentage(absorptionRate, 1)
                          : "Belum tersedia"}
                      </span>
                    </span>
                    <span className="text-muted-foreground">
                      Sumber Dana:{" "}
                      <span className="font-semibold text-foreground">
                        {availability.hasFundingSource
                          ? project.fundingSource
                          : "Informasi belum tersedia"}
                      </span>
                    </span>
                  </div>

                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        isOverrun ? "bg-primary" : "bg-foreground"
                      )}
                      style={{
                        width: `${Math.min(100, Math.max(0, absorptionRate ?? 0))}%`,
                      }}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Budget Breakdown Section (Always shown with empty state when DB breakdown is unavailable) */}
          <div className="space-y-3">
            <h2 className="font-heading text-base font-bold text-foreground sm:text-lg">
              Rincian Alokasi Anggaran
            </h2>
            <SectionEmptyState
              icon={Layers}
              title="Rincian alokasi anggaran belum tersedia"
              description="Database proyek saat ini hanya menyediakan pagu total dan realisasi kumulatif tanpa rincian per komponen belanja."
            />
          </div>
        </section>
      )}

      {/* Tab 3: Progress */}
      {activeTab === "progress" && (
        <section
          aria-label="Ringkasan progres proyek"
          className="space-y-5 rounded-2xl border border-border bg-card p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">
                {isPlannedProject ? "Informasi Perencanaan" : "Progres Pelaksanaan Fisik"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {isPlannedProject
                  ? "Proyek ini masih berada dalam tahap perencanaan dan belum memasuki pelaksanaan fisik."
                  : "Data capaian progres aktual langsung dari catatan proyek di database."}
              </p>
            </div>
            <ProjectStatusBadge status={project.status} />
          </div>

          {!isPlannedProject && (
            <div className="space-y-2 rounded-xl bg-muted p-4">
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-medium text-muted-foreground">Progres Fisik Aktual</span>
                <span className="font-mono text-lg font-bold text-foreground tabular-nums">
                  {formatPercentage(clampedProgress, clampedProgress % 1 === 0 ? 0 : 1)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-background">
                <div
                  className={cn("h-full rounded-full", progressBarClass)}
                  style={{ width: `${clampedProgress}%` }}
                />
              </div>
            </div>
          )}

          <dl className="grid grid-cols-1 gap-4 pt-1 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-muted-foreground">Status Saat Ini</dt>
              <dd className="mt-0.5 font-semibold text-foreground">
                {PROJECT_STATUS_LABELS[project.status]}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Target Progres Jadwal</dt>
              <dd className="mt-0.5 font-medium text-muted-foreground">
                {availability.hasTargetProgress ? "-" : "Belum tersedia"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Periode Pelaksanaan</dt>
              <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                {project.startDate && project.endDate
                  ? `${formatDateId(project.startDate)} – ${formatDateId(project.endDate)}`
                  : "Belum tersedia"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Pembaruan Terakhir</dt>
              <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                {project.updatedAt ? formatDateId(project.updatedAt) : "Belum tersedia"}
              </dd>
            </div>
          </dl>

          <div className="border-t border-border/70 pt-4">
            <p className="text-xs font-bold text-foreground">Catatan Progres Terbaru</p>
            {partialErrors.updates ? (
              <div className="mt-2">
                <SectionErrorState
                  message="Gagal memuat catatan progres terbaru."
                  onRetry={() => router.refresh()}
                />
              </div>
            ) : latestUpdate ? (
              <div className="mt-2 rounded-xl bg-muted/60 p-3.5 text-xs">
                <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {formatDateId(latestUpdate.createdAt)} · Progres{" "}
                  {formatPercentage(
                    latestUpdate.progress,
                    latestUpdate.progress % 1 === 0 ? 0 : 1
                  )}
                </p>
                <p className="mt-1 leading-relaxed text-foreground">{latestUpdate.notes}</p>
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-muted-foreground">
                Belum ada catatan pembaruan progres untuk proyek ini.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Tab 4: Timeline (from public.project_updates) */}
      {activeTab === "timeline" && (
        <section aria-label="Linimasa pembaruan proyek" className="space-y-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground">
              Riwayat Pembaruan Progres
            </h2>
            <p className="text-xs text-muted-foreground">
              Catatan kronologis terbaru dari tabel{" "}
              <span className="font-mono">project_updates</span>.
            </p>
          </div>

          {partialErrors.updates ? (
            <SectionErrorState
              message="Gagal memuat riwayat pembaruan proyek dari database."
              onRetry={() => router.refresh()}
            />
          ) : updates.length === 0 ? (
            <SectionEmptyState
              icon={Clock}
              title={
                isPlannedProject
                  ? "Proyek masih dalam tahap perencanaan"
                  : "Belum ada riwayat pembaruan proyek"
              }
              description={
                isPlannedProject
                  ? "Riwayat pelaksanaan fisik belum tersedia karena proyek ini belum dimulai."
                  : "Instansi pelaksana belum mencatat pembaruan progres berkala untuk proyek ini."
              }
            />
          ) : (
            <ol className="space-y-3">
              {updates.map((item) => (
                <li
                  key={item.id}
                  className="rounded-2xl border border-border bg-card p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-muted-foreground tabular-nums">
                      {formatDateId(item.createdAt)}
                    </span>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-xs font-bold text-foreground tabular-nums">
                      Progres {formatPercentage(item.progress, item.progress % 1 === 0 ? 0 : 1)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-foreground">{item.notes}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      {/* Tab 5: Feedback (from public.feedbacks) */}
      {activeTab === "feedback" && (
        <section aria-label="Masukan warga" className="space-y-4">
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-muted/50 p-4 sm:flex-row sm:items-center">
            <p className="text-xs text-muted-foreground">
              Ingin menyampaikan masukan atau pertanyaan mengenai proyek ini? Silakan masuk dengan
              akun warga.
            </p>
            <Link
              href="/login"
              className={buttonVariants({ variant: "outline", size: "sm", className: "shrink-0" })}
            >
              Masuk untuk Beri Masukan
            </Link>
          </div>

          {partialErrors.feedbacks ? (
            <SectionErrorState
              message="Gagal memuat masukan warga dari database."
              onRetry={() => router.refresh()}
            />
          ) : feedbacks.length === 0 ? (
            <SectionEmptyState
              icon={MessageSquare}
              title="Belum ada feedback untuk proyek ini"
              description="Belum terdapat masukan atau pertanyaan warga yang tercatat pada proyek ini."
            />
          ) : (
            <div className="space-y-3">
              {feedbacks.map((item) => (
                <div
                  key={item.id}
                  className="space-y-3 rounded-2xl border border-border bg-card p-5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-foreground">Warga Terdaftar</span>
                    <span className="font-mono text-muted-foreground tabular-nums">
                      {formatDateId(item.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-foreground">{item.content}</p>
                  {item.response ? (
                    <div className="rounded-xl bg-muted p-3.5 text-xs">
                      <p className="font-bold text-foreground">Tanggapan {project.agency}</p>
                      <p className="mt-1 leading-relaxed text-muted-foreground">{item.response}</p>
                    </div>
                  ) : (
                    <p className="text-[11px] text-muted-foreground">
                      Belum ada tanggapan dari instansi pelaksana.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* F. Related Projects (Always rendered) */}
      <section aria-label="Proyek terkait" className="space-y-4 border-t border-border pt-8">
        <h2 className="font-heading text-lg font-bold text-foreground">Proyek Terkait</h2>

        {partialErrors.related ? (
          <SectionErrorState
            message="Gagal memuat daftar proyek terkait dari database."
            onRetry={() => router.refresh()}
          />
        ) : relatedProjects.length === 0 ? (
          <SectionEmptyState
            icon={FolderOpen}
            title="Belum ada proyek terkait"
            description="Belum ditemukan proyek lain dalam kategori atau wilayah yang sama di database."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {relatedProjects.map((item) => (
              <PublicProjectCard key={item.id} project={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
