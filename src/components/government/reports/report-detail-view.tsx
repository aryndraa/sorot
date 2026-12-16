"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  FolderKanban,
  Loader2,
  MapPin,
  Send,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ReportStatusBadge } from "@/components/shared/status-badge";
import { formatDateId } from "@/lib/helpers/format-date";
import {
  REPORT_STATUS_LABELS,
  type ReportPriority,
  type ReportStatus,
} from "@/lib/constants/report-status";
import {
  reportActionSchema,
  type ReportActionValues,
} from "@/lib/validations/report.schema";
import { GovernmentSelect } from "@/components/government/government-select";
import { PRIORITY_LABELS } from "@/services/government/government-demo.service";
import { updateGovernmentReportStatusAsync } from "@/services/government/government.service";
import {
  deleteGovernmentReportMediaFiles,
  uploadGovernmentReportResponseImage,
} from "@/services/government/government-storage.service";
import { notifyGovernment } from "@/services/government/government-toast";
import {
  refreshGovernmentStore,
  useGovernmentDemoStore,
} from "@/services/government/use-government-demo";
import type { GovernmentReport } from "@/services/government/government-demo.types";

const PRIORITY_STYLES: Record<ReportPriority, string> = {
  critical: "border-red-200 bg-red-50 text-red-700",
  high: "border-amber-200 bg-amber-50 text-amber-800",
  medium: "border-zinc-200 bg-zinc-100 text-zinc-700",
  low: "border-zinc-200 bg-white text-zinc-600",
};

const WORKFLOW_STEPS: ReportStatus[] = [
  "received",
  "verified",
  "in_progress",
  "resolved",
];

const ALLOWED_NEXT_STATUSES: Record<ReportStatus, ReportStatus[]> = {
  received: ["verified", "rejected"],
  verified: ["in_progress", "rejected"],
  in_progress: ["resolved"],
  resolved: [],
  rejected: [],
};

interface PendingResponseImage {
  id: string;
  storagePath: string;
  publicUrl: string;
  caption: string;
  fileName: string;
  fileSizeLabel: string;
}

