"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Building2, Calendar, FileText, MapPin, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { ANOMALY_LABELS } from "@/lib/constants/project-status";
import { formatCurrencyCompact, formatCurrencyFull, formatPercentage } from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import { ProjectCard } from "@/components/public/project-card";
import { ProjectTimeline } from "@/components/public/projects/timeline/project-timeline";
import { ProgressComparison } from "@/components/shared/progress-comparison";
import { ProjectStatusBadge, RiskLevelBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import type { PublicProjectDetail, PublicProjectSummary } from "@/types/project.types";

type DetailTab = "timeline" | "overview" | "budget" | "feedback";

const DETAIL_TABS: { id: DetailTab; label: string }[] = [
  { id: "timeline", label: "Linimasa & Dokumentasi" },
  { id: "overview", label: "Ringkasan Proyek" },
  { id: "budget", label: "Anggaran & Serapan" },
  { id: "feedback", label: "Masukan Warga" },
];

interface ProjectDetailViewProps {
  detail: PublicProjectDetail;
  relatedProjects: PublicProjectSummary[];
}

export function ProjectDetailView({ detail, relatedProjects }: ProjectDetailViewProps) {
  const { project, milestones, feedbacks, isMockTimeline } = detail;
  const [activeTab, setActiveTab] = React.useState<DetailTab>("timeline");
  const [showProposalNotice, setShowProposalNotice] = React.useState(false);

  const assessment = calculateProjectRisk({
    startDate: project.startDate,
    endDate: project.endDate,
    actualProgress: project.progress,
    budgetCeiling: project.budgetCeiling,
    realization: project.realization,
  });

  const remainingBudget = Math.max(0, project.budgetCeiling - project.realization);

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted-foreground">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 font-medium text-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Public Projects</span>
        </Link>
        <span>/</span>
        <span className="font-mono tabular-nums">{project.code}</span>
      </nav>

      {/* Project Header */}
      <header className="grid grid-cols-1 gap-6 rounded-3xl border border-border bg-card p-5 md:p-7 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2">
            <ProjectStatusBadge status={project.status} />
            <RiskLevelBadge riskLevel={assessment.riskLevel} />
            <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
              {project.category}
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
              {formatDateId(project.startDate)} – {formatDateId(project.endDate)}
            </span>
          </div>

          <ProgressComparison
            actualProgress={project.progress}
            targetProgress={assessment.targetProgress}
            className="pt-1"
          />
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-muted p-4 lg:col-span-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Pagu Anggaran</p>
              <p className="mt-0.5 font-mono text-base font-bold text-foreground tabular-nums">
                {formatCurrencyCompact(project.budgetCeiling)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Serapan Dana</p>
              <p className="mt-0.5 font-mono text-base font-bold text-foreground tabular-nums">
                {formatPercentage(assessment.budgetAbsorptionRate, 1)}
              </p>
            </div>
          </div>

          <div className="border-t border-border/70 pt-3">
            <p className="text-[11px] text-muted-foreground">Pelaksana Kontrak</p>
            <p className="mt-0.5 text-xs font-semibold text-foreground">{project.contractor}</p>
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

      {/* Section Tab Navigation */}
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
              {tab.id === "feedback" && feedbacks.length > 0 && (
                <span className="ml-1.5 font-mono text-[11px] tabular-nums">
                  ({feedbacks.length})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      {activeTab === "timeline" && (
        <ProjectTimeline milestones={milestones} isMockTimeline={isMockTimeline} />
      )}

      {activeTab === "overview" && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-border bg-card p-6 lg:col-span-7">
            <h2 className="font-heading text-lg font-bold text-foreground">Deskripsi Proyek</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{project.description}</p>

            {/* Supporting Document: Project Proposal */}
            <div className="space-y-2 border-t border-border/70 pt-4">
              <p className="text-xs font-bold text-foreground">Dokumen Pendukung</p>
              <button
                type="button"
                onClick={() => setShowProposalNotice((prev) => !prev)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-border bg-muted/50 px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <FileText
                    className="h-4 w-4 shrink-0 text-primary"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="truncate text-xs font-semibold text-foreground">
                    Proposal Proyek — {project.code}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                  PDF · 3,4 MB
                </span>
              </button>
              {showProposalNotice && (
                <p className="rounded-xl bg-muted px-3.5 py-2 text-[11px] text-muted-foreground">
                  Dokumen Proposal Proyek ({project.code}) ditampilkan sebagai pratinjau simulasi;
                  berkas PDF resmi tersedia setelah integrasi penyimpanan instansi.
                </p>
              )}
            </div>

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
            <div className="space-y-2 p-5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Sumber Dana</span>
                <span className="font-semibold text-foreground">{project.fundingSource}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Pembaruan Terakhir</span>
                <span className="font-mono font-semibold text-foreground tabular-nums">
                  {formatDateId(project.updatedAt)}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === "budget" && (
        <section className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-card p-6 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Pagu Anggaran</p>
            <p className="mt-1 font-mono text-xl font-bold text-foreground tabular-nums">
              {formatCurrencyFull(project.budgetCeiling)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Realisasi Anggaran</p>
            <p className="mt-1 font-mono text-xl font-bold text-foreground tabular-nums">
              {formatCurrencyFull(project.realization)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Sisa Pagu</p>
            <p className="mt-1 font-mono text-xl font-bold text-foreground tabular-nums">
              {formatCurrencyFull(remainingBudget)}
            </p>
          </div>
        </section>
      )}

      {activeTab === "feedback" && (
        <section className="space-y-4">
          {feedbacks.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-muted px-6 py-12 text-center">
              <MessageSquare className="h-6 w-6 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
              <p className="text-sm font-semibold text-foreground">Belum ada masukan warga</p>
              <p className="text-xs text-muted-foreground">
                Warga terdaftar dapat menyampaikan masukan atau laporan kendala melalui panel warga.
              </p>
            </div>
          ) : (
            feedbacks.map((item) => (
              <div key={item.id} className="space-y-3 rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-foreground">{item.authorName}</span>
                  <span className="font-mono text-muted-foreground tabular-nums">
                    {formatDateId(item.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-foreground">{item.content}</p>
                {item.response && (
                  <div className="rounded-xl bg-muted p-3.5 text-xs">
                    <p className="font-bold text-foreground">
                      Tanggapan {item.respondedBy ?? "Instansi"}
                    </p>
                    <p className="mt-1 leading-relaxed text-muted-foreground">{item.response}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </section>
      )}

      {/* Related Projects */}
      {relatedProjects.length > 0 && (
        <section className="space-y-4 border-t border-border pt-8">
          <h2 className="font-heading text-lg font-bold text-foreground">Proyek Terkait</h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {relatedProjects.map((item) => (
              <ProjectCard key={item.id} project={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
