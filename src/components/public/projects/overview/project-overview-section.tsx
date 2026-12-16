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
  Download,
  FileText,
  FolderOpen,
  Layers,
  Loader2,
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
import {
  downloadProjectDocument,
  partitionProjectDocuments,
  type ResolvedProjectDocument,
} from "@/components/public/projects/documents/project-documents-helper";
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
  const { proposalDocuments } = React.useMemo(
    () => partitionProjectDocuments(richMetadata, media),
    [richMetadata, media]
  );
  const photoMedia = React.useMemo(() => media.filter((item) => item.isImage), [media]);
  const supervisingConsultant = React.useMemo(() => {
    const stakeholders = richMetadata?.stakeholders ?? [];
    const matched = stakeholders.find((s) =>
      /konsultan\s*pengawas|pengawas/i.test(s.role ?? "")
    );
    return matched?.name?.trim() || "";
  }, [richMetadata?.stakeholders]);

  const [downloadingProposalId, setDownloadingProposalId] = React.useState<string | null>(null);
  const [proposalDownloadError, setProposalDownloadError] = React.useState<string | null>(null);

  const handleDownloadProposal = async (doc: ResolvedProjectDocument) => {
    if (!doc.fileUrl || downloadingProposalId) return;
    setProposalDownloadError(null);
    setDownloadingProposalId(doc.id);
    try {
      await downloadProjectDocument(doc.fileUrl, doc.fileName || doc.title);
    } catch (err) {
      setProposalDownloadError(
        err instanceof Error
          ? err.message
          : "Gagal mengunduh dokumen proposal proyek. Silakan coba kembali."
      );
    } finally {
      setDownloadingProposalId(null);
    }
  };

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

          {/* 2. Scope of Work */}
          <div className="space-y-2.5 border-t border-border/70 pt-5">
            <div className="flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
              <h3 className="text-xs font-bold text-foreground">Lingkup Pekerjaan</h3>
            </div>
            {richMetadata && richMetadata.scopeOfWork.length > 0 ? (
              <ul className="space-y-2 rounded-xl border border-border/80 bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
                {richMetadata.scopeOfWork.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" />
                    <span className="leading-relaxed text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
                Informasi rincian lingkup pekerjaan belum tersedia di database.
              </div>
            )}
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

              <div
                className={cn(
                  "rounded-xl px-3.5 py-2.5 sm:col-span-2",
                  supervisingConsultant
                    ? "border border-border/80 bg-muted/40"
                    : "border border-dashed border-border/80 bg-muted/25"
                )}
              >
                <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <Building2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Konsultan Pengawas</span>
                </dt>
                <dd
                  className={cn(
                    "mt-1 text-xs leading-snug",
                    supervisingConsultant
                      ? "font-bold text-foreground"
                      : "font-medium text-muted-foreground"
                  )}
                >
                  {supervisingConsultant || "Belum tersedia"}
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
                <dd
                  className={cn(
                    "mt-0.5",
                    richMetadata?.contractInfo?.contractNumber
                      ? "font-mono font-semibold text-foreground tabular-nums"
                      : "font-medium text-muted-foreground"
                  )}
                >
                  {richMetadata?.contractInfo?.contractNumber || "Belum tersedia"}
                </dd>
              </div>

              <div>
                <dt className="text-muted-foreground">Metode Pengadaan</dt>
                <dd
                  className={cn(
                    "mt-0.5",
                    richMetadata?.contractInfo?.procurementMethod
                      ? "font-semibold text-foreground"
                      : "font-medium text-muted-foreground"
                  )}
                >
                  {richMetadata?.contractInfo?.procurementMethod || "Belum tersedia"}
                </dd>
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
            <h3 className="text-xs font-bold text-foreground">Proposal Proyek</h3>

            {proposalDownloadError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/70 px-3.5 py-2.5 text-xs text-red-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
                <span className="font-medium">{proposalDownloadError}</span>
              </div>
            )}

            {partialMediaError && proposalDocuments.length === 0 ? (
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
            ) : proposalDocuments.length > 0 ? (
              <div className="space-y-2.5">
                {proposalDocuments.map((proposalDoc) => (
                  <div
                    key={proposalDoc.id}
                    className="flex flex-col gap-2 rounded-xl border border-border bg-muted/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileText
                        className="h-4 w-4 shrink-0 text-primary"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {proposalDoc.title || `Proposal Proyek — ${project.code}`}
                        </p>
                        <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                          {proposalDoc.docType}
                          {proposalDoc.publishedAt ? ` · ${formatDateId(proposalDoc.publishedAt)}` : ""}
                        </p>
                      </div>
                    </div>

                    {proposalDoc.fileUrl ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={downloadingProposalId === proposalDoc.id}
                        onClick={() => void handleDownloadProposal(proposalDoc)}
                        className="shrink-0"
                      >
                        {downloadingProposalId === proposalDoc.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                        ) : (
                          <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        )}
                        <span>
                          {downloadingProposalId === proposalDoc.id
                            ? "Mengunduh..."
                            : "Unduh Dokumen"}
                        </span>
                      </Button>
                    ) : (
                      <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
                        Tautan berkas belum tersedia
                      </span>
                    )}
                  </div>
                ))}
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

      {/* Media Gallery Section (Photos Only from public.project_media) */}
      <section aria-label="Dokumentasi foto proyek" className="space-y-3">
        <h2 className="font-heading text-lg font-bold text-foreground">
          Dokumentasi Proyek
        </h2>

        {partialMediaError ? (
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/70 px-4 py-3.5 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-2.5 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
              <span className="font-medium">
                Gagal memuat data dokumentasi foto proyek dari database.
              </span>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={onRetry} className="shrink-0">
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Coba Muat Ulang</span>
            </Button>
          </div>
        ) : photoMedia.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-10 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-muted-foreground shadow-xs">
              <FolderOpen className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <p className="text-sm font-semibold text-foreground">
              Belum ada dokumentasi foto yang diunggah
            </p>
            <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
              Foto dokumentasi lapangan proyek belum tersedia di database untuk saat ini.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photoMedia.map((item) => {
              const isBrokenImage = Boolean(failedMediaIds[item.id]);

              if (!isBrokenImage) {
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
                <div
                  key={item.id}
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-border bg-muted/40 p-6 text-center text-muted-foreground"
                >
                  <Camera className="h-5 w-5 opacity-60" strokeWidth={1.5} aria-hidden="true" />
                  <p className="text-xs font-medium text-foreground">
                    {item.caption || "Foto dokumentasi"}
                  </p>
                  <p className="text-[11px]">Gambar tidak dapat dimuat</p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
