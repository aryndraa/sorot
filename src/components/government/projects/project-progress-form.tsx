"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  FileText,
  ImagePlus,
  Loader2,
  Trash2,
  TrendingUp,
  Upload,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { GovernmentSelect } from "@/components/government/government-select";
import { ProgressComparison } from "@/components/shared/progress-comparison";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import { formatDateId } from "@/lib/helpers/format-date";
import {
  projectProgressSchema,
  type ProjectProgressValues,
} from "@/lib/validations/project.schema";
import { updateGovernmentProjectProgressAsync } from "@/services/government/government.service";
import {
  deleteGovernmentProjectFiles,
  uploadGovernmentProjectFile,
} from "@/services/government/government-storage.service";
import { notifyGovernment } from "@/services/government/government-toast";
import {
  refreshGovernmentStore,
  useGovernmentDemoStore,
} from "@/services/government/use-government-demo";
import type { GovernmentProject } from "@/services/government/government-demo.types";
import type { TimelineDocument, TimelinePhoto } from "@/types/project.types";

type ProgressFormInput = z.input<typeof projectProgressSchema>;

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function ProgressFormInner({ project }: { project: GovernmentProject }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [uploadedPhotos, setUploadedPhotos] = useState<TimelinePhoto[]>([]);
  const [uploadedDocs, setUploadedDocs] = useState<TimelineDocument[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProgressFormInput, unknown, ProjectProgressValues>({
    resolver: zodResolver(projectProgressSchema),
    defaultValues: {
      title: "",
      stageLabel: project.progress >= 95 ? "Penyelesaian" : "Pelaksanaan",
      progress: Math.min(project.progress + 5, 100),
      notes: "",
      evidenceCaption: "",
    },
  });

  const watchedProgress = Number(useWatch({ control, name: "progress" }));
  const watchedStageLabel = useWatch({ control, name: "stageLabel" }) ?? "Pelaksanaan";
  const isLowerThanCurrent =
    !Number.isNaN(watchedProgress) && watchedProgress < project.progress;

  const risk = calculateProjectRisk({
    startDate: project.startDate,
    endDate: project.endDate,
    actualProgress: project.progress,
    budgetCeiling: project.budgetCeiling,
    realization: project.realization,
  });

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        setUploadError("Semua file foto harus berformat gambar (JPG, PNG, atau WebP).");
        continue;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        setUploadError(`Foto "${file.name}" melebihi batas 5 MB.`);
        continue;
      }

      const uploaded = await uploadGovernmentProjectFile(file, "progress");
      if (uploaded.error || !uploaded.data) {
        setUploadError(uploaded.error ?? `Gagal mengunggah foto "${file.name}".`);
        continue;
      }

      const nextPhoto: TimelinePhoto = {
        id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        url: uploaded.data.publicUrl,
        caption: file.name.replace(/\.[^.]+$/, ""),
        date: formatDateId(new Date()),
        phaseLabel: `Progres ${Number.isNaN(watchedProgress) ? project.progress : watchedProgress}%`,
      };
      setUploadedPhotos((prev) => [...prev, nextPhoto]);
    }

    event.target.value = "";
  };

  const handlePhotoCaptionChange = (photoId: string, caption: string) => {
    setUploadedPhotos((prev) =>
      prev.map((photo) => (photo.id === photoId ? { ...photo, caption } : photo))
    );
  };

  const handleRemovePhoto = (photoId: string) => {
    setUploadedPhotos((prev) => prev.filter((photo) => photo.id !== photoId));
  };

  const handleDocumentUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const added: TimelineDocument[] = [];
    for (const file of files) {
      const isPdf =
        file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      if (!isPdf) {
        setUploadError(`Dokumen "${file.name}" wajib berformat PDF.`);
        continue;
      }
      if (file.size <= 0) {
        setUploadError(`Dokumen "${file.name}" kosong dan tidak dapat diunggah.`);
        continue;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        setUploadError(`Dokumen "${file.name}" melebihi batas 5 MB.`);
        continue;
      }
      const uploaded = await uploadGovernmentProjectFile(file, "progress");
      if (uploaded.error || !uploaded.data) {
        setUploadError(uploaded.error ?? `Gagal mengunggah dokumen "${file.name}".`);
        continue;
      }
      added.push({
        id: `tdoc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: file.name.replace(/\.[^.]+$/, ""),
        fileType: "PDF",
        sizeLabel: uploaded.data.fileSizeLabel,
        fileUrl: uploaded.data.publicUrl,
        storagePath: uploaded.data.storagePath,
      });
    }

    if (added.length > 0) {
      setUploadedDocs((prev) => [...prev, ...added]);
    }
    event.target.value = "";
  };

  const handleRemoveDoc = (docId: string) => {
    const target = uploadedDocs.find((doc) => doc.id === docId);
    setUploadedDocs((prev) => prev.filter((doc) => doc.id !== docId));
    if (target?.storagePath) {
      void deleteGovernmentProjectFiles([target.storagePath]);
    }
  };

  const onSubmit = async (values: ProjectProgressValues) => {
    setServerError(null);
    setSuccessMessage(null);

    if (values.progress < project.progress) {
      const message = `Progres fisik tidak boleh diturunkan lebih rendah dari progres saat ini (${project.progress}%).`;
      setServerError(message);
      notifyGovernment({
        type: "warning",
        title: "Pembaruan progres ditolak",
        description: message,
      });
      return;
    }

    const normalizedPhotos = uploadedPhotos.map((photo) => ({
      ...photo,
      phaseLabel: `Progres ${values.progress}%`,
    }));

    const result = await updateGovernmentProjectProgressAsync(project.id, values, {
      photos: normalizedPhotos,
      documents: uploadedDocs,
    });

    if (result.error || !result.data) {
      const docPaths = uploadedDocs
        .map((d) => d.storagePath)
        .filter((p): p is string => Boolean(p));
      if (docPaths.length > 0) {
        void deleteGovernmentProjectFiles(docPaths);
      }
      const message = result.error ?? "Gagal memperbarui progres proyek.";
      setServerError(message);
      notifyGovernment({
        type: "error",
        title: "Gagal memperbarui progres",
        description: message,
      });
      return;
    }

    await refreshGovernmentStore();

    setSuccessMessage(
      `Progres fisik berhasil diperbarui menjadi ${result.data.progress}% beserta ${normalizedPhotos.length} foto dokumentasi dan ${uploadedDocs.length} dokumen pendukung.`
    );
    notifyGovernment({
      type: "success",
      title: `Progres fisik diperbarui ke ${result.data.progress}%`,
      description: `${values.title} (${normalizedPhotos.length} foto, ${uploadedDocs.length} dokumen).`,
    });
    setUploadedPhotos([]);
    setUploadedDocs([]);
    reset({
      title: "",
      stageLabel: result.data.progress >= 100 ? "Penyelesaian" : "Pelaksanaan",
      progress: Math.min(result.data.progress + 5, 100),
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
              Formulir Pembaruan Progres &amp; Dokumentasi Lapangan
            </h2>
            <p className="mt-1 text-xs font-medium text-zinc-600">
              Data ini akan tampil pada linimasa &amp; galeri dokumentasi proyek publik. Nilai
              progres tidak dapat lebih rendah dari capaian terakhir ({project.progress}%).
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

          <div
            data-tutorial-target="gov-progress-inputs"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <div className="sm:col-span-2">
              <label htmlFor="title" className="mb-1.5 block text-xs font-bold text-foreground">
                Judul Tahapan / Pembaruan Progres
              </label>
              <Input
                id="title"
                placeholder="Contoh: Pengecoran Penutup Saluran & Uji Alir Segmen Timur"
                {...register("title")}
              />
              {errors.title && (
                <p className="mt-1 text-xs font-medium text-primary">{errors.title.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="progress"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Progres Fisik Terbaru (%) — Minimal {project.progress}%
              </label>
              <Input
                id="progress"
                type="number"
                min={0}
                max={100}
                step={1}
                className="font-bold tabular-nums"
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
              <label
                htmlFor="stageLabel"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Fase Pelaksanaan
              </label>
              <GovernmentSelect
                value={watchedStageLabel}
                onChange={(value) =>
                  setValue(
                    "stageLabel",
                    value as "Perencanaan" | "Pelaksanaan" | "Penyelesaian",
                    { shouldValidate: true }
                  )
                }
                ariaLabel="Fase Pelaksanaan"
                className="w-full"
                options={[
                  { value: "Perencanaan", label: "Perencanaan" },
                  { value: "Pelaksanaan", label: "Pelaksanaan" },
                  { value: "Penyelesaian", label: "Penyelesaian" },
                ]}
              />
            </div>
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

          {/* Upload Multi-Foto Dokumentasi Lapangan */}
          <div
            data-tutorial-target="gov-progress-photos"
            className="space-y-3 rounded-xl border border-border bg-secondary/30 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-foreground">
                  Upload Foto Dokumentasi Lapangan
                </p>
                <p className="mt-0.5 text-xs font-medium text-zinc-600">
                  Unggah satu atau beberapa foto progres (JPG/PNG/WebP, maks 5 MB per foto).
                </p>
              </div>
              {uploadedPhotos.length > 0 && (
                <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 tabular-nums">
                  {uploadedPhotos.length} foto terlampir
                </span>
              )}
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-border bg-card/80 px-4 py-5 text-center transition-colors duration-150 hover:border-zinc-400 hover:bg-card">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-secondary text-foreground">
                <ImagePlus className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <span className="text-xs font-bold text-foreground">
                Klik untuk memilih foto dokumentasi
              </span>
              <span className="text-[11px] font-medium text-zinc-500">
                Mendukung multi-upload JPG, PNG, atau WebP (maks. 5 MB)
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="sr-only"
              />
            </label>

            {uploadedPhotos.length > 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {uploadedPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="overflow-hidden rounded-xl border border-border bg-card"
                  >
                    <div className="relative aspect-[16/10] w-full bg-secondary">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.url}
                        alt={photo.caption}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(photo.id)}
                        className="absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-foreground/85 text-background transition-colors duration-150 hover:bg-primary"
                        aria-label="Hapus foto dokumentasi"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                    <div className="p-2.5">
                      <Input
                        value={photo.caption}
                        onChange={(event) =>
                          handlePhotoCaptionChange(photo.id, event.target.value)
                        }
                        placeholder="Keterangan foto lapangan..."
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upload Dokumen Pendukung Tahapan */}
          <div
            data-tutorial-target="gov-progress-docs"
            className="space-y-3 rounded-xl border border-border bg-secondary/30 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-foreground">
                  Dokumen Pendukung Tahapan (Opsional)
                </p>
                <p className="mt-0.5 text-xs font-medium text-zinc-600">
                  Lampirkan Laporan Mingguan, Berita Acara Pemeriksaan (BAPP), atau PHO (maks 5 MB).
                </p>
              </div>
              {uploadedDocs.length > 0 && (
                <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 tabular-nums">
                  {uploadedDocs.length} dokumen
                </span>
              )}
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-border bg-card/80 px-4 py-4 text-center transition-colors duration-150 hover:border-zinc-400 hover:bg-card">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-secondary text-foreground">
                <Upload className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <span className="text-xs font-bold text-foreground">
                Klik untuk mengunggah berkas dokumen
              </span>
              <span className="text-[11px] font-medium text-zinc-500">
                PDF (maks. 5 MB)
              </span>
              <input
                type="file"
                accept=".pdf,application/pdf"
                multiple
                onChange={handleDocumentUpload}
                className="sr-only"
              />
            </label>

            {uploadedDocs.length > 0 && (
              <ul className="space-y-2">
                {uploadedDocs.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2 font-medium text-foreground">
                      <FileText className="h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={1.75} />
                      <span className="truncate">{doc.title}</span>
                      <span className="shrink-0 text-zinc-500">
                        ({doc.fileType} · {doc.sizeLabel})
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDoc(doc.id)}
                      className="text-primary hover:underline"
                    >
                      Hapus
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {uploadError && <p className="text-xs font-medium text-primary">{uploadError}</p>}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
            <Link
              href={`/government/projects/${project.id}`}
              className={buttonVariants({ variant: "outline" })}
            >
              Batal
            </Link>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              ) : (
                <TrendingUp className="h-4 w-4" strokeWidth={1.75} />
              )}
              {isSubmitting ? "Menyimpan..." : "Simpan Pembaruan Progres"}
            </Button>
          </div>
        </form>

        {/* Riwayat Progres Tercatat */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-base font-bold text-foreground">
            Riwayat Progres &amp; Dokumentasi Tercatat
          </h2>
          {project.updates.length === 0 ? (
            <p className="mt-3 text-sm font-medium text-zinc-600">
              Belum ada riwayat pembaruan progres pada proyek ini.
            </p>
          ) : (
            <ol className="mt-4 space-y-4">
              {project.updates.map((update) => (
                <li
                  key={update.id}
                  className="rounded-xl border border-border bg-background p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-foreground px-2.5 py-0.5 text-xs font-bold text-background tabular-nums">
                        {update.progress}%
                      </span>
                      <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
                        {update.stageLabel}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-zinc-600">
                      {formatDateId(update.createdAt)} · {update.updatedByName}
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-bold text-foreground">{update.title}</p>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-zinc-700">
                    {update.notes}
                  </p>

                  {update.photos.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {update.photos.map((photo) => (
                        <figure
                          key={photo.id}
                          className="overflow-hidden rounded-xl border border-border bg-card"
                        >
                          <div className="aspect-[16/10] w-full bg-secondary">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={photo.url}
                              alt={photo.caption}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <figcaption className="truncate px-2 py-1.5 text-[11px] font-medium text-zinc-600">
                            {photo.caption}
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  )}

                  {update.documents.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {update.documents.map((doc) => (
                        <span
                          key={doc.id}
                          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-3 py-1 text-xs font-medium text-foreground"
                        >
                          <FileText className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} />
                          <span>{doc.title}</span>
                          <span className="text-zinc-500">({doc.sizeLabel})</span>
                        </span>
                      ))}
                    </div>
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
          <div className="mt-4 space-y-1 border-t border-border pt-3 text-xs font-medium text-zinc-600">
            <p>
              Target jadwal hari ini:{" "}
              <span className="font-bold text-foreground tabular-nums">
                {Math.round(risk.targetProgress)}%
              </span>
            </p>
            <p>
              Tenggat kontrak:{" "}
              <span className="font-bold text-foreground">{formatDateId(project.endDate)}</span>
            </p>
            <p className="flex items-center gap-1.5 pt-1 text-zinc-700">
              <Camera className="h-3.5 w-3.5 text-zinc-500" strokeWidth={1.75} />
              <span>
                Total foto tercatat:{" "}
                <strong className="tabular-nums">
                  {project.updates.reduce((acc, u) => acc + u.photos.length, 0)}
                </strong>
              </span>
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
          Perbarui Progres &amp; Dokumentasi Lapangan
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          {project.code} — {project.name}
        </p>
      </div>

      <ProgressFormInner project={project} />
    </div>
  );
}
