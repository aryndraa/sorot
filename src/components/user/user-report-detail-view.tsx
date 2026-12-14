import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  FolderOpen,
  Inbox,
  MessageSquare,
  Tag,
  Wrench,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReportStatus } from "@/lib/constants/report-status";
import { formatDateId } from "@/lib/helpers/format-date";
import { ReportStatusBadge } from "@/components/shared/status-badge";
import { ReportLocationPreview } from "@/components/user/report-location-preview";
import { buttonVariants } from "@/components/ui/button";
import type { UserReportDetail } from "@/types/report.types";

const PROGRESS_STAGES: {
  status: Exclude<ReportStatus, "rejected">;
  label: string;
  description: string;
  icon: typeof Inbox;
}[] = [
  {
    status: "received",
    label: "Diterima",
    description: "Laporan tercatat di sistem",
    icon: Inbox,
  },
  {
    status: "verified",
    label: "Diverifikasi",
    description: "Validasi oleh instansi",
    icon: BadgeCheck,
  },
  {
    status: "in_progress",
    label: "Ditindaklanjuti",
    description: "Penanganan di lapangan",
    icon: Wrench,
  },
  {
    status: "resolved",
    label: "Selesai",
    description: "Kendala telah ditangani",
    icon: CheckCircle2,
  },
];

const STAGE_INDEX_MAP: Record<Exclude<ReportStatus, "rejected">, number> = {
  received: 0,
  verified: 1,
  in_progress: 2,
  resolved: 3,
};

function formatDateTimeId(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return isoString;
  return `${format(parsed, "d MMM yyyy, HH:mm", { locale: idLocale })} WITA`;
}

interface UserReportDetailViewProps {
  report: UserReportDetail;
  justSubmitted?: boolean;
}

