"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowUpRight,
  FileText,
  History,
  Info,
  Layers,
  Receipt,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  formatCurrencyCompact,
  formatCurrencyFull,
  formatPercentage,
} from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import type {
  LiveProjectDetailData,
  LiveProjectMedia,
  LiveProjectRichMetadata,
} from "@/services/public/project-detail-supabase.service";
import { Button, buttonVariants } from "@/components/ui/button";
import type { PublicProjectSummary } from "@/types/project.types";

interface ProjectBudgetSectionProps {
  project: PublicProjectSummary;
  availability: LiveProjectDetailData["availability"];
  budgetData?: LiveProjectRichMetadata["budgetData"];
  media: LiveProjectMedia[];
  partialMediaError: boolean;
  onRetry: () => void;
  plannedBudgetYear: string;
}

export function ProjectBudgetSection({
  project,
  availability,
  budgetData,
  media,
  partialMediaError,
  onRetry,
  plannedBudgetYear,
}: ProjectBudgetSectionProps) {
  const isPlannedProject = project.isPlanned || project.status === "planned";
  const hasAnyBudgetMetric = project.budgetCeiling > 0 || project.realization > 0;
  const isOverrun = project.budgetCeiling > 0 && project.realization > project.budgetCeiling;
  const remaining = Math.max(0, project.budgetCeiling - project.realization);
  const overrunAmount = isOverrun ? project.realization - project.budgetCeiling : 0;
  const utilizationRate =
    project.budgetCeiling > 0 ? (project.realization / project.budgetCeiling) * 100 : null;
  const barWidth = utilizationRate !== null ? Math.min(100, Math.max(0, utilizationRate)) : 0;

  const budgetDocs = budgetData?.documents ?? [];
  const budgetRabDoc = budgetDocs.find((d) => /^rab$/i.test(d.docType.trim()));
  const mediaRabDoc = media.find(
    (item) => !item.isImage && /rab/i.test(`${item.caption ?? ""} ${item.filePath}`.toLowerCase())
  );

  const resolvedRabDoc = budgetRabDoc
    ? {
        id: budgetRabDoc.id,
        title: budgetRabDoc.title,
        meta: `${budgetRabDoc.format} · ${budgetRabDoc.sizeLabel} · ${formatDateId(budgetRabDoc.publishedAt)}`,
        url: budgetRabDoc.fileUrl || mediaRabDoc?.url || null,
      }
    : mediaRabDoc
      ? {
          id: mediaRabDoc.id,
          title: mediaRabDoc.caption || mediaRabDoc.filePath,
          meta: `${mediaRabDoc.fileType} · Diunggah ${formatDateId(mediaRabDoc.createdAt)}`,
          url: mediaRabDoc.url,
        }
      : null;

  const seenUrls = new Set<string>(resolvedRabDoc?.url ? [resolvedRabDoc.url] : []);
  const seenTitles = new Set<string>(
    resolvedRabDoc ? [resolvedRabDoc.title.trim().toLowerCase()] : []
  );

  const mergedOtherDocs: Array<{
    id: string;
    docType: string;
    title: string;
    meta: string;
    summary?: string;
    url: string | null;
  }> = [];

  for (const d of budgetDocs) {
    if (d.id === budgetRabDoc?.id) continue;
    const keyTitle = d.title.trim().toLowerCase();
    if (seenTitles.has(keyTitle) || (d.fileUrl && seenUrls.has(d.fileUrl))) continue;
    seenTitles.add(keyTitle);
    if (d.fileUrl) seenUrls.add(d.fileUrl);
    mergedOtherDocs.push({
      id: d.id,
      docType: d.docType,
      title: d.title,
      meta: `${d.format} · ${d.sizeLabel} · ${formatDateId(d.publishedAt)}`,
      summary: d.summary,
      url: d.fileUrl ?? null,
    });
  }

  for (const item of media) {
    if (
      item.isImage ||
      item.id === mediaRabDoc?.id ||
      !/(kontrak|anggaran|keuangan|realisasi|pagu|apbd|apbn|dpa|sp2d|bapp|adendum)/i.test(
        `${item.caption ?? ""} ${item.filePath}`.toLowerCase()
      )
    ) {
      continue;
    }
    const label = item.caption || item.filePath;
    if (seenUrls.has(item.url) || seenTitles.has(label.trim().toLowerCase())) continue;
    seenUrls.add(item.url);
    seenTitles.add(label.trim().toLowerCase());
    mergedOtherDocs.push({
      id: item.id,
      docType: "Dokumen Keuangan",
      title: label,
      meta: `${item.fileType} · Diunggah ${formatDateId(item.createdAt)}`,
      url: item.url,
    });
  }

  return (
    <div className="space-y-8">
      {/* Transparency Clarification Banner */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-border bg-muted/60 px-4 py-3 text-xs text-muted-foreground">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-foreground"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          {isPlannedProject ? (
            <>
              Proyek masih berada pada tahap perencanaan sehingga angka di bawah merupakan{" "}
              <span className="font-semibold text-foreground">
                estimasi pagu rencana tahun anggaran
              </span>{" "}
              dan belum memasuki tahap pencairan dana.
            </>
          ) : (
            <>
              Persentase serapan anggaran menunjukkan porsi dana yang telah dicairkan dari pagu,
              dan{" "}
              <span className="font-semibold text-foreground">
                bukan merupakan ukuran persentase progres fisik konstruksi
              </span>
              .
            </>
          )}
        </p>
      </div>

      {/* 1. Budget Summary (Supabase public.projects) */}
      <section
        aria-label="Ringkasan anggaran proyek"
        className="rounded-2xl border border-border bg-card p-5 md:p-6"
      >
        {isPlannedProject ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Pagu Anggaran Rencana</p>
                <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
                  {project.budgetCeiling > 0
                    ? formatCurrencyFull(project.budgetCeiling)
                    : "Belum tersedia"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Tahun Anggaran</p>
                <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
                  TA {plannedBudgetYear}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Sumber Dana</p>
                <p
                  className={cn(
                    "mt-1 text-sm font-semibold",
                    availability.hasFundingSource ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {availability.hasFundingSource
                    ? project.fundingSource
                    : "Informasi belum tersedia"}
                </p>
              </div>
            </div>
            <p className="rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
              Proyek masih berada pada tahap perencanaan sehingga belum memiliki catatan realisasi
              atau pencairan anggaran.
            </p>
          </div>
        ) : !hasAnyBudgetMetric ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-10 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-muted-foreground shadow-xs">
              <FileText className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <p className="text-sm font-semibold text-foreground">Data anggaran belum tersedia</p>
            <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
              Informasi pagu anggaran dan realisasi dana untuk proyek ini belum tercatat di
              database.
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-5 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Pagu Anggaran Total (
                  {availability.hasFundingSource
                    ? project.fundingSource
                    : "Sumber dana belum tersedia"}
                  )
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">
                  {project.budgetCeiling > 0
                    ? formatCurrencyFull(project.budgetCeiling)
                    : "Belum tersedia"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <p className="text-xs text-muted-foreground">Realisasi Anggaran</p>
                  <p className="mt-0.5 font-mono text-lg font-bold text-foreground tabular-nums">
                    {formatCurrencyFull(project.realization)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    {isOverrun ? "Kelebihan Realisasi" : "Sisa Pagu Tersedia"}
                  </p>
                  <p
                    className={cn(
                      "mt-0.5 font-mono text-lg font-bold tabular-nums",
                      isOverrun ? "text-primary" : "text-emerald-700"
                    )}
                  >
                    {project.budgetCeiling > 0
                      ? isOverrun
                        ? `+${formatCurrencyFull(overrunAmount)}`
                        : formatCurrencyFull(remaining)
                      : "Belum tersedia"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-foreground">
                  Tingkat Serapan Dana:{" "}
                  <span className="font-mono font-bold tabular-nums">
                    {utilizationRate !== null
                      ? formatPercentage(utilizationRate, 1)
                      : "Belum tersedia"}
                  </span>
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {project.budgetCeiling <= 0
                    ? "Pagu anggaran belum ditetapkan"
                    : isOverrun
                      ? "Realisasi melebihi pagu anggaran awal"
                      : `${formatCurrencyCompact(remaining)} belum dicairkan`}
                </span>
              </div>

              <div
                className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-label="Proporsi realisasi terhadap pagu anggaran"
                aria-valuenow={Math.round(barWidth)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    isOverrun ? "bg-primary" : "bg-foreground"
                  )}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
            </div>
          </>
        )}
      </section>

      {/* 2. Public Financial Documents (RAB & supporting docs from project_media) */}
      <section aria-label="Dokumen keuangan pendukung" className="space-y-3">
        <div>
          <h2 className="font-heading text-base font-bold text-foreground sm:text-lg">
            Dokumen Keuangan Publik
          </h2>
          <p className="text-xs text-muted-foreground">
            RAB (Rencana Anggaran Biaya), kontrak, dan laporan realisasi anggaran yang tersedia di
            database.
          </p>
        </div>

        {partialMediaError ? (
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/70 px-4 py-3.5 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-2.5 text-xs text-red-800">
              <AlertCircle
                className="h-4 w-4 shrink-0 text-primary"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="font-medium">
                Gagal memuat dokumen keuangan dari database.
              </span>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Coba Muat Ulang</span>
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {/* Dedicated RAB slot (always displayed) */}
            {resolvedRabDoc ? (
              <div className="flex flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded-full bg-muted px-2 py-0.5 font-semibold text-foreground">
                      Dokumen RAB
                    </span>
                    <span className="font-mono text-muted-foreground tabular-nums">
                      {resolvedRabDoc.meta}
                    </span>
                  </div>
                  <p className="flex items-center gap-2 text-sm font-bold text-foreground">
                    <FileText
                      className="h-4 w-4 shrink-0 text-primary"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span className="truncate">{resolvedRabDoc.title}</span>
                  </p>
                </div>

                {resolvedRabDoc.url ? (
                  <a
                    href={resolvedRabDoc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className: "shrink-0",
                    })}
                  >
                    <span>Buka Dokumen</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                ) : (
                  <span className="w-fit rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                    Tercatat di DPA/RAB
                  </span>
                )}
              </div>
            ) : (
              <div className="flex flex-col justify-between gap-2 bg-muted/25 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                <div className="flex items-start gap-2.5">
                  <FileText
                    className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      Rencana Anggaran Biaya (RAB)
                    </p>
                    <p className="text-xs text-muted-foreground">Dokumen RAB belum tersedia.</p>
                  </div>
                </div>
                <span className="w-fit rounded-full border border-dashed border-border bg-card px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                  Belum diunggah
                </span>
              </div>
            )}

            {/* Additional Financial Documents from budgetData & project_media */}
            {mergedOtherDocs.length > 0 ? (
              mergedOtherDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:px-5"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded-full bg-muted px-2 py-0.5 font-semibold text-foreground">
                        {doc.docType}
                      </span>
                      <span className="font-mono text-muted-foreground tabular-nums">
                        {doc.meta}
                      </span>
                    </div>
                    <p className="flex items-center gap-2 text-sm font-bold text-foreground">
                      <FileText
                        className="h-4 w-4 shrink-0 text-primary"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span className="truncate">{doc.title}</span>
                    </p>
                    {doc.summary && (
                      <p className="text-xs text-muted-foreground">{doc.summary}</p>
                    )}
                  </div>

                  {doc.url ? (
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                        className: "shrink-0",
                      })}
                    >
                      <span>Buka Dokumen</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </a>
                  ) : (
                    <span className="w-fit rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                      Ringkasan Tercatat
                    </span>
                  )}
                </div>
              ))
            ) : (
              <div className="flex flex-col justify-between gap-2 bg-muted/15 px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
                <p className="text-xs text-muted-foreground">
                  Dokumen kontrak &amp; laporan realisasi anggaran lainnya belum diunggah ke
                  database.
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 3. Budget Revision History (Preserved slot with empty state) */}
      <section aria-label="Riwayat revisi anggaran" className="space-y-3">
        <div>
          <h2 className="font-heading text-base font-bold text-foreground sm:text-lg">
            Riwayat Perubahan &amp; Revisi Pagu
          </h2>
          <p className="text-xs text-muted-foreground">
            Catatan penyesuaian pagu anggaran beserta alasan dan dokumen pendukung.
          </p>
        </div>

        {budgetData && budgetData.revisions.length > 0 ? (
          <div className="space-y-2.5">
            {budgetData.revisions.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-amber-950">{rev.documentTitle}</span>
                  <span className="font-mono text-[11px] text-amber-800 tabular-nums">
                    {formatDateId(rev.revisionDate)}
                  </span>
                </div>
                <p className="mt-1 text-amber-900">{rev.reason}</p>
                <p className="mt-1.5 font-mono text-[11px] font-semibold text-amber-950 tabular-nums">
                  {formatCurrencyFull(rev.previousCeiling)} → {formatCurrencyFull(rev.revisedCeiling)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-border bg-muted/40 px-5 py-7 text-center">
            <History
              className="h-5 w-5 text-muted-foreground"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <p className="text-xs font-semibold text-foreground">
              Belum ada catatan revisi pagu anggaran
            </p>
            <p className="max-w-md text-xs text-muted-foreground">
              Database saat ini belum memiliki catatan penyesuaian atau adendum pagu untuk proyek
              ini.
            </p>
          </div>
        )}
      </section>

      {/* 4. Budget Allocation Breakdown (Preserved slot with empty state) */}
      <section aria-label="Rincian alokasi anggaran per kategori" className="space-y-3">
        <div>
          <h2 className="font-heading text-base font-bold text-foreground sm:text-lg">
            Rincian Alokasi &amp; Serapan per Kategori
          </h2>
          <p className="text-xs text-muted-foreground">
            Pembagian porsi anggaran menurut komponen pekerjaan utama proyek.
          </p>
        </div>

        {budgetData && budgetData.categories.length > 0 ? (
          <div className="space-y-3 rounded-2xl border border-border bg-card p-5">
            {budgetData.categories.map((cat) => {
              const pct = cat.allocated > 0 ? Math.min(100, Math.round((cat.realized / cat.allocated) * 100)) : 0;
              return (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <span className="font-semibold text-foreground">{cat.name}</span>
                    <span className="font-mono tabular-nums text-muted-foreground">
                      <strong className="text-foreground">{formatCurrencyFull(cat.realized)}</strong> /{" "}
                      {formatCurrencyFull(cat.allocated)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-foreground"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-9 text-center">
            <Layers className="h-5 w-5 text-muted-foreground" strokeWidth={1.6} aria-hidden="true" />
            <p className="text-sm font-semibold text-foreground">
              Rincian alokasi anggaran belum tersedia
            </p>
            <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
              Database proyek saat ini hanya menyediakan pagu total dan realisasi kumulatif tanpa
              rincian per komponen belanja.
            </p>
          </div>
        )}
      </section>

      {/* 5. Expenditure History & Revisions */}
      <section aria-label="Riwayat pengeluaran dana" className="space-y-3">
        <div>
          <h2 className="font-heading text-base font-bold text-foreground sm:text-lg">
            Riwayat Pengeluaran Dana
          </h2>
          <p className="text-xs text-muted-foreground">
            Daftar transaksi pencairan dan pembayaran termin proyek yang tercatat.
          </p>
        </div>

        {budgetData && budgetData.expenditures.length > 0 ? (
          <div className="space-y-2.5">
            {budgetData.expenditures.map((exp) => (
              <div
                key={exp.id}
                className="flex flex-col justify-between gap-2 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-foreground">{exp.title}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {exp.categoryName} · {formatDateId(exp.date)} · {exp.vendor}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs font-bold text-foreground tabular-nums">
                  {formatCurrencyFull(exp.amount)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-9 text-center">
            <Receipt
              className="h-5 w-5 text-muted-foreground"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <p className="text-sm font-semibold text-foreground">
              Belum ada catatan pengeluaran dana
            </p>
            <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
              Riwayat transaksi termin dan pencairan dana per item belum tersedia di database untuk
              proyek ini.
            </p>
          </div>
        )}

      </section>
    </div>
  );
}
