"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, CheckCircle2, Save } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BALI_REGIONS,
  PROJECT_CATEGORIES,
  PROJECT_STATUS_LABELS,
} from "@/lib/constants/project-status";
import {
  projectFormSchema,
  type ProjectFormValues,
} from "@/lib/validations/project.schema";
import {
  createGovernmentProject,
  updateGovernmentProject,
} from "@/services/government/government-demo.service";
import { useGovernmentDemoStore } from "@/services/government/use-government-demo";
import type { GovernmentProject } from "@/services/government/government-demo.types";
import type { ProjectStatus } from "@/types/project.types";

type ProjectFormInput = z.input<typeof projectFormSchema>;

interface ProjectFormInnerProps {
  mode: "create" | "edit";
  initialProject?: GovernmentProject;
}

function ProjectFormInner({ mode, initialProject }: ProjectFormInnerProps) {
  const router = useRouter();
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormInput, unknown, ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: initialProject
      ? {
          code: initialProject.code,
          name: initialProject.name,
          category: initialProject.category,
          region: initialProject.region,
          description: initialProject.description,
          contractor: initialProject.contractor,
          fundingSource: initialProject.fundingSource,
          budgetCeiling: initialProject.budgetCeiling,
          startDate: initialProject.startDate,
          endDate: initialProject.endDate,
          latitude: initialProject.latitude,
          longitude: initialProject.longitude,
          status: initialProject.status,
          isPlanned: initialProject.isPlanned,
        }
      : {
          code: "BLI-DPS-2026-030",
          name: "",
          category: PROJECT_CATEGORIES[0],
          region: BALI_REGIONS[0],
          description: "",
          contractor: "",
          fundingSource: "APBD Provinsi Bali 2026",
          budgetCeiling: 5_000_000_000,
          startDate: "2026-12-01",
          endDate: "2027-08-31",
          latitude: -8.65,
          longitude: 115.2167,
          status: "ongoing",
          isPlanned: false,
        },
  });

  const isPlannedChecked = Boolean(useWatch({ control, name: "isPlanned" }));

  const onSubmit = (values: ProjectFormValues) => {
    if (mode === "create") {
      const created = createGovernmentProject(values);
      setSubmitMessage("Proyek baru berhasil ditambahkan ke data instansi.");
      router.push(`/government/projects/${created.id}`);
      return;
    }

    if (initialProject) {
      updateGovernmentProject(initialProject.id, values);
      setSubmitMessage("Perubahan data proyek berhasil disimpan.");
      router.push(`/government/projects/${initialProject.id}`);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {submitMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>{submitMessage}</span>
        </div>
      )}

      {/* Informasi Utama */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-base font-bold text-foreground">Informasi Utama Proyek</h2>
        <p className="mt-1 text-xs font-medium text-zinc-600">
          Identitas resmi paket pekerjaan yang akan tampil di portal transparansi publik.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="code" className="mb-1.5 block text-xs font-bold text-foreground">
              Kode Proyek
            </label>
            <Input
              id="code"
              placeholder="Contoh: BLI-DPS-2026-030"
              className="font-mono"
              {...register("code")}
            />
            {errors.code && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.code.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="category" className="mb-1.5 block text-xs font-bold text-foreground">
              Kategori Pembangunan
            </label>
            <select
              id="category"
              {...register("category")}
              className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              {PROJECT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.category.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="name" className="mb-1.5 block text-xs font-bold text-foreground">
              Nama Paket Proyek
            </label>
            <Input
              id="name"
              placeholder="Contoh: Rehabilitasi Saluran Drainase Jl. Gatot Subroto Timur"
              {...register("name")}
            />
            {errors.name && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="region" className="mb-1.5 block text-xs font-bold text-foreground">
              Wilayah Kabupaten/Kota Bali
            </label>
            <select
              id="region"
              {...register("region")}
              className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              {BALI_REGIONS.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
            {errors.region && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.region.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="contractor" className="mb-1.5 block text-xs font-bold text-foreground">
              Kontraktor Pelaksana
            </label>
            <Input
              id="contractor"
              placeholder="Contoh: PT Bali Karya Infrastruktur"
              {...register("contractor")}
            />
            {errors.contractor && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.contractor.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="description" className="mb-1.5 block text-xs font-bold text-foreground">
              Deskripsi Lingkup Pekerjaan
            </label>
            <textarea
              id="description"
              rows={4}
              placeholder="Uraikan panjang ruas, volume pekerjaan, dan manfaat proyek bagi masyarakat Bali..."
              {...register("description")}
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-primary">
                {errors.description.message}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Anggaran, Jadwal & Status */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-base font-bold text-foreground">Anggaran, Jadwal &amp; Koordinat</h2>
        <p className="mt-1 text-xs font-medium text-zinc-600">
          Jadwal dan pagu digunakan sistem untuk menghitung target progres serta indikator risiko
          otomatis.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              className="tabular-nums"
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
              htmlFor="fundingSource"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Sumber Pendanaan
            </label>
            <Input
              id="fundingSource"
              placeholder="Contoh: APBD Provinsi Bali 2026"
              {...register("fundingSource")}
            />
            {errors.fundingSource && (
              <p className="mt-1 text-xs font-medium text-primary">
                {errors.fundingSource.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="startDate" className="mb-1.5 block text-xs font-bold text-foreground">
              Tanggal Mulai Kontrak
            </label>
            <Input id="startDate" type="date" {...register("startDate")} />
            {errors.startDate && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.startDate.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="endDate" className="mb-1.5 block text-xs font-bold text-foreground">
              Target Tanggal Selesai
            </label>
            <Input id="endDate" type="date" {...register("endDate")} />
            {errors.endDate && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.endDate.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="latitude" className="mb-1.5 block text-xs font-bold text-foreground">
              Koordinat Lintang (Bali: -9.0 s.d. -7.9)
            </label>
            <Input
              id="latitude"
              type="number"
              step="0.0001"
              className="tabular-nums"
              {...register("latitude")}
            />
            {errors.latitude && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.latitude.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="longitude" className="mb-1.5 block text-xs font-bold text-foreground">
              Koordinat Bujur (Bali: 114.3 s.d. 115.8)
            </label>
            <Input
              id="longitude"
              type="number"
              step="0.0001"
              className="tabular-nums"
              {...register("longitude")}
            />
            {errors.longitude && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.longitude.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="status" className="mb-1.5 block text-xs font-bold text-foreground">
              Status Pelaksanaan
            </label>
            <select
              id="status"
              disabled={isPlannedChecked}
              {...register("status")}
              className="h-10 w-full rounded-xl border border-input bg-background px-3.5 text-sm font-medium text-foreground disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              {(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((statusKey) => (
                <option key={statusKey} value={statusKey}>
                  {PROJECT_STATUS_LABELS[statusKey]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end pb-2">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-foreground">
              <input
                type="checkbox"
                {...register("isPlanned")}
                className="h-4 w-4 rounded border-zinc-300 accent-foreground"
              />
              <span>Tandai sebagai Rencana Proyek (Pra-Konstruksi)</span>
            </label>
          </div>
        </div>
      </section>

      {/* Form Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link
          href={
            initialProject
              ? `/government/projects/${initialProject.id}`
              : "/government/projects"
          }
          className={buttonVariants({ variant: "outline" })}
        >
          Batal
        </Link>
        <Button type="submit" disabled={isSubmitting}>
          <Save className="h-4 w-4" strokeWidth={1.75} />
          {mode === "create" ? "Simpan Proyek Baru" : "Simpan Perubahan"}
        </Button>
      </div>
    </form>
  );
}

export function ProjectForm({
  mode,
  projectId,
}: {
  mode: "create" | "edit";
  projectId?: string;
}) {
  const store = useGovernmentDemoStore();

  if (!store) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  const initialProject =
    mode === "edit" && projectId
      ? store.projects.find((project) => project.id === projectId)
      : undefined;

  if (mode === "edit" && !initialProject) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <h1 className="text-lg font-bold text-foreground">Proyek tidak ditemukan</h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          Data proyek yang ingin Anda sunting tidak tersedia di penyimpanan Demo Mode.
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href={
              initialProject
                ? `/government/projects/${initialProject.id}`
                : "/government/projects"
            }
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 transition-colors duration-150 hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            {initialProject ? "Kembali ke Detail Proyek" : "Kembali ke Daftar Proyek"}
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            {mode === "create" ? "Tambah Proyek Pembangunan Baru" : "Edit Data Proyek"}
          </h1>
          <p className="mt-1 text-sm font-medium text-zinc-600">
            {mode === "create"
              ? "Lengkapi informasi kontrak, pagu anggaran, jadwal, dan koordinat wilayah Bali."
              : `Memperbarui data paket ${initialProject?.code}.`}
          </p>
        </div>
      </div>

      <ProjectFormInner
        key={initialProject?.id ?? "create"}
        mode={mode}
        initialProject={initialProject}
      />
    </div>
  );
}
