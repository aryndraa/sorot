"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  EyeOff,
  Flag,
  Loader2,
  MapPin,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ReportModerationBadge,
  ReportPriorityBadge,
  ReportStatusBadge,
} from "@/components/shared/status-badge";
import { formatDateId } from "@/lib/helpers/format-date";
import { notifyAdmin } from "@/lib/toast/panel-toast";
import { moderateReportAction } from "@/app/admin/reports/actions";
import type { ReportModerationStatus } from "@/lib/constants/report-status";
import type { AdminReportDetail } from "@/services/admin/admin-reports.service";

export function ReportModerationDetailView({ report }: { report: AdminReportDetail }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [targetModeration, setTargetModeration] = useState<ReportModerationStatus | null>(null);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);

  const openModal = (next: ReportModerationStatus) => {
    setTargetModeration(next);
    setNote("");
    setNoteError(null);
  };

  const handleConfirm = () => {
    if (!targetModeration) return;
    if ((targetModeration === "flagged" || targetModeration === "hidden") && note.trim().length < 5) {
      setNoteError("Catatan alasan wajib diisi minimal 5 karakter.");
      return;
    }

    setNoteError(null);
    startTransition(async () => {
      const res = await moderateReportAction({
        reportId: report.id,
        nextModeration: targetModeration,
        note: note.trim(),
      });

      if (!res.success) {
        setNoteError(res.message);
        notifyAdmin({ type: "error", title: "Moderasi gagal", description: res.message });
        return;
      }

      notifyAdmin({ type: "success", title: "Moderasi diperbarui", description: res.message });
      setTargetModeration(null);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/reports"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            Kembali ke Moderasi Laporan
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">{report.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <ReportModerationBadge status={report.moderationStatus} />
            <ReportStatusBadge status={report.status} />
            <ReportPriorityBadge priority={report.priority} />
          </div>
        </div>

        {/* Moderation Actions ONLY */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            disabled={report.moderationStatus === "approved"}
            onClick={() => openModal("approved")}
          >
            <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
            Setujui
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={report.moderationStatus === "flagged"}
            onClick={() => openModal("flagged")}
          >
            <Flag className="h-4 w-4" strokeWidth={1.75} />
            Tandai
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={report.moderationStatus === "hidden"}
            onClick={() => openModal("hidden")}
            className="border-red-200 text-primary hover:bg-red-50"
          >
            <EyeOff className="h-4 w-4" strokeWidth={1.75} />
            Sembunyikan
          </Button>
          {report.moderationStatus !== "pending" && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => openModal("pending")}
            >
              <Clock className="h-4 w-4" strokeWidth={1.75} />
              Kembalikan ke Menunggu
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Report Details & Photos */}
        <div className="space-y-6 lg:col-span-7">
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold text-foreground">Isi Laporan Warga</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <p className="font-medium leading-relaxed text-foreground whitespace-pre-line">
                {report.description}
              </p>

              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-secondary/50 p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="font-medium text-zinc-500">Proyek Terkait</span>
                  <p className="mt-0.5 font-bold text-foreground">{report.projectName}</p>
                  <p className="text-zinc-600">{report.agencyName}</p>
                </div>
                <div>
                  <span className="font-medium text-zinc-500">Pelapor</span>
                  <p className="mt-0.5 font-bold text-foreground">{report.reporterName}</p>
                  <p className="text-zinc-600">{report.reporterEmail}</p>
                </div>
                <div>
                  <span className="font-medium text-zinc-500">Kategori Masalah</span>
                  <p className="mt-0.5 font-bold text-foreground">{report.category}</p>
                </div>
                <div>
                  <span className="font-medium text-zinc-500">Lokasi</span>
                  <p className="mt-0.5 flex items-center gap-1 font-medium text-foreground">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-zinc-500" strokeWidth={1.75} />
                    <span>{report.locationText || "Sesuai lokasi proyek"}</span>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold text-foreground">
                Bukti Foto ({report.media.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {report.media.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-xs font-medium text-zinc-600">
                  Pelapor tidak melampirkan foto bukti.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {report.media.map((item) => (
                    <div key={item.id} className="overflow-hidden rounded-2xl border border-border bg-secondary/40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.fileUrl}
                        alt={item.caption || report.title}
                        className="h-48 w-full object-cover"
                      />
                      {item.caption && (
                        <p className="px-3 py-2 text-xs font-medium text-zinc-700">{item.caption}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Handling History (Read-Only from Government) */}
        <Card className="border-border bg-card lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-foreground">
              Riwayat Penanganan Instansi (Read-Only)
            </CardTitle>
            <p className="text-xs font-medium text-zinc-600">
              Status penanganan dan prioritas dikelola oleh instansi pelaksana.
            </p>
          </CardHeader>
          <CardContent>
            {report.statusHistories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-xs font-medium text-zinc-600">
                Belum ada riwayat perubahan status penanganan.
              </div>
            ) : (
              <div className="space-y-4">
                {report.statusHistories.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-border bg-secondary/40 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <ReportStatusBadge status={item.newStatus} />
                      <span className="text-[11px] font-medium tabular-nums text-zinc-500">
                        {formatDateId(item.createdAt)}
                      </span>
                    </div>
                    {item.note && (
                      <p className="mt-2 text-xs font-medium leading-relaxed text-foreground">
                        {item.note}
                      </p>
                    )}
                    <p className="mt-1.5 text-[11px] font-medium text-zinc-500">
                      Oleh {item.updatedByName}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Moderation Confirmation Dialog */}
      {targetModeration && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="moderate-report-dialog-title"
        >
          <Card className="w-full max-w-md border-border bg-card shadow-xl">
            <CardContent className="p-6 md:p-6">
              <div className="flex items-start justify-between gap-2">
                <h2 id="moderate-report-dialog-title" className="text-lg font-bold text-foreground">
                  Konfirmasi Moderasi Laporan
                </h2>
                <button
                  type="button"
                  onClick={() => !isPending && setTargetModeration(null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 hover:bg-secondary"
                  aria-label="Tutup dialog"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>

              <div className="mt-4">
                <label htmlFor="moderation-note" className="block text-xs font-bold text-foreground">
                  Catatan Moderasi{" "}
                  {targetModeration === "flagged" || targetModeration === "hidden"
                    ? "(Wajib)"
                    : "(Opsional)"}
                </label>
                <textarea
                  id="moderation-note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Tuliskan alasan keputusan moderasi..."
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground placeholder:text-zinc-400 focus:border-foreground focus:outline-none"
                />
                {noteError && (
                  <p className="mt-1.5 text-xs font-medium text-primary">{noteError}</p>
                )}
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  onClick={() => setTargetModeration(null)}
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={isPending}
                  onClick={handleConfirm}
                  variant={targetModeration === "hidden" ? "destructive" : "default"}
                >
                  {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />}
                  Simpan Moderasi
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
