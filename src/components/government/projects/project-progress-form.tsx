"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ProgressComparison } from "@/components/shared/progress-comparison";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import { formatDateId } from "@/lib/helpers/format-date";
import {
  projectProgressSchema,
  type ProjectProgressValues,
} from "@/lib/validations/project.schema";
import { updateGovernmentProjectProgress } from "@/services/government/government-demo.service";
import { useGovernmentDemoStore } from "@/services/government/use-government-demo";
import type { GovernmentProject } from "@/services/government/government-demo.types";

type ProgressFormInput = z.input<typeof projectProgressSchema>;

function ProgressFormInner({ project }: { project: GovernmentProject }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProgressFormInput, unknown, ProjectProgressValues>({
    resolver: zodResolver(projectProgressSchema),
    defaultValues: {
      progress: Math.min(project.progress + 5, 100),
      notes: "",
      evidenceCaption: "",
    },
  });

  const watchedProgress = Number(useWatch({ control, name: "progress" }));
  const isLowerThanCurrent =
    !Number.isNaN(watchedProgress) && watchedProgress < project.progress;

  const risk = calculateProjectRisk({
    startDate: project.startDate,
    endDate: project.endDate,
    actualProgress: project.progress,
    budgetCeiling: project.budgetCeiling,
    realization: project.realization,
  });

  const onSubmit = (values: ProjectProgressValues) => {
    setServerError(null);
    setSuccessMessage(null);

    if (values.progress < project.progress) {
      setServerError(
        `Progres fisik tidak boleh diturunkan lebih rendah dari progres saat ini (${project.progress}%).`
      );
      return;
    }

    const result = updateGovernmentProjectProgress(project.id, values);
    if (result.error || !result.project) {
      setServerError(result.error ?? "Gagal memperbarui progres proyek.");
      return;
    }

    setSuccessMessage(
      `Progres fisik berhasil diperbarui menjadi ${result.project.progress}% dan tercatat di riwayat proyek.`
    );
    reset({
      progress: Math.min(result.project.progress + 5, 100),
      notes: "",
      evidenceCaption: "",
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6"
          noValidate
        >
          <div>
            <h2 className="text-base font-bold text-foreground">
              Formulir Pembaruan Progres Fisik
            </h2>
            <p className="mt-1 text-xs font-medium text-zinc-600">
              Sesuai aturan transparansi proyek, nilai progres baru tidak dapat lebih rendah dari
              capaian terakhir ({project.progress}%).
            </p>
          </div>

          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                strokeWidth={1.75}
              />
              <span>{serverError}</span>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>{successMessage}</span>
            </div>
          )}

          <div>
            <label htmlFor="progress" className="mb-1.5 block text-xs font-bold text-foreground">
              Progres Fisik Terbaru (%) — Minimal {project.progress}%
            </label>
            <Input
              id="progress"
              type="number"
              min={0}
              max={100}
              step={1}
              className="max-w-xs font-bold tabular-nums"
              {...register("progress")}
            />
            {errors.progress && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.progress.message}</p>
            )}
            {isLowerThanCurrent && (
              <p className="mt-1.5 text-xs font-bold text-primary">
                Peringatan: Nilai {watchedProgress}% lebih rendah dari progres saat ini (
                {project.progress}%) dan tidak dapat disimpan.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="notes" className="mb-1.5 block text-xs font-bold text-foreground">
              Catatan Perkembangan Lapangan
            </label>
            <textarea
              id="notes"
              rows={4}
              placeholder="Contoh: Pemasangan U-ditch segmen timur telah mencapai 1,6 km dan pengecoran penutup saluran sedang berlangsung..."
              {...register("notes")}
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            />
            {errors.notes && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.notes.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="evidenceCaption"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Keterangan Dokumentasi Lapangan (Opsional)
            </label>
            <Input
              id="evidenceCaption"
              placeholder="Contoh: Foto pengecoran segmen timur STA 1+600"
              {...register("evidenceCaption")}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
            <Link
              href={`/government/projects/${project.id}`}
              className={buttonVariants({ variant: "outline" })}
            >
              Batal
            </Link>
            <Button type="submit" disabled={isSubmitting}>
              <TrendingUp className="h-4 w-4" strokeWidth={1.75} />
              Simpan Pembaruan Progres
            </Button>
          </div>
        </form>

        {/* Riwayat Progres Terbaru */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-base font-bold text-foreground">Riwayat Progres Tercatat</h2>
          {project.updates.length === 0 ? (
            <p className="mt-3 text-sm font-medium text-zinc-600">
              Belum ada riwayat pembaruan progres pada proyek ini.
            </p>
          ) : (
            <ol className="mt-4 space-y-3">
              {project.updates.map((update) => (
                <li
                  key={update.id}
                  className="rounded-xl border border-border bg-background p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-foreground px-2.5 py-0.5 text-xs font-bold text-background tabular-nums">
                      {update.progress}%
                    </span>
                    <span className="text-xs font-medium text-zinc-600">
                      {formatDateId(update.createdAt)} · {update.updatedByName}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-foreground">{update.notes}</p>
                  {update.evidenceCaption && (
                    <p className="mt-1 text-xs font-medium text-zinc-600">
                      Dokumentasi: {update.evidenceCaption}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      {/* Sidebar Summary */}
      <aside className="space-y-4">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-medium text-zinc-600">Capaian Saat Ini</p>
          <p className="mt-1 text-3xl font-bold text-foreground tabular-nums">
            {project.progress}%
          </p>
          <div className="mt-4">
            <ProgressComparison
              actualProgress={project.progress}
              targetProgress={risk.targetProgress}
            />
          </div>
          <div className="mt-4 border-t border-border pt-3 text-xs font-medium text-zinc-600">
            <p>
              Target jadwal hari ini:{" "}
              <span className="font-bold text-foreground tabular-nums">
                {Math.round(risk.targetProgress)}%
              </span>
            </p>
            <p className="mt-1">
              Tenggat kontrak:{" "}
              <span className="font-bold text-foreground">{formatDateId(project.endDate)}</span>
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}

export function ProjectProgressForm({ projectId }: { projectId: string }) {
  const store = useGovernmentDemoStore();

  if (!store) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  const project = store.projects.find((item) => item.id === projectId);

  if (!project) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <h1 className="text-lg font-bold text-foreground">Proyek tidak ditemukan</h1>
        <Link
          href="/government/projects"
          className={buttonVariants({ variant: "outline", className: "mt-4" })}
        >
          Kembali ke Daftar Proyek
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/government/projects/${project.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 transition-colors duration-150 hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Kembali ke Detail Proyek
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
          Perbarui Progres Fisik
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          {project.code} — {project.name}
        </p>
      </div>

      <ProgressFormInner project={project} />
    </div>
  );
}
