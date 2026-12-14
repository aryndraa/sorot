import Link from "next/link";
import { ArrowLeft, ExternalLink, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressComparison } from "@/components/shared/progress-comparison";
import {
  ProjectStatusBadge,
  ReportModerationBadge,
  ReportStatusBadge,
  RiskLevelBadge,
} from "@/components/shared/status-badge";
import { formatCurrencyFull, formatPercentage } from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import type { AdminProjectDetail } from "@/services/admin/admin-projects.service";

export function AdminProjectDetailView({ project }: { project: AdminProjectDetail }) {
  const absorption =
    project.budgetCeiling > 0
      ? Math.round((project.realization / project.budgetCeiling) * 1000) / 10
      : 0;
  const categories = project.budgetData.categories ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            Kembali ke Semua Proyek
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">{project.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <ProjectStatusBadge status={project.status} />
            <RiskLevelBadge riskLevel={project.riskLevel} />
            <span className="text-xs font-medium tabular-nums text-zinc-600">
              {project.code} · {project.agencyName} · {project.regionName}
            </span>
          </div>
        </div>

        <Link
          href={`/projects/${project.code}`}
          target="_blank"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-bold text-foreground transition-colors hover:bg-secondary"
        >
          Lihat Halaman Publik
          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
        </Link>
      </div>

      <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-secondary/60 px-4 py-3 text-xs font-medium text-zinc-700">
        <Info className="h-4 w-4 shrink-0 text-foreground" strokeWidth={1.75} />
        <span>Mode pengawasan — data dikelola oleh instansi pelaksana.</span>
      </div>

      {/* Summary & Budget */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="border-border bg-card lg:col-span-7">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-foreground">Ringkasan Proyek</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {project.description && (
              <p className="font-medium leading-relaxed text-zinc-700">{project.description}</p>
            )}
            <ProgressComparison
              actualProgress={project.progress}
              targetProgress={project.targetProgress}
            />
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border bg-secondary/50 p-4 text-xs">
              <div>
                <p className="text-zinc-500">Pagu Anggaran</p>
                <p className="mt-0.5 font-bold tabular-nums text-foreground">
                  {formatCurrencyFull(project.budgetCeiling)}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">Realisasi ({formatPercentage(absorption)})</p>
                <p className="mt-0.5 font-bold tabular-nums text-foreground">
                  {formatCurrencyFull(project.realization)}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">Kontraktor</p>
                <p className="mt-0.5 font-medium text-foreground">{project.contractor || "—"}</p>
              </div>
              <div>
                <p className="text-zinc-500">Jadwal Pelaksanaan</p>
                <p className="mt-0.5 font-medium tabular-nums text-foreground">
                  {formatDateId(project.startDate)} – {formatDateId(project.endDate)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-foreground">
              Rincian Anggaran (5 Kategori RAB)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {categories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-xs font-medium text-zinc-600">
                Belum ada rincian pos anggaran.
              </div>
            ) : (
              <div className="divide-y divide-border text-xs">
                {categories.map((cat, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                    <span className="font-medium text-foreground">{cat.name ?? `Pos ${i + 1}`}</span>
                    <span className="font-bold tabular-nums text-foreground">
                      {formatCurrencyFull(Number(cat.realized ?? 0))} /{" "}
                      <span className="font-medium text-zinc-500">
                        {formatCurrencyFull(Number(cat.allocated ?? 0))}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Updates, Reports, Feedbacks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="border-border bg-card lg:col-span-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-foreground">
              Linimasa Progres ({project.updates.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {project.updates.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-xs font-medium text-zinc-600">
                Belum ada pembaruan progres.
              </div>
            ) : (
              <div className="space-y-3">
                {project.updates.map((u) => (
                  <div key={u.id} className="rounded-2xl border border-border bg-secondary/40 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-foreground">{u.title}</p>
                      <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-bold tabular-nums">
                        {formatPercentage(u.progress)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-zinc-600">{u.notes}</p>
                    <p className="mt-1.5 text-[11px] font-medium tabular-nums text-zinc-500">
                      {u.stageLabel} · {formatDateId(u.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-6">
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold text-foreground">
                Laporan Warga ({project.reports.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {project.reports.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-xs font-medium text-zinc-600">
                  Belum ada laporan warga pada proyek ini.
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {project.reports.map((r) => (
                    <Link
                      key={r.id}
                      href={`/admin/reports/${r.id}`}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0 hover:text-primary"
                    >
                      <span className="text-xs font-bold text-foreground">{r.title}</span>
                      <div className="flex items-center gap-1.5">
                        <ReportModerationBadge status={r.moderationStatus} />
                        <ReportStatusBadge status={r.status} />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold text-foreground">
                Masukan Warga ({project.feedbacks.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {project.feedbacks.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-xs font-medium text-zinc-600">
                  Belum ada masukan warga.
                </div>
              ) : (
                <div className="space-y-3">
                  {project.feedbacks.map((f) => (
                    <div key={f.id} className="rounded-xl border border-border bg-secondary/40 p-3 text-xs">
                      <div className="flex justify-between gap-2 font-bold text-foreground">
                        <span>{f.userName}</span>
                        <span className="font-medium tabular-nums text-zinc-500">
                          {formatDateId(f.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 font-medium text-zinc-700">{f.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
