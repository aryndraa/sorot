"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import {
  ArrowLeft,
  CheckCircle2,
  FilePlus2,
  ImagePlus,
  Info,
  Loader2,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PROJECT_CATEGORIES } from "@/lib/constants/project-status";
import {
  ALLOWED_REPORT_PHOTO_TYPES,
  createReportSchema,
  MAX_REPORT_PHOTO_SIZE_BYTES,
  MAX_REPORT_PHOTO_SIZE_MB,
  type CreateReportInput,
} from "@/lib/validations/report.schema";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PublicProjectSummary } from "@/types/project.types";

interface CreateReportFormProps {
  projects: PublicProjectSummary[];
}

interface PhotoAttachment {
  fileName: string;
  sizeLabel: string;
  previewUrl: string;
}

const SELECT_CLASSES =
  "h-10 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function CreateReportForm({ projects }: CreateReportFormProps) {
  const [projectSearch, setProjectSearch] = React.useState("");
  const [photo, setPhoto] = React.useState<PhotoAttachment | null>(null);
  const [photoError, setPhotoError] = React.useState<string | null>(null);
  const [showAiHint, setShowAiHint] = React.useState(false);
  const [isSubmittedSuccess, setIsSubmittedSuccess] = React.useState(false);
  const [submittedTitle, setSubmittedTitle] = React.useState("");

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateReportInput>({
    resolver: zodResolver(createReportSchema),
    defaultValues: {
      projectId: "",
      title: "",
      category: "",
      location: "",
      description: "",
    },
  });

  const liveValues = useWatch({ control });

  const filteredProjects = React.useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
    );
  }, [projectSearch, projects]);

  const selectedProject = React.useMemo(
    () => projects.find((item) => item.id === liveValues.projectId) ?? null,
    [liveValues.projectId, projects]
  );

  React.useEffect(() => {
    return () => {
      if (photo?.previewUrl) {
        URL.revokeObjectURL(photo.previewUrl);
      }
    };
  }, [photo]);

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_REPORT_PHOTO_TYPES.includes(file.type as (typeof ALLOWED_REPORT_PHOTO_TYPES)[number])) {
      setPhotoError("Format foto harus JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_REPORT_PHOTO_SIZE_BYTES) {
      setPhotoError(`Ukuran foto maksimal ${MAX_REPORT_PHOTO_SIZE_MB} MB.`);
      event.target.value = "";
      return;
    }

    if (photo?.previewUrl) {
      URL.revokeObjectURL(photo.previewUrl);
    }

    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    setPhoto({
      fileName: file.name,
      sizeLabel: `${sizeMb} MB`,
      previewUrl: URL.createObjectURL(file),
    });
  };

  const handleRemovePhoto = () => {
    if (photo?.previewUrl) {
      URL.revokeObjectURL(photo.previewUrl);
    }
    setPhoto(null);
    setPhotoError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const onSubmit = async (values: CreateReportInput) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    setSubmittedTitle(values.title);
    setIsSubmittedSuccess(true);
  };

  const handleCreateAnother = () => {
    reset();
    setProjectSearch("");
    handleRemovePhoto();
    setShowAiHint(false);
    setIsSubmittedSuccess(false);
    setSubmittedTitle("");
  };

  if (isSubmittedSuccess) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-emerald-200 bg-card p-6 sm:p-8">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <h1 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
                Simulasi Pengiriman Laporan Berhasil
              </h1>
              <p className="text-sm text-muted-foreground">
                Laporan <span className="font-semibold text-foreground">&ldquo;{submittedTitle}&rdquo;</span>{" "}
                telah lolos validasi formulir.
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-muted p-4 text-xs leading-relaxed text-muted-foreground">
            Catatan: Ini adalah simulasi pengiriman sisi antarmuka sebelum integrasi database dan
            penyimpanan backend diaktifkan, sehingga data belum tersimpan secara permanen.
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/user/reports"
              className={buttonVariants({ variant: "default", size: "default" })}
            >
              Lihat Daftar Laporan Saya
            </Link>
            <Button type="button" variant="outline" size="default" onClick={handleCreateAnother}>
              <FilePlus2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Buat Laporan Lain</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <header className="space-y-3">
        <Link
          href="/user/reports"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Kembali ke Laporan Saya</span>
        </Link>

        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Buat Laporan
          </h1>
          <p className="text-sm text-muted-foreground">
            Sampaikan kendala pelaksanaan atau kondisi lapangan proyek pembangunan publik di Bali
            kepada instansi terkait.
          </p>
        </div>
      </header>

      {/* 2. Short Reporting Guidelines */}
      <section
        aria-label="Petunjuk pelaporan"
        className="rounded-2xl border border-border bg-card p-4 sm:p-5"
      >
        <div className="flex items-start gap-3">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-primary"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div className="space-y-2">
            <h2 className="text-xs font-bold text-foreground">Panduan Singkat Pelaporan</h2>
            <ul className="grid grid-cols-1 gap-x-6 gap-y-1 text-xs text-muted-foreground sm:grid-cols-2">
              <li>• Pilih proyek pembangunan yang relevan dengan kendala.</li>
              <li>• Tuliskan lokasi spesifik (nama jalan, desa, atau patokan).</li>
              <li>• Jelaskan permasalahan secara objektif dan jelas.</li>
              <li>• Sertakan foto kondisi lapangan bila tersedia.</li>
              <li className="sm:col-span-2">
                • Pastikan informasi yang disampaikan benar dan dapat dipertanggungjawabkan.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Form + Live Summary Grid */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
      >
        {/* Left: Form Inputs */}
        <div className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:col-span-7">
          {/* A. Proyek Terkait */}
          <div className="space-y-2">
            <label htmlFor="report-project" className="block text-xs font-bold text-foreground">
              Proyek Terkait <span className="text-primary">*</span>
            </label>

            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <Input
                type="search"
                value={projectSearch}
                onChange={(e) => setProjectSearch(e.target.value)}
                placeholder="Cari nama proyek, kode, atau wilayah..."
                aria-label="Cari proyek terkait"
                className="h-9 pl-9 text-xs"
              />
            </div>

            <select
              id="report-project"
              aria-invalid={Boolean(errors.projectId)}
              className={cn(
                SELECT_CLASSES,
                errors.projectId && "border-destructive focus-visible:ring-destructive"
              )}
              {...register("projectId")}
            >
              <option value="">
                {filteredProjects.length === 0
                  ? "Tidak ada proyek yang cocok dengan pencarian"
                  : "Pilih proyek pembangunan..."}
              </option>
              {filteredProjects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name} — {project.region}
                </option>
              ))}
            </select>

            {errors.projectId && (
              <p className="text-xs font-medium text-destructive">{errors.projectId.message}</p>
            )}
          </div>

          {/* B. Judul Laporan & C. Kategori */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="report-title" className="block text-xs font-bold text-foreground">
                Judul Laporan <span className="text-primary">*</span>
              </label>
              <Input
                id="report-title"
                placeholder="Contoh: Penutup galian saluran bergeser di depan simpang"
                aria-invalid={Boolean(errors.title)}
                className={cn(errors.title && "border-destructive focus-visible:ring-destructive")}
                {...register("title")}
              />
              {errors.title && (
                <p className="text-xs font-medium text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="report-category" className="block text-xs font-bold text-foreground">
                Kategori Laporan <span className="text-primary">*</span>
              </label>
              <select
                id="report-category"
                aria-invalid={Boolean(errors.category)}
                className={cn(
                  SELECT_CLASSES,
                  errors.category && "border-destructive focus-visible:ring-destructive"
                )}
                {...register("category")}
              >
                <option value="">Pilih kategori...</option>
                {PROJECT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-xs font-medium text-destructive">{errors.category.message}</p>
              )}
            </div>

            {/* D. Lokasi Permasalahan */}
            <div className="space-y-1.5">
              <label htmlFor="report-location" className="block text-xs font-bold text-foreground">
                Lokasi Permasalahan <span className="text-primary">*</span>
              </label>
              <Input
                id="report-location"
                placeholder="Nama jalan, banjar, atau patokan lokasi"
                aria-invalid={Boolean(errors.location)}
                className={cn(
                  errors.location && "border-destructive focus-visible:ring-destructive"
                )}
                {...register("location")}
              />
              {errors.location && (
                <p className="text-xs font-medium text-destructive">{errors.location.message}</p>
              )}
            </div>
          </div>

          {/* E. Uraian Permasalahan + Optional AI Helper UI */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="report-description"
                className="block text-xs font-bold text-foreground"
              >
                Uraian Permasalahan <span className="text-primary">*</span>
              </label>

              <button
                type="button"
                onClick={() => setShowAiHint((prev) => !prev)}
                aria-expanded={showAiHint}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-background"
              >
                <Sparkles className="h-3 w-3 text-primary" strokeWidth={1.75} aria-hidden="true" />
                <span>Bantuan Penulisan (Opsional)</span>
              </button>
            </div>

            {showAiHint && (
              <div className="rounded-xl border border-border bg-muted/60 p-3 text-xs text-muted-foreground">
                <p className="font-semibold text-foreground">
                  Asisten AI belum terhubung pada tahap ini
                </p>
                <p className="mt-1 leading-relaxed">
                  Anda tetap dapat menulis laporan secara langsung. Gunakan struktur singkat:{" "}
                  <span className="font-medium text-foreground">
                    (1) Kondisi yang ditemukan, (2) Dampak bagi warga/pengguna jalan, dan (3)
                    Waktu kejadian.
                  </span>
                </p>
              </div>
            )}

            <textarea
              id="report-description"
              rows={5}
              placeholder="Contoh: Pada 28 November sore setelah hujan, pelat baja penutup galian saluran di depan Jl. Imam Bonjol No. 118 bergeser sekitar 20 cm sehingga berisiko bagi pengendara motor."
              aria-invalid={Boolean(errors.description)}
              className={cn(
                "w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                errors.description && "border-destructive focus-visible:ring-destructive"
              )}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs font-medium text-destructive">{errors.description.message}</p>
            )}
          </div>

          {/* F. Foto Bukti */}
          <div className="space-y-2">
            <label htmlFor="report-photo" className="block text-xs font-bold text-foreground">
              Foto Bukti (Opsional)
            </label>

            {!photo ? (
              <label
                htmlFor="report-photo"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 px-4 py-6 text-center transition-colors hover:bg-muted/70"
              >
                <ImagePlus
                  className="h-6 w-6 text-muted-foreground"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-foreground">
                    Pilih foto kondisi lapangan
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Format JPG, PNG, atau WebP · Maksimal {MAX_REPORT_PHOTO_SIZE_MB} MB
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  id="report-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />
              </label>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-border bg-muted/40">
                <div className="relative aspect-[16/10] w-full bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.previewUrl}
                    alt="Pratinjau foto bukti laporan"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{photo.fileName}</p>
                    <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                      {photo.sizeLabel}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRemovePhoto}
                    className="shrink-0 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>Hapus Foto</span>
                  </Button>
                </div>
              </div>
            )}

            {photoError && <p className="text-xs font-medium text-destructive">{photoError}</p>}
          </div>
        </div>

        {/* Right: Live Ringkasan Laporan + Submit */}
        <aside
          aria-label="Ringkasan laporan"
          className="space-y-5 rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-20 lg:col-span-5"
        >
          <div className="border-b border-border pb-3">
            <h2 className="font-heading text-base font-bold text-foreground">
              Ringkasan Laporan
            </h2>
            <p className="text-xs text-muted-foreground">
              Periksa kembali data sebelum dikirim. Anda masih dapat mengubah isian di sebelah
              kiri.
            </p>
          </div>

          <dl className="space-y-3 text-xs">
            <div>
              <dt className="text-muted-foreground">Proyek Terkait</dt>
              <dd className="mt-0.5 font-semibold text-foreground">
                {selectedProject
                  ? `${selectedProject.name} (${selectedProject.region})`
                  : "Belum dipilih"}
              </dd>
            </div>

            <div>
              <dt className="text-muted-foreground">Judul Laporan</dt>
              <dd className="mt-0.5 font-semibold text-foreground">
                {liveValues.title?.trim() || "Belum diisi"}
              </dd>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-muted-foreground">Kategori</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {liveValues.category || "Belum dipilih"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Lokasi</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {liveValues.location?.trim() || "Belum diisi"}
                </dd>
              </div>
            </div>

            <div>
              <dt className="text-muted-foreground">Uraian Permasalahan</dt>
              <dd className="mt-0.5 line-clamp-4 leading-relaxed text-foreground">
                {liveValues.description?.trim() || "Belum diisi"}
              </dd>
            </div>

            <div>
              <dt className="text-muted-foreground">Foto Bukti</dt>
              <dd className="mt-1">
                {photo ? (
                  <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/40 p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.previewUrl}
                      alt="Miniatur foto bukti"
                      className="h-10 w-14 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">{photo.fileName}</p>
                      <p className="font-mono text-[10px] text-muted-foreground tabular-nums">
                        {photo.sizeLabel}
                      </p>
                    </div>
                  </div>
                ) : (
                  <span className="font-medium text-muted-foreground">Tidak ada foto dilampirkan</span>
                )}
              </dd>
            </div>
          </dl>

          <div className="space-y-2.5 border-t border-border pt-4">
            <Button
              type="submit"
              variant="default"
              size="default"
              disabled={isSubmitting}
              className="w-full"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Mengirim Laporan...</span>
                </>
              ) : (
                <span>Kirim Laporan</span>
              )}
            </Button>
            <p className="text-center text-[11px] text-muted-foreground">
              Pengiriman masih menggunakan simulasi lokal sebelum integrasi backend aktif.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