function ReportFollowUpForm({ report }: { report: GovernmentReport }) {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [responseImages, setResponseImages] = useState<PendingResponseImage[]>([]);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [uploadPhotoError, setUploadPhotoError] = useState<string | null>(null);

  const allowedNextStatuses = ALLOWED_NEXT_STATUSES[report.status] ?? [];
  const isVerificationStage = report.status === "received";
  const isFinalStatus = allowedNextStatuses.length === 0;
  const nextRecommendedStatus: ReportStatus = allowedNextStatuses[0] ?? report.status;

  const {
    register,
    control,
    setValue,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReportActionValues>({
    resolver: zodResolver(reportActionSchema),
    defaultValues: {
      status: nextRecommendedStatus,
      priority: report.priority,
      notes: "",
    },
  });

  const watchedStatus = useWatch({ control, name: "status" }) ?? nextRecommendedStatus;
  const watchedPriority = useWatch({ control, name: "priority" }) ?? report.priority;

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setUploadPhotoError(null);
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    setIsUploadingPhoto(true);
    try {
      for (const file of files) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          setUploadPhotoError(`Foto "${file.name}" wajib berformat JPG, PNG, atau WebP.`);
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          setUploadPhotoError(`Foto "${file.name}" melebihi batas maksimal 5 MB.`);
          continue;
        }

        const uploaded = await uploadGovernmentReportResponseImage(file);
        if (uploaded.error || !uploaded.data) {
          setUploadPhotoError(uploaded.error ?? `Gagal mengunggah foto "${file.name}".`);
          continue;
        }

        setResponseImages((prev) => [
          ...prev,
          {
            id: `resp-img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            storagePath: uploaded.data!.storagePath,
            publicUrl: uploaded.data!.publicUrl,
            caption: file.name.replace(/\.[^.]+$/, ""),
            fileName: uploaded.data!.fileName,
            fileSizeLabel: uploaded.data!.fileSizeLabel,
          },
        ]);
      }
    } finally {
      setIsUploadingPhoto(false);
      event.target.value = "";
    }
  };

  const handleRemovePhoto = (photoId: string) => {
    const target = responseImages.find((img) => img.id === photoId);
    setResponseImages((prev) => prev.filter((img) => img.id !== photoId));
    if (target?.storagePath) {
      void deleteGovernmentReportMediaFiles([target.storagePath]);
    }
  };

  const onSubmit = async (values: ReportActionValues) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (isUploadingPhoto) {
      setErrorMessage("Tunggu hingga proses unggah foto tanggapan selesai.");
      return;
    }

    const effectiveValues: ReportActionValues = isVerificationStage
      ? values
      : {
          ...values,
          status: nextRecommendedStatus,
          priority: report.priority,
        };

    if (isFinalStatus || !allowedNextStatuses.includes(effectiveValues.status)) {
      const message = "Perubahan status harus mengikuti alur verifikasi secara berurutan.";
      setErrorMessage(message);
      notifyGovernment({
        type: "error",
        title: "Transisi status tidak valid",
        description: message,
      });
      return;
    }

    const result = await updateGovernmentReportStatusAsync(report.id, effectiveValues, {
      responseImages: responseImages.map((img) => ({
        storagePath: img.storagePath,
        publicUrl: img.publicUrl,
        caption: img.caption,
      })),
    });
    if (result.error || !result.data) {
      if (responseImages.length > 0) {
        void deleteGovernmentReportMediaFiles(responseImages.map((img) => img.storagePath));
        setResponseImages([]);
      }
      const message = result.error ?? "Gagal menyimpan tindak lanjut laporan.";
      setErrorMessage(message);
      notifyGovernment({
        type: "error",
        title: "Gagal menyimpan tindak lanjut",
        description: message,
      });
      return;
    }

    await refreshGovernmentStore();
    setResponseImages([]);
    setSuccessMessage(
      `Status laporan diperbarui menjadi "${REPORT_STATUS_LABELS[effectiveValues.status]}" dan dicatat di timeline tindak lanjut.`
    );
    notifyGovernment({
      type: "success",
      title: "Tindak lanjut laporan disimpan",
      description: `Status diperbarui ke "${REPORT_STATUS_LABELS[effectiveValues.status]}" (Prioritas ${PRIORITY_LABELS[effectiveValues.priority]}).`,
    });
    const nextAllowed = ALLOWED_NEXT_STATUSES[effectiveValues.status] ?? [];
    reset({
      status: nextAllowed[0] ?? effectiveValues.status,
      priority: effectiveValues.priority,
      notes: "",
    });
  };

  return (
    <form
      data-tutorial-target="gov-report-followup-form"
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-2xl border border-border bg-card p-5"
      noValidate
    >
      <div>
        <h2 className="text-base font-bold text-foreground">Form Tindak Lanjut Instansi</h2>
        <p className="mt-1 text-xs font-medium text-zinc-600">
          Perbarui status penanganan dan tulis tanggapan resmi yang dapat dipantau warga.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs font-medium text-red-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs font-medium text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>{successMessage}</span>
        </div>
      )}

      {isFinalStatus ? (
        <div className="rounded-xl border border-border bg-secondary/50 px-3.5 py-3 text-xs font-medium text-zinc-700">
          Laporan ini sudah berada pada status akhir (
          <span className="font-bold text-foreground">
            {REPORT_STATUS_LABELS[report.status]}
          </span>
          ) dan tidak dapat diubah lagi.
        </div>
      ) : isVerificationStage ? (
        <>
          <div>
            <label htmlFor="status" className="mb-1.5 block text-xs font-bold text-foreground">
              Status Penanganan Berikutnya
            </label>
            <GovernmentSelect
              value={watchedStatus}
              onChange={(value) =>
                setValue("status", value as ReportStatus, { shouldValidate: true })
              }
              ariaLabel="Status Penanganan Berikutnya"
              className="w-full"
              options={allowedNextStatuses.map((statusKey) => ({
                value: statusKey,
                label: REPORT_STATUS_LABELS[statusKey],
              }))}
            />
            <p className="mt-1 text-[11px] font-medium text-zinc-500">
              Pilih hasil verifikasi laporan sebelum dilanjutkan ke tahap penanganan.
            </p>
          </div>

          <div>
            <label htmlFor="priority" className="mb-1.5 block text-xs font-bold text-foreground">
              Tingkat Prioritas
            </label>
            <GovernmentSelect
              value={watchedPriority}
              onChange={(value) =>
                setValue("priority", value as ReportPriority, { shouldValidate: true })
              }
              ariaLabel="Tingkat Prioritas"
              className="w-full"
              options={(Object.keys(PRIORITY_LABELS) as ReportPriority[]).map((priorityKey) => ({
                value: priorityKey,
                label: PRIORITY_LABELS[priorityKey],
              }))}
            />
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5 text-xs font-medium text-zinc-700">
          Tahap berikutnya:{" "}
          <span className="font-bold text-foreground">
            {REPORT_STATUS_LABELS[nextRecommendedStatus]}
          </span>
        </div>
      )}

      <div>
        <label htmlFor="notes" className="mb-1.5 block text-xs font-bold text-foreground">
          Tanggapan Resmi &amp; Catatan Lapangan
        </label>
        <textarea
          id="notes"
          rows={4}
          disabled={isFinalStatus}
          placeholder="Contoh: Tim pengawas telah meninjau lokasi dan menginstruksikan kontraktor memasang rambu lampu peringatan hari ini..."
          {...register("notes")}
          className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60"
        />
        {errors.notes && (
          <p className="mt-1 text-xs font-medium text-primary">{errors.notes.message}</p>
        )}
      </div>

      {!isFinalStatus && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label className="block text-xs font-bold text-foreground">
              Foto Bukti Tindak Lanjut (Opsional)
            </label>
            {responseImages.length > 0 && (
              <span className="text-[11px] font-medium text-zinc-600 tabular-nums">
                {responseImages.length} foto
              </span>
            )}
          </div>

          <label
            className={cn(
              "flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border bg-secondary/30 px-4 py-3.5 text-center transition-colors",
              isUploadingPhoto
                ? "cursor-wait opacity-70"
                : "cursor-pointer hover:border-zinc-400 hover:bg-secondary/50"
            )}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground">
              {isUploadingPhoto ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              ) : (
                <Upload className="h-4 w-4" strokeWidth={1.75} />
              )}
            </div>
            <span className="text-xs font-bold text-foreground">
              {isUploadingPhoto ? "Mengunggah foto..." : "Unggah Foto Tanggapan"}
            </span>
            <span className="text-[11px] font-medium text-zinc-500">
              JPG, PNG, atau WebP (maks. 5 MB)
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={isUploadingPhoto || isSubmitting}
              onChange={handlePhotoUpload}
              className="sr-only"
            />
          </label>

          {uploadPhotoError && (
            <p className="text-xs font-medium text-primary">{uploadPhotoError}</p>
          )}

          {responseImages.length > 0 && (
            <div className="space-y-2">
              {responseImages.map((img) => (
                <div
                  key={img.id}
                  className="flex items-center gap-3 rounded-xl border border-border bg-background p-2.5"
                >
                  <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-secondary">
                    <Image
                      src={img.publicUrl}
                      alt={img.caption || img.fileName}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <input
                      type="text"
                      value={img.caption}
                      onChange={(e) =>
                        setResponseImages((prev) =>
                          prev.map((item) =>
                            item.id === img.id ? { ...item, caption: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Keterangan foto tanggapan..."
                      className="w-full rounded-lg border border-input bg-card px-2.5 py-1 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    />
                    <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                      {img.fileName} · {img.fileSizeLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(img.id)}
                    aria-label={`Hapus foto ${img.fileName}`}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-red-50 hover:text-primary"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <Button
        type="submit"
        variant="dark"
        disabled={isSubmitting || isUploadingPhoto || isFinalStatus}
        className="w-full"
      >
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
        ) : (
          <Send className="h-4 w-4" strokeWidth={1.75} />
        )}
        <span>{isSubmitting ? "Menyimpan..." : "Simpan Tindak Lanjut"}</span>
      </Button>
    </form>
  );
}

export function ReportDetailView({ reportId }: { reportId: string }) {
  const store = useGovernmentDemoStore();

  if (!store) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-80" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Skeleton className="h-96 rounded-2xl lg:col-span-2" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  const report = store.reports.find((item) => item.id === reportId);

  if (!report) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <h1 className="text-lg font-bold text-foreground">Laporan tidak ditemukan</h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          ID laporan masyarakat tidak tersedia dalam data antrean instansi.
        </p>
        <Link
          href="/government/reports"
          className={buttonVariants({ variant: "outline", className: "mt-4" })}
        >
          Kembali ke Antrean Laporan
        </Link>
      </div>
    );
  }

  const currentStepIndex = WORKFLOW_STEPS.indexOf(report.status);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/government/reports"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 transition-colors duration-150 hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Kembali ke Antrean Laporan
        </Link>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {report.status === "received" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              <Clock className="h-3 w-3 shrink-0" strokeWidth={2} />
              Belum Diverifikasi
            </span>
          ) : (
            <ReportStatusBadge status={report.status} />
          )}
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
              PRIORITY_STYLES[report.priority]
            )}
          >
            Prioritas {PRIORITY_LABELS[report.priority]}
          </span>
          <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-medium text-zinc-700">
            {report.category}
          </span>
        </div>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {report.title}
        </h1>
      </div>

      {/* Progress Stepper */}
      <div
        data-tutorial-target="gov-report-stepper"
        className="rounded-2xl border border-border bg-card p-4 sm:p-5"
      >
        <p className="mb-3 text-xs font-bold text-zinc-600">Alur Penanganan Laporan</p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {WORKFLOW_STEPS.map((step, index) => {
            const isCompleted =
              report.status !== "rejected" && currentStepIndex >= index;
            const isCurrent = report.status === step;
            return (
              <div
                key={step}
                className={cn(
                  "rounded-xl border px-3 py-2.5 text-xs font-medium",
                  isCurrent
                    ? "border-foreground bg-foreground text-background"
                    : isCompleted
                      ? "border-border bg-secondary text-foreground"
                      : "border-border bg-card text-zinc-500"
                )}
              >
                <span className="font-bold tabular-nums">{index + 1}. </span>
                <span>{REPORT_STATUS_LABELS[step]}</span>
              </div>
            );
          })}
        </div>
        {report.status === "rejected" && (
          <p className="mt-3 text-xs font-bold text-primary">
            Status saat ini: Ditolak — lihat catatan resmi pada riwayat di bawah.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 Columns: Detail, Photo & Timeline */}
        <div className="space-y-6 lg:col-span-2">
          {/* Detail & Photo */}
          <section
            data-tutorial-target="gov-report-detail"
            className="overflow-hidden rounded-2xl border border-border bg-card"
          >
            <div className="relative aspect-[16/9] w-full bg-secondary">
              <Image
                src={report.photoUrl}
                alt={`Bukti foto laporan: ${report.title}`}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 66vw"
              />
            </div>

            <div className="space-y-4 p-5 sm:p-6">
              <div>
                <h2 className="text-base font-bold text-foreground">Uraian Laporan Warga</h2>
                <p className="mt-2 text-sm font-medium leading-relaxed text-zinc-700">
                  {report.description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <User
                    className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500"
                    strokeWidth={1.75}
                  />
                  <div>
                    <p className="text-xs font-medium text-zinc-600">Pelapor</p>
                    <p className="font-bold text-foreground">{report.reporterName}</p>
                    <p className="text-xs font-medium text-zinc-600">{report.reporterEmail}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500"
                    strokeWidth={1.75}
                  />
                  <div>
                    <p className="text-xs font-medium text-zinc-600">Lokasi Temuan</p>
                    <p className="font-bold text-foreground">{report.location}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Calendar
                    className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500"
                    strokeWidth={1.75}
                  />
                  <div>
                    <p className="text-xs font-medium text-zinc-600">Tanggal Masuk</p>
                    <p className="font-bold text-foreground">
                      {formatDateId(report.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <FolderKanban
                    className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500"
                    strokeWidth={1.75}
                  />
                  <div>
                    <p className="text-xs font-medium text-zinc-600">Proyek Terkait</p>
                    <Link
                      href={`/government/projects/${report.projectId}`}
                      className="font-bold text-foreground transition-colors duration-150 hover:text-primary"
                    >
                      {report.projectName}
                    </Link>
                    <p className="font-mono text-xs font-medium text-zinc-600 tabular-nums">
                      {report.projectCode}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Timeline Riwayat Perubahan Status */}
          <section
            data-tutorial-target="gov-report-history"
            className="rounded-2xl border border-border bg-card p-5 sm:p-6"
          >
            <h2 className="text-base font-bold text-foreground">
              Riwayat Perubahan Status &amp; Tanggapan
            </h2>
            <p className="mt-0.5 text-xs font-medium text-zinc-600">
              Catatan transparan setiap tahap verifikasi hingga penyelesaian laporan.
            </p>

            <ol className="mt-4 space-y-3">
              {[...report.histories].reverse().map((history) => (
                <li
                  key={history.id}
                  className="rounded-xl border border-border bg-background p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <ReportStatusBadge status={history.newStatus} />
                    <span className="text-xs font-medium text-zinc-600">
                      {formatDateId(history.createdAt)} · {history.updatedByName}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm font-medium leading-relaxed text-foreground">
                    {history.notes}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {report.followUpPhotos && report.followUpPhotos.length > 0 && (
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4 text-primary" strokeWidth={1.75} />
                  <h2 className="text-base font-bold text-foreground">
                    Dokumentasi Foto Tindak Lanjut Instansi
                  </h2>
                </div>
                <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-medium text-zinc-700 tabular-nums">
                  {report.followUpPhotos.length} foto
                </span>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {report.followUpPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="overflow-hidden rounded-xl border border-border bg-background"
                  >
                    <div className="relative aspect-[16/10] w-full bg-secondary">
                      <Image
                        src={photo.url}
                        alt={photo.caption}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    </div>
                    <div className="p-3 text-xs">
                      <p className="font-bold text-foreground">{photo.caption}</p>
                      <p className="mt-0.5 font-medium text-zinc-500">
                        {formatDateId(photo.uploadedAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Column: Follow-up Form */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <ReportFollowUpForm key={report.id} report={report} />
        </div>
      </div>
    </div>
  );
}