export function UserReportDetailView({
  report,
  justSubmitted = false,
}: UserReportDetailViewProps) {
  const isRejected = report.status === "rejected";
  const currentStageIndex =
    report.status === "rejected" ? -1 : STAGE_INDEX_MAP[report.status];

  return (
    <div className="space-y-6">
      {justSubmitted && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3.5 text-xs text-emerald-900"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <p className="leading-relaxed font-medium">
            Laporan Anda berhasil dikirim dan tersimpan di sistem. Pantau perkembangan penanganannya
            pada halaman ini.
          </p>
        </div>
      )}
      {/* A. Breadcrumb & Back Navigation */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
        >
          <Link href="/user/dashboard" className="font-medium transition-colors hover:text-foreground">
            Dashboard
          </Link>
          <span>/</span>
          <Link href="/user/reports" className="font-medium transition-colors hover:text-foreground">
            Laporan Saya
          </Link>
          <span>/</span>
          <span className="font-mono font-semibold text-foreground tabular-nums">
            {report.code}
          </span>
        </nav>

        <Link
          href="/user/reports"
          className={buttonVariants({ variant: "outline", size: "sm", className: "w-fit" })}
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Kembali ke Laporan Saya</span>
        </Link>
      </div>

      {/* Header Card */}
      <header className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-border bg-muted px-3 py-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
              {report.code}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-foreground">
              <Tag className="h-3 w-3 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
              {report.category}
            </span>
          </div>

          <ReportStatusBadge status={report.status} />
        </div>

        <h1 className="font-heading text-xl font-bold leading-snug tracking-tight text-foreground sm:text-2xl">
          {report.title}
        </h1>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/70 pt-3.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Dikirim {formatDateId(report.createdAt)}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{report.agencyName}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Diperbarui {formatDateId(report.updatedAt)}</span>
          </span>
        </div>
      </header>

      {/* C. Status Laporan (Progress Tracker) */}
      <section
        aria-label="Perkembangan status laporan"
        className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-base font-bold text-foreground sm:text-lg">
              Status Penanganan Laporan
            </h2>
            <p className="text-xs text-muted-foreground">
              Tahapan pemrosesan laporan Anda dari pengiriman hingga penyelesaian oleh instansi.
            </p>
          </div>
          <ReportStatusBadge status={report.status} />
        </div>

        {isRejected ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-foreground">1. Diterima</p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                    {report.stageDates.received
                      ? formatDateId(report.stageDates.received)
                      : formatDateId(report.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/70 p-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
                  <XCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-red-800">2. Ditolak</p>
                  <p className="mt-0.5 font-mono text-[11px] text-red-700 tabular-nums">
                    {report.stageDates.rejected
                      ? formatDateId(report.stageDates.rejected)
                      : formatDateId(report.updatedAt)}
                  </p>
                </div>
              </div>
            </div>

            {report.agencyResponse?.rejectionReason && (
              <div className="rounded-xl border border-red-200 bg-red-50/50 p-4 text-xs">
                <p className="font-bold text-red-800">Alasan Penolakan</p>
                <p className="mt-1 leading-relaxed text-red-900">
                  {report.agencyResponse.rejectionReason}
                </p>
              </div>
            )}
          </div>
        ) : (
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PROGRESS_STAGES.map((stage, index) => {
              const Icon = stage.icon;
              const isCompleted = index < currentStageIndex || (report.status === "resolved" && index === 3);
              const isActive = index === currentStageIndex && report.status !== "resolved";
              const stageDate = report.stageDates[stage.status];

              return (
                <li
                  key={stage.status}
                  className={cn(
                    "relative flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors",
                    isActive
                      ? "border-foreground bg-muted/60 ring-1 ring-foreground/20"
                      : isCompleted
                        ? "border-emerald-200 bg-emerald-50/40"
                        : "border-dashed border-border bg-muted/20 opacity-75"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                        isActive
                          ? "bg-foreground text-background"
                          : isCompleted
                            ? "bg-emerald-600 text-white"
                            : "bg-muted text-muted-foreground"
                      )}
                      aria-hidden="true"
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
                      ) : (
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      )}
                    </span>

                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        isActive
                          ? "bg-foreground text-background"
                          : isCompleted
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-muted text-muted-foreground"
                      )}
                    >
                      {isActive ? "Tahap Aktif" : isCompleted ? "Selesai" : "Menunggu"}
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-foreground">
                      {index + 1}. {stage.label}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{stage.description}</p>
                    <p className="pt-1 font-mono text-[11px] font-medium text-foreground tabular-nums">
                      {stageDate ? formatDateId(stageDate) : "Belum tercatat"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Main Content Split: Informasi Laporan + Tanggapan & Timeline */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column: B. Informasi Laporan & F. Dokumentasi */}
        <div className="space-y-6 lg:col-span-7">
          {/* B. Informasi Lengkap Laporan */}
          <section
            aria-label="Informasi laporan"
            className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6"
          >
            <h2 className="font-heading text-base font-bold text-foreground sm:text-lg">
              Informasi Laporan
            </h2>

            <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="text-muted-foreground">Proyek Terkait</dt>
                <dd className="mt-1 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/60 p-3">
                  <div>
                    <p className="font-bold text-foreground">{report.projectName}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                      {report.projectCode} · {report.agencyName}
                    </p>
                  </div>
                  <Link
                    href={`/projects/${report.projectCode}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-foreground hover:text-primary"
                  >
                    <span>Lihat Proyek</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </dd>
              </div>

              <div>
                <dt className="text-muted-foreground">Jenis Permasalahan</dt>
                <dd className="mt-0.5 font-semibold text-foreground">{report.category}</dd>
              </div>

              <div>
                <dt className="text-muted-foreground">Tanggal Kejadian</dt>
                <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                  {formatDateId(report.incidentDate)}
                </dd>
              </div>

              <div className="sm:col-span-2">
                <dt className="mb-1 text-muted-foreground">Lokasi Masalah</dt>
                <dd>
                  <ReportLocationPreview
                    location={report.location}
                    projectName={report.projectName}
                    projectCode={report.projectCode}
                    projectCoordinates={report.projectCoordinates}
                    problemCoordinates={report.problemCoordinates}
                  />
                </dd>
              </div>
            </dl>

            <div className="space-y-1.5 border-t border-border/70 pt-4">
              <h3 className="text-xs font-bold text-foreground">Uraian Masalah</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{report.description}</p>
            </div>
          </section>

          {/* Dokumentasi Foto Awal dari Warga */}
          <section
            aria-label="Dokumentasi awal warga"
            className="space-y-3 rounded-2xl border border-border bg-card p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-base font-bold text-foreground">
                  Dokumentasi Foto Pelapor
                </h2>
                <p className="text-xs text-muted-foreground">
                  Foto kondisi awal yang Anda lampirkan saat mengirim laporan.
                </p>
              </div>
              <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] font-semibold text-foreground tabular-nums">
                {report.citizenPhotos.length} foto
              </span>
            </div>

            {report.citizenPhotos.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-8 text-center">
                <Camera className="h-5 w-5 text-muted-foreground" strokeWidth={1.6} aria-hidden="true" />
                <p className="text-xs font-medium text-muted-foreground">
                  Tidak ada foto kondisi awal yang dilampirkan pada laporan ini.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {report.citizenPhotos.map((photo) => (
                  <figure
                    key={photo.id}
                    className="overflow-hidden rounded-xl border border-border bg-muted/30"
                  >
                    <div className="relative aspect-[16/10] w-full bg-muted">
                      <Image
                        src={photo.url}
                        alt={photo.caption}
                        fill
                        sizes="(max-width: 768px) 100vw, 320px"
                        className="object-cover"
                      />
                    </div>
                    <figcaption className="space-y-1 p-3 text-xs">
                      <p className="font-medium text-foreground">{photo.caption}</p>
                      <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        Diunggah {formatDateId(photo.uploadedAt)}
                      </p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </section>

          {/* F. Dokumentasi Tindak Lanjut Instansi (Terpisah dari foto warga) */}
          <section
            aria-label="Dokumentasi tindak lanjut instansi"
            className="space-y-3 rounded-2xl border border-border bg-card p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-base font-bold text-foreground">
                  Dokumentasi Tindak Lanjut Instansi
                </h2>
                <p className="text-xs text-muted-foreground">
                  Foto kondisi lapangan setelah verifikasi atau penanganan oleh instansi terkait.
                </p>
              </div>
              <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-[11px] font-semibold text-foreground tabular-nums">
                {report.followUpPhotos.length} foto
              </span>
            </div>

            {report.followUpPhotos.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-8 text-center">
                <FolderOpen
                  className="h-5 w-5 text-muted-foreground"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <p className="text-xs font-semibold text-foreground">
                  Belum ada dokumentasi tindak lanjut
                </p>
                <p className="max-w-sm text-[11px] leading-relaxed text-muted-foreground">
                  Instansi pelaksana belum mengunggah foto bukti penanganan untuk laporan ini.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {report.followUpPhotos.map((photo) => (
                  <figure
                    key={photo.id}
                    className="overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50/30"
                  >
                    <div className="relative aspect-[16/10] w-full bg-muted">
                      <Image
                        src={photo.url}
                        alt={photo.caption}
                        fill
                        sizes="(max-width: 768px) 100vw, 320px"
                        className="object-cover"
                      />
                    </div>
                    <figcaption className="space-y-1 p-3 text-xs">
                      <p className="font-medium text-foreground">{photo.caption}</p>
                      <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        Diunggah instansi {formatDateId(photo.uploadedAt)}
                      </p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: E. Tanggapan Instansi (berisi riwayat perkembangan & catatan resmi instansi) */}
        <div className="lg:col-span-5">
          <section
            aria-label="Tanggapan instansi"
            className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <MessageSquare
                  className="h-4 w-4 text-primary"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <h2 className="font-heading text-base font-bold text-foreground">
                  Tanggapan Instansi
                </h2>
              </div>
              <p className="text-xs text-muted-foreground">
                Catatan perkembangan penanganan dan tanggapan resmi dari {report.agencyName}.
              </p>
            </div>

            {report.agencyResponse?.rejectionReason && (
              <div className="rounded-xl border border-red-200 bg-red-50/70 p-3.5 text-xs">
                <p className="font-bold text-red-800">Alasan Penolakan</p>
                <p className="mt-0.5 leading-relaxed text-red-900">
                  {report.agencyResponse.rejectionReason}
                </p>
              </div>
            )}

            {report.timeline.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
                Belum ada tanggapan dari instansi. Laporan Anda masih menunggu proses penanganan.
              </div>
            ) : (
              <ol className="relative space-y-4 border-l border-border pl-5">
                {report.timeline.map((entry, idx) => {
                  const isLatest = idx === report.timeline.length - 1;
                  return (
                    <li key={entry.id} className="relative space-y-1.5">
                      <span
                        className={cn(
                          "absolute top-1.5 -left-[25px] h-2.5 w-2.5 rounded-full border-2 border-card",
                          isLatest ? "bg-primary" : "bg-foreground"
                        )}
                        aria-hidden="true"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <ReportStatusBadge status={entry.status} />
                        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                          {formatDateTimeId(entry.timestamp)}
                        </span>
                      </div>

                      <p className="text-xs font-bold text-foreground">{entry.activityTitle}</p>
                      <p className="text-xs leading-relaxed text-muted-foreground">{entry.notes}</p>
                      {entry.actorName && (
                        <p className="text-[11px] font-medium text-foreground/80">
                          Oleh: {entry.actorName}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
