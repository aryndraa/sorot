"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { differenceInCalendarDays } from "date-fns";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Download,
  FileText,
  MapPin,
} from "lucide-react";
import { ANOMALY_LABELS } from "@/lib/constants/project-status";
import { formatCurrencyFull } from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import { downloadMockDocumentSummary } from "@/components/public/projects/budget/budget-modals";
import { Button, buttonVariants } from "@/components/ui/button";
import type {
  ProjectOverviewAccountability,
  ProjectRiskAssessment,
  PublicProjectSummary,
} from "@/types/project.types";

interface ProjectOverviewSectionProps {
  project: PublicProjectSummary;
  assessment: ProjectRiskAssessment;
  overview: ProjectOverviewAccountability;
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
  assessment,
  overview,
}: ProjectOverviewSectionProps) {
  const [showProposalNotice, setShowProposalNotice] = React.useState(false);

  const contract = overview.contract;
  const durationDays = getSafeDurationDays(contract?.startDate, contract?.endDate);
  const hasContractInfo = Boolean(
    contract &&
      (contract.contractNumber ||
        contract.procurementMethod ||
        contract.contractValue !== undefined ||
        contract.startDate ||
        contract.endDate)
  );

  const hasValidCoordinates =
    Number.isFinite(project.latitude) && Number.isFinite(project.longitude);

  return (
    <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* Left Column: Description, Scope, Stakeholders, Contract, Proposal */}
      <div className="space-y-6 rounded-2xl border border-border bg-card p-6 lg:col-span-7">
        {/* 1. Project Description */}
        <div className="space-y-2.5">
          <h2 className="font-heading text-lg font-bold text-foreground">Deskripsi Proyek</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{project.description}</p>

          {assessment.anomalies.length > 0 && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-xs font-bold text-red-700">Indikator Pengawasan Terdeteksi</p>
              <ul className="mt-1.5 list-inside list-disc space-y-1 text-xs text-red-700">
                {assessment.anomalies.map((anomaly) => (
                  <li key={anomaly}>{ANOMALY_LABELS[anomaly]}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* 2. Scope of Work */}
        {overview.scopeOfWork.length > 0 && (
          <div className="space-y-2.5 border-t border-border/70 pt-5">
            <h3 className="text-xs font-bold text-foreground">Lingkup Pekerjaan</h3>
            <ul className="space-y-2">
              {overview.scopeOfWork.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
                >
                  <CheckCircle2
                    className="mt-1 h-4 w-4 shrink-0 text-foreground"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 3. Project Stakeholders & Accountability */}
        {overview.stakeholders.length > 0 && (
          <div className="space-y-3 border-t border-border/70 pt-5">
            <h3 className="text-xs font-bold text-foreground">Pihak yang Terlibat</h3>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {overview.stakeholders.map((party) => (
                <div
                  key={`${party.role}-${party.name}`}
                  className="rounded-xl border border-border/80 bg-muted/40 px-3.5 py-2.5"
                >
                  <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                    <Building2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{party.role}</span>
                  </dt>
                  <dd className="mt-1 text-xs font-bold leading-snug text-foreground">
                    {party.name}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* 4. Contract & Procurement Information */}
        {hasContractInfo && contract && (
          <div className="space-y-3 border-t border-border/70 pt-5">
            <h3 className="text-xs font-bold text-foreground">Informasi Kontrak &amp; Pengadaan</h3>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-xs sm:grid-cols-2">
              {contract.contractNumber && (
                <div>
                  <dt className="text-muted-foreground">Nomor Kontrak</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                    {contract.contractNumber}
                  </dd>
                </div>
              )}

              {contract.procurementMethod && (
                <div>
                  <dt className="text-muted-foreground">Metode Pengadaan</dt>
                  <dd className="mt-0.5 font-semibold text-foreground">
                    {contract.procurementMethod}
                  </dd>
                </div>
              )}

              {contract.contractValue !== undefined && (
                <div>
                  <dt className="text-muted-foreground">Nilai Kontrak</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                    {formatCurrencyFull(contract.contractValue)}
                  </dd>
                </div>
              )}

              {durationDays !== null && (
                <div>
                  <dt className="text-muted-foreground">Durasi Pelaksanaan</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                    {durationDays.toLocaleString("id-ID")} hari kalender
                  </dd>
                </div>
              )}

              {contract.startDate && (
                <div>
                  <dt className="text-muted-foreground">Tanggal Mulai</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                    {formatDateId(contract.startDate)}
                  </dd>
                </div>
              )}

              {contract.endDate && (
                <div>
                  <dt className="text-muted-foreground">Tanggal Selesai</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                    {formatDateId(contract.endDate)}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        )}

        {/* 5. Supporting Document: Project Proposal */}
        <div className="space-y-2 border-t border-border/70 pt-5">
          <h3 className="text-xs font-bold text-foreground">Dokumen Pendukung</h3>
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-muted/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => setShowProposalNotice((prev) => !prev)}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FileText
                className="h-4 w-4 shrink-0 text-primary"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">
                  Proposal Proyek — {project.code}
                </p>
                <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  PDF · 3,4 MB
                </p>
              </div>
            </button>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowProposalNotice((prev) => !prev)}
              >
                <span>{showProposalNotice ? "Tutup Info" : "Pratinjau"}</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  downloadMockDocumentSummary({
                    title: `Proposal Proyek — ${project.name}`,
                    docType: "Proposal Proyek",
                    publishedAt: project.startDate,
                    summary: project.description,
                    projectCode: project.code,
                  })
                }
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Unduh</span>
              </Button>
            </div>
          </div>

          {showProposalNotice && (
            <p className="rounded-xl bg-muted px-3.5 py-2 text-[11px] text-muted-foreground">
              Dokumen Proposal Proyek ({project.code}) ditampilkan sebagai pratinjau simulasi;
              berkas PDF resmi tersedia setelah integrasi penyimpanan instansi.
            </p>
          )}
        </div>
      </div>

      {/* Right Column: Preserved Project Image & Metadata + Compact Location */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card lg:col-span-5">
        <div className="relative aspect-[16/10] w-full bg-muted">
          <Image
            src={project.imageUrl}
            alt={project.name}
            fill
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="object-cover"
          />
        </div>

        <div className="space-y-4 p-5 text-xs">
          <div className="space-y-2">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Sumber Dana</span>
              <span className="text-right font-semibold text-foreground">{project.fundingSource}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Pembaruan Terakhir</span>
              <span className="font-mono font-semibold text-foreground tabular-nums">
                {formatDateId(project.updatedAt)}
              </span>
            </div>
          </div>

          {/* Compact Project Location */}
          <div className="space-y-2 border-t border-border/70 pt-3.5">
            <div className="flex items-center gap-1.5 font-bold text-foreground">
              <MapPin className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
              <span>Lokasi Proyek</span>
            </div>

            <div className="space-y-1 text-muted-foreground">
              {overview.location?.addressOrArea && (
                <p className="font-semibold text-foreground">{overview.location.addressOrArea}</p>
              )}
              <p>{overview.location?.administrativeArea ?? project.region}</p>
              {overview.location?.corridorOrSegment && (
                <p className="text-[11px]">{overview.location.corridorOrSegment}</p>
              )}
            </div>

            {hasValidCoordinates && (
              <div className="pt-1">
                <Link
                  href="/map"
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
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
