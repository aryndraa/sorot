"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { differenceInCalendarDays } from "date-fns";
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  Camera,
  FileText,
  FolderOpen,
  Layers,
  MapPin,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ANOMALY_LABELS } from "@/lib/constants/project-status";
import { formatCurrencyFull } from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import type {
  LiveProjectDetailData,
  LiveProjectMedia,
  LiveProjectRichMetadata,
} from "@/services/public/project-detail-supabase.service";
import { Button, buttonVariants } from "@/components/ui/button";
import type { AnomalyIndicator, PublicProjectSummary } from "@/types/project.types";

interface ProjectOverviewSectionProps {
  project: PublicProjectSummary;
  availability: LiveProjectDetailData["availability"];
  richMetadata?: LiveProjectRichMetadata;
  media: LiveProjectMedia[];
  partialMediaError: boolean;
  onRetry: () => void;
  plannedBudgetYear: string;
}

function getSafeDurationDays(startDate?: string, endDate?: string): number | null {
  if (!startDate || !endDate) return null;
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  const days = differenceInCalendarDays(end, start);
  return days > 0 ? days : null;
}

export function ProjectOverviewSection({
  project,
  availability,
  richMetadata,
  media,
  partialMediaError,
  onRetry,
  plannedBudgetYear,
}: ProjectOverviewSectionProps) {
  const [failedMediaIds, setFailedMediaIds] = React.useState<Record<string, boolean>>({});
  const isPlannedProject = project.isPlanned || project.status === "planned";
  const durationDays = getSafeDurationDays(project.startDate, project.endDate);

  const detectedAnomalies = React.useMemo<AnomalyIndicator[]>(() => {
    if (isPlannedProject) return [];
    if (project.startDate && project.endDate) {
      return calculateProjectRisk({
        startDate: project.startDate,
        endDate: project.endDate,
        actualProgress: project.progress,
        budgetCeiling: project.budgetCeiling,
        realization: project.realization,
      }).anomalies;
    }

    const list: AnomalyIndicator[] = [];
    if (project.budgetCeiling > 0 && project.realization > project.budgetCeiling) {
      list.push("budget_overrun");
    }
    return list;
  }, [
    isPlannedProject,
    project.budgetCeiling,
    project.endDate,
    project.progress,
    project.realization,
    project.startDate,
  ]);

  const rawCoverUrl = project.imageUrl?.trim() ?? "";
  const hasProjectCoverUrl =
    Boolean(rawCoverUrl) &&
    !failedMediaIds["project-cover"] &&
    (rawCoverUrl.startsWith("http://") ||
      rawCoverUrl.startsWith("https://") ||
      rawCoverUrl.startsWith("/") ||
      rawCoverUrl.startsWith("data:"));

  const firstMediaImage = media.find((item) => item.isImage && !failedMediaIds[item.id]);
  const coverImage = hasProjectCoverUrl
    ? {
        id: "project-cover",
        url: rawCoverUrl,
        caption: project.name,
      }
    : firstMediaImage;
  const proposalDoc = media.find(
    (item) =>
      !item.isImage && /proposal/i.test(`${item.caption ?? ""} ${item.filePath}`.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <section
        aria-label="Ringkasan dan informasi kontrak proyek"
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
      >
        {/* Left Column: Description, Scope, Stakeholders, Contract, Proposal */}
        <div className="space-y-6 rounded-2xl border border-border bg-card p-6 lg:col-span-7">
          {/* 1. Project Description */}
          <div className="space-y-2.5">
            <h2 className="font-heading text-lg font-bold text-foreground">Deskripsi Proyek</h2>
            {availability.hasDescription ? (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {project.description}
              </p>
            ) : (
              <p className="rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
                Informasi deskripsi proyek belum tersedia.
              </p>
            )}

            {detectedAnomalies.length > 0 && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                <p className="text-xs font-bold text-red-700">Indikator Pengawasan Terdeteksi</p>
                <ul className="mt-1.5 list-inside list-disc space-y-1 text-xs text-red-700">
                  {detectedAnomalies.map((anomaly) => (
                    <li key={anomaly}>{ANOMALY_LABELS[anomaly]}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* 2. Scope of Work (Preserved slot with explicit empty state) */}
          <div className="space-y-2.5 border-t border-border/70 pt-5">
            <div className="flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
              <h3 className="text-xs font-bold text-foreground">Lingkup Pekerjaan</h3>
            </div>
            <div className="rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
              Informasi rincian lingkup pekerjaan belum tersedia di database.
            </div>
          </div>

          {/* 3. Project Stakeholders & Accountability */}
          <div className="space-y-3 border-t border-border/70 pt-5">
            <h3 className="text-xs font-bold text-foreground">Pihak yang Terlibat</h3>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border/80 bg-muted/40 px-3.5 py-2.5">
                <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <Building2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Instansi Penanggung Jawab</span>
                </dt>
                <dd className="mt-1 text-xs font-bold leading-snug text-foreground">
                  {project.agency}
                </dd>
              </div>

              <div className="rounded-xl border border-border/80 bg-muted/40 px-3.5 py-2.5">
                <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <Building2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Pelaksana Kontrak</span>
                </dt>
                <dd
                  className={cn(
                    "mt-1 text-xs leading-snug",
                    availability.hasContractor
                      ? "font-bold text-foreground"
                      : "font-medium text-muted-foreground"
                  )}
                >
                  {availability.hasContractor ? project.contractor : "Informasi belum tersedia"}
                </dd>
              </div>

              <div className="rounded-xl border border-dashed border-border/80 bg-muted/25 px-3.5 py-2.5 sm:col-span-2">
                <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <Building2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Konsultan Pengawas</span>
                </dt>
                <dd className="mt-1 text-xs font-medium text-muted-foreground">
                  Belum tersedia
                </dd>
              </div>
            </dl>
          </div>

          {/* 4. Contract & Procurement Information */}
          <div className="space-y-3 border-t border-border/70 pt-5">
            <h3 className="text-xs font-bold text-foreground">
              Informasi Kontrak &amp; Pengadaan
            </h3>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Nomor Kontrak</dt>
                <dd className="mt-0.5 font-medium text-muted-foreground">Belum tersedia</dd>
              </div>

              <div>
                <dt className="text-muted-foreground">Metode Pengadaan</dt>
                <dd className="mt-0.5 font-medium text-muted-foreground">Belum tersedia</dd>
              </div>

              <div>
                <dt className="text-muted-foreground">
                  {isPlannedProject ? "Pagu Rencana" : "Nilai Pagu / Kontrak"}
                </dt>
                <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                  {project.budgetCeiling > 0
                    ? formatCurrencyFull(project.budgetCeiling)
                    : "Belum tersedia"}
                </dd>
              </div>

              <div>
                <dt className="text-muted-foreground">Durasi Pelaksanaan</dt>
                <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                  {durationDays !== null
                    ? `${durationDays.toLocaleString("id-ID")} hari kalender`
                    : "Belum tersedia"}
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
                <dt className="text-muted-foreground">
                  {isPlannedProject ? "Tahun Anggaran" : "Pembaruan Terakhir"}
                </dt>
                <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                  {isPlannedProject
                    ? `TA ${plannedBudgetYear}`
                    : project.updatedAt
                      ? formatDateId(project.updatedAt)
                      : "Belum tersedia"}
                </dd>
              </div>

              <div>
                <dt className="text-muted-foreground">
                  {isPlannedProject ? "Estimasi Mulai" : "Tanggal Mulai"}
                </dt>
                <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                  {project.startDate ? formatDateId(project.startDate) : "Belum tersedia"}
                </dd>
              </div>

              <div>
                <dt className="text-muted-foreground">
                  {isPlannedProject ? "Target Selesai" : "Tanggal Selesai"}
                </dt>
                <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                  {project.endDate ? formatDateId(project.endDate) : "Belum tersedia"}
                </dd>
              </div>
            </dl>
          </div>

          {/* 5. Supporting Document: Project Proposal */}
          <div className="space-y-2.5 border-t border-border/70 pt-5">
            <h3 className="text-xs font-bold text-foreground">Dokumen Pendukung</h3>

            {partialMediaError ? (
              <div
                role="alert"
                className="flex flex-col items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-2 text-xs text-red-800">
                  <AlertCircle className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  <span>Gagal memeriksa dokumen proposal proyek di database.</span>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={onRetry}>
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Coba Muat Ulang</span>
                </Button>
              </div>
            ) : proposalDoc ? (
              <div className="flex flex-col gap-2 rounded-xl border border-border bg-muted/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileText
                    className="h-4 w-4 shrink-0 text-primary"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {proposalDoc.caption || `Proposal Proyek — ${project.code}`}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                      {proposalDoc.fileType} · {formatDateId(proposalDoc.createdAt)}
                    </p>
                  </div>
                </div>

                <a
                  href={proposalDoc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: "outline", size: "sm", className: "shrink-0" })}
                >
                  <span>Buka Dokumen</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </a>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3.5">
                <FileText
                  className="h-4 w-4 shrink-0 text-muted-foreground"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Proposal Proyek — {project.code}
                  </p>
                  <p className="text-[11px] text-muted-foreground">Proposal belum diunggah.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Sticky Project Cover Photo + Location + Map Link */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card lg:sticky lg:top-20 lg:col-span-5">
          <div className="relative aspect-[16/10] w-full bg-muted">
            {coverImage ? (
              <Image
                src={coverImage.url}
                alt={coverImage.caption ?? project.name}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                onError={() =>
                  setFailedMediaIds((prev) => ({ ...prev, [coverImage.id]: true }))
                }
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-4 text-center text-muted-foreground">
                <Camera className="h-6 w-6 opacity-60" strokeWidth={1.5} aria-hidden="true" />
                <p className="text-xs font-medium text-foreground">
                  Foto utama belum tersedia
                </p>
                <p className="text-[11px]">
                  Belum ada foto proyek yang diunggah ke database.
                </p>
              </div>
            )}
          </div>

          <div className="space-y-4 p-5 text-xs">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-foreground">
                <MapPin className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                <span>Lokasi Proyek</span>
              </div>

              <div className="space-y-1 text-muted-foreground">
                <p className="text-sm font-semibold text-foreground">{project.region}</p>
                <p className="font-mono text-[11px] tabular-nums">
                  {availability.hasCoordinates
                    ? `Koordinat: ${project.latitude.toFixed(4)}, ${project.longitude.toFixed(4)}`
                    : "Koordinat lokasi belum tersedia"}
                </p>
              </div>

              {availability.hasCoordinates ? (
                <div className="pt-1">
                  <Link
                    href={`/map?project=${encodeURIComponent(project.code)}`}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className: "w-full group",
                    })}
                  >
                    <span>Lihat Lokasi di Peta Bali</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-border bg-muted/40 px-3 py-2 text-center text-[11px] text-muted-foreground">
                  Tautan peta belum tersedia karena koordinat belum dicantumkan.
                </div>
              )}
            </div>

            <div className="flex justify-between gap-4 border-t border-border/70 pt-3.5">
              <span className="text-muted-foreground">Pembaruan Terakhir</span>
              <span className="font-mono font-semibold text-foreground tabular-nums">
                {project.updatedAt ? formatDateId(project.updatedAt) : "Belum tersedia"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Media Gallery Section from public.project_media */}
      <section aria-label="Media dan dokumentasi proyek" className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-foreground">
          Dokumentasi &amp; Media Proyek
        </h2>

        {partialMediaError ? (
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/70 px-4 py-3.5 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-2.5 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
              <span className="font-medium">
                Gagal memuat data media proyek dari database.
              </span>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={onRetry} className="shrink-0">
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Coba Muat Ulang</span>
            </Button>
          </div>
        ) : media.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-10 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-muted-foreground shadow-xs">
              <FolderOpen className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <p className="text-sm font-semibold text-foreground">
              Belum ada dokumentasi media yang diunggah
            </p>
            <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
              Foto lapangan atau dokumen resmi proyek belum tersedia di database untuk saat ini.
            </p>
          </div>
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
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </a>
              );
            })}
          </div>
        )}
      </section>

      {/* Rich Metadata from Migration 0004 (Scope, Stakeholders, Contract, Supporting Docs) */}
      {richMetadata &&
        (richMetadata.scopeOfWork.length > 0 ||
          richMetadata.stakeholders.length > 0 ||
          richMetadata.supportingDocuments.length > 0 ||
          richMetadata.contractInfo?.contractNumber) && (
          <section aria-label="Detail teknis dan pemangku kepentingan" className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {richMetadata.scopeOfWork.length > 0 && (
              <div className="space-y-3 rounded-2xl border border-border bg-card p-5">
                <h3 className="font-heading text-sm font-bold text-foreground">
                  Lingkup Pekerjaan Utama
                </h3>
                <ul className="space-y-2 text-xs text-muted-foreground">
                  {richMetadata.scopeOfWork.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" />
                      <span className="leading-relaxed text-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
                {richMetadata.contractInfo?.contractNumber && (
                  <div className="mt-3 rounded-xl bg-muted/60 p-3 text-xs">
                    <p className="text-[11px] text-muted-foreground">Nomor Kontrak Resmi</p>
                    <p className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                      {richMetadata.contractInfo.contractNumber}
                    </p>
                    {richMetadata.locationDetail?.addressOrArea && (
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Lokasi: {richMetadata.locationDetail.addressOrArea}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-4">
              {richMetadata.stakeholders.length > 0 && (
                <div className="space-y-3 rounded-2xl border border-border bg-card p-5">
                  <h3 className="font-heading text-sm font-bold text-foreground">
                    Pemangku Kepentingan Proyek
                  </h3>
                  <div className="divide-y divide-border text-xs">
                    {richMetadata.stakeholders.map((s, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                        <div>
                          <p className="font-semibold text-foreground">{s.name}</p>
                          <p className="text-[11px] text-muted-foreground">{s.role}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {richMetadata.supportingDocuments.length > 0 && (
                <div className="space-y-2.5 rounded-2xl border border-border bg-card p-5">
                  <h3 className="font-heading text-sm font-bold text-foreground">
                    Dokumen Pendukung Resmi
                  </h3>
                  <div className="space-y-2">
                    {richMetadata.supportingDocuments.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">{doc.title}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {doc.docType} · {doc.fileSizeLabel}
                          </p>
                        </div>
                        <FileText className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
    </div>
  );
}
