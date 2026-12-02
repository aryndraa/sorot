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
  Wallet,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatCurrencyFull,
  formatPercentage,
} from "@/lib/helpers/format-currency";
import {
  projectBudgetSchema,
  type ProjectBudgetValues,
} from "@/lib/validations/project.schema";
import { updateGovernmentProjectBudget } from "@/services/government/government-demo.service";
import { useGovernmentDemoStore } from "@/services/government/use-government-demo";
import type { GovernmentProject } from "@/services/government/government-demo.types";

type BudgetFormInput = z.input<typeof projectBudgetSchema>;

function BudgetFormInner({ project }: { project: GovernmentProject }) {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<BudgetFormInput, unknown, ProjectBudgetValues>({
    resolver: zodResolver(projectBudgetSchema),
    defaultValues: {
      budgetCeiling: project.budgetCeiling,
      realization: project.realization,
      notes: "",
    },
  });

  const watchedCeiling = Number(useWatch({ control, name: "budgetCeiling" })) || 0;
  const watchedRealization = Number(useWatch({ control, name: "realization" })) || 0;
  const absorptionRate =
    watchedCeiling > 0 ? (watchedRealization / watchedCeiling) * 100 : 0;
  const isOverrun = watchedCeiling > 0 && watchedRealization > watchedCeiling;
  const budgetDifference = watchedCeiling - watchedRealization;
  const hasMismatch =
    watchedCeiling > 0 && absorptionRate - project.progress >= 25;

  const onSubmit = (values: ProjectBudgetValues) => {
    const updated = updateGovernmentProjectBudget(project.id, values);
    if (updated) {
      setSuccessMessage(
        "Data pagu dan realisasi anggaran berhasil diperbarui pada catatan proyek."
      );
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:col-span-2"
        noValidate
      >
        <div>
          <h2 className="text-base font-bold text-foreground">
            Formulir Pagu &amp; Realisasi Anggaran
          </h2>
          <p className="mt-1 text-xs font-medium text-zinc-600">
            Perbarui nilai pagu kontrak atau realisasi pencairan termin untuk perhitungan serapan
            otomatis.
          </p>
        </div>

        {successMessage && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{successMessage}</span>
          </div>
        )}

        {isOverrun && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm font-medium text-red-900"
          >
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-primary"
              strokeWidth={1.75}
            />
            <div>
              <p className="font-bold text-red-900">
                Peringatan Anomali: Realisasi Melebihi Pagu (Budget Overrun)
              </p>
              <p className="mt-0.5 text-xs font-medium text-red-800 tabular-nums">
                Realisasi melebihi pagu sebesar{" "}
                <span className="font-bold">
                  {formatCurrencyFull(Math.abs(budgetDifference))}
                </span>{" "}
                ({formatPercentage(absorptionRate, 1)}). Proyek akan otomatis ditandai Risiko Tinggi
                di portal publik.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="budgetCeiling"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Pagu Anggaran (Rp)
            </label>
            <Input
              id="budgetCeiling"
              type="number"
              step={1000000}
              className="font-bold tabular-nums"
              {...register("budgetCeiling")}
            />
            {errors.budgetCeiling && (
              <p className="mt-1 text-xs font-medium text-primary">
                {errors.budgetCeiling.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="realization"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Realisasi Anggaran (Rp)
            </label>
            <Input
              id="realization"
              type="number"
              step={1000000}
              className="font-bold tabular-nums"
              {...register("realization")}
            />
            {errors.realization && (
              <p className="mt-1 text-xs font-medium text-primary">
                {errors.realization.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="notes" className="mb-1.5 block text-xs font-bold text-foreground">
            Catatan Pembaruan / Referensi Termin
          </label>
          <textarea
            id="notes"
            rows={4}
            placeholder="Contoh: Pencairan termin ke-3 sesuai Berita Acara Pemeriksaan Pekerjaan (BAPP) bulan November 2026..."
            {...register("notes")}
            className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          />
          {errors.notes && (
            <p className="mt-1 text-xs font-medium text-primary">{errors.notes.message}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
          <Link
            href={`/government/projects/${project.id}`}
            className={buttonVariants({ variant: "outline" })}
          >
            Kembali
          </Link>
          <Button type="submit" disabled={isSubmitting}>
            <Wallet className="h-4 w-4" strokeWidth={1.75} />
            Simpan Data Anggaran
          </Button>
        </div>
      </form>

      {/* Live Absorption Preview */}
      <aside className="space-y-4">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-medium text-zinc-600">Simulasi Serapan Anggaran</p>
          <p
            className={
              isOverrun
                ? "mt-1 text-3xl font-bold text-primary tabular-nums"
                : "mt-1 text-3xl font-bold text-foreground tabular-nums"
            }
          >
            {formatPercentage(absorptionRate, 1)}
          </p>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className={
                isOverrun
                  ? "h-full rounded-full bg-primary"
                  : "h-full rounded-full bg-foreground"
              }
              style={{ width: `${Math.min(absorptionRate, 100)}%` }}
            />
          </div>

          <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs font-medium text-zinc-700 tabular-nums">
            <div className="flex justify-between gap-2">
              <span className="text-zinc-600">Pagu</span>
              <span className="font-bold text-foreground">
                {formatCurrencyFull(watchedCeiling)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-zinc-600">Realisasi</span>
              <span className="font-bold text-foreground">
                {formatCurrencyFull(watchedRealization)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-zinc-600">
                {isOverrun ? "Kelebihan Pagu" : "Sisa Pagu"}
              </span>
              <span className={isOverrun ? "font-bold text-primary" : "font-bold text-foreground"}>
                {formatCurrencyFull(Math.abs(budgetDifference))}
              </span>
            </div>
            <div className="flex justify-between gap-2 border-t border-border pt-2">
              <span className="text-zinc-600">Progres Fisik Saat Ini</span>
              <span className="font-bold text-foreground">{project.progress}%</span>
            </div>
          </div>

          {hasMismatch && !isOverrun && (
            <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
              Serapan anggaran lebih tinggi &ge; 25% dibanding progres fisik ({project.progress}%).
              Indikator ketidakseimbangan serapan akan aktif.
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}

export function ProjectBudgetForm({ projectId }: { projectId: string }) {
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
          Perbarui Anggaran &amp; Realisasi
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          {project.code} — {project.name}
        </p>
      </div>

      <BudgetFormInner project={project} />
    </div>
  );
}
