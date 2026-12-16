"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Loader2,
  MessageSquareText,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AdminSelect } from "@/components/admin/admin-select";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  ReportModerationBadge,
  ReportPriorityBadge,
  ReportStatusBadge,
} from "@/components/shared/status-badge";
import { formatDateId } from "@/lib/helpers/format-date";
import { notifyAdmin } from "@/lib/toast/panel-toast";
import { deleteFeedbackAction } from "@/app/admin/reports/actions";
import { cn } from "@/lib/utils";
import type {
  AdminFeedbackItem,
  AdminReportSummary,
} from "@/services/admin/admin-reports.service";

export function ReportsModerationView({
  reports,
  feedbacks,
  initialModeration = "all",
}: {
  reports: AdminReportSummary[];
  feedbacks: AdminFeedbackItem[];
  initialModeration?: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"reports" | "feedbacks">("reports");
  const [search, setSearch] = useState("");
  const [moderationFilter, setModerationFilter] = useState(initialModeration);
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [reportsPage, setReportsPage] = useState(1);
  const [feedbacksPage, setFeedbacksPage] = useState(1);

  const REPORTS_PAGE_SIZE = 8;
  const FEEDBACKS_PAGE_SIZE = 6;

  const [deletingFeedback, setDeletingFeedback] = useState<AdminFeedbackItem | null>(null);
  const [deleteReason, setDeleteReason] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      if (moderationFilter !== "all" && r.moderationStatus !== moderationFilter) return false;
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (priorityFilter !== "all" && r.priority !== priorityFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.projectName.toLowerCase().includes(q) ||
        r.agencyName.toLowerCase().includes(q) ||
        r.reporterName.toLowerCase().includes(q)
      );
    });
  }, [reports, moderationFilter, statusFilter, priorityFilter, search]);

  const filteredFeedbacks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return feedbacks;
    return feedbacks.filter(
      (f) =>
        f.comment.toLowerCase().includes(q) ||
        f.projectName.toLowerCase().includes(q) ||
        f.userName.toLowerCase().includes(q)
    );
  }, [feedbacks, search]);

  const totalReportPages = Math.max(1, Math.ceil(filteredReports.length / REPORTS_PAGE_SIZE));
  const safeReportsPage = Math.min(reportsPage, totalReportPages);
  const paginatedReports = filteredReports.slice(
    (safeReportsPage - 1) * REPORTS_PAGE_SIZE,
    safeReportsPage * REPORTS_PAGE_SIZE
  );

  const totalFeedbackPages = Math.max(1, Math.ceil(filteredFeedbacks.length / FEEDBACKS_PAGE_SIZE));
  const safeFeedbacksPage = Math.min(feedbacksPage, totalFeedbackPages);
  const paginatedFeedbacks = filteredFeedbacks.slice(
    (safeFeedbacksPage - 1) * FEEDBACKS_PAGE_SIZE,
    safeFeedbacksPage * FEEDBACKS_PAGE_SIZE
  );

  const handleConfirmDeleteFeedback = () => {
    if (!deletingFeedback) return;
    if (deleteReason.trim().length < 5) {
      setDeleteError("Alasan penghapusan wajib diisi minimal 5 karakter.");
      return;
    }

    setDeleteError(null);
    startTransition(async () => {
      const res = await deleteFeedbackAction({
        feedbackId: deletingFeedback.id,
        reason: deleteReason.trim(),
      });

      if (!res.success) {
        setDeleteError(res.message);
        notifyAdmin({ type: "error", title: "Gagal menghapus", description: res.message });
        return;
      }

      notifyAdmin({ type: "success", title: "Masukan dihapus", description: res.message });
      setDeletingFeedback(null);
      setDeleteReason("");
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Moderasi Laporan & Masukan Warga
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          Kelola status moderasi laporan (tanpa mengubah status penanganan instansi) serta moderasi masukan warga.
        </p>
      </div>

      {/* Main Tabs */}
      <div className="flex flex-col gap-3 border-b border-border pb-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("reports")}
            className={cn(
              "inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-bold transition-colors",
              activeTab === "reports"
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-zinc-700 hover:bg-secondary"
            )}
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            Laporan Warga ({reports.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("feedbacks")}
            className={cn(
              "inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-bold transition-colors",
              activeTab === "feedbacks"
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-zinc-700 hover:bg-secondary"
            )}
          >
            <MessageSquareText className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            Masukan Warga ({feedbacks.length})
          </button>
        </div>

        <div className="relative w-full min-w-0 lg:ml-auto lg:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500"
            strokeWidth={1.75}
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              activeTab === "reports"
                ? "Cari judul laporan, proyek, pelapor..."
                : "Cari isi masukan, proyek, warga..."
            }
            className="h-9 rounded-xl border-input bg-background pl-9 text-xs font-medium focus-visible:ring-1 focus-visible:ring-ring/40 focus-visible:ring-offset-0"
          />
        </div>
      </div>

      {activeTab === "reports" ? (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-3">
            <AdminSelect
              ariaLabel="Filter status moderasi"
              value={moderationFilter}
              onChange={setModerationFilter}
              className="h-9 w-full rounded-xl text-xs sm:w-auto"
              options={[
                { value: "all", label: "Semua Moderasi" },
                { value: "pending", label: "Menunggu Moderasi" },
                { value: "approved", label: "Disetujui" },
                { value: "flagged", label: "Ditandai" },
                { value: "hidden", label: "Disembunyikan" },
              ]}
            />

            <AdminSelect
              ariaLabel="Filter status penanganan"
              value={statusFilter}
              onChange={setStatusFilter}
              className="h-9 w-full rounded-xl text-xs sm:w-auto"
              options={[
                { value: "all", label: "Semua Status Instansi" },
                { value: "received", label: "Diterima" },
                { value: "verified", label: "Diverifikasi" },
                { value: "in_progress", label: "Ditindaklanjuti" },
                { value: "resolved", label: "Selesai" },
                { value: "rejected", label: "Ditolak" },
              ]}
            />

            <AdminSelect
              ariaLabel="Filter prioritas"
              value={priorityFilter}
              onChange={setPriorityFilter}
              className="h-9 w-full rounded-xl text-xs sm:w-auto"
              options={[
                { value: "all", label: "Semua Prioritas" },
                { value: "critical", label: "Kritis" },
                { value: "high", label: "Tinggi" },
                { value: "medium", label: "Sedang" },
                { value: "low", label: "Rendah" },
              ]}
            />
          </div>

          {filteredReports.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
              <ShieldCheck className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
              <p className="mt-3 text-sm font-bold text-foreground">Tidak ada laporan ditemukan</p>
              <p className="mt-1 text-xs font-medium text-zinc-600">
                Ubah filter moderasi, status, atau kata kunci pencarian.
              </p>
            </div>
          ) : (
            <>
              <Card className="hidden overflow-hidden border-border bg-card md:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] text-left text-sm">
                    <thead className="border-b border-border bg-secondary/60 text-left text-xs font-bold text-zinc-700">
                      <tr>
                        <th className="sticky left-0 z-20 min-w-[220px] max-w-[280px] border-r border-border bg-secondary px-4 py-3 text-left">
                          Laporan & Proyek
                        </th>
                        <th className="px-4 py-3 text-left">Pelapor</th>
                        <th className="px-4 py-3 text-left">Prioritas</th>
                        <th className="px-4 py-3 text-left">Moderasi Admin</th>
                        <th className="px-4 py-3 text-left">Status Instansi</th>
                        <th className="px-4 py-3 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {paginatedReports.map((report) => (
                        <tr key={report.id} className="group align-middle transition-colors hover:bg-secondary/40">
                          <td className="sticky left-0 z-10 min-w-[220px] max-w-[280px] border-r border-border bg-card px-4 py-3.5 shadow-[4px_0_10px_-6px_rgba(0,0,0,0.08)] transition-colors group-hover:bg-zinc-50">
                            <p className="font-bold text-foreground">{report.title}</p>
                            <p className="mt-0.5 text-xs font-medium text-zinc-600">
                              {report.projectName} · {report.agencyName}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-foreground">{report.reporterName}</p>
                            <p className="text-xs font-medium tabular-nums text-zinc-500">
                              {formatDateId(report.createdAt)}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <ReportPriorityBadge priority={report.priority} />
                          </td>
                          <td className="px-4 py-3.5">
                            <ReportModerationBadge status={report.moderationStatus} />
                          </td>
                          <td className="px-4 py-3.5">
                            <ReportStatusBadge status={report.status} />
                          </td>
                          <td className="px-4 py-3.5 text-center whitespace-nowrap">
                            <Link
                              href={`/admin/reports/${report.id}`}
                              className={buttonVariants({ variant: "dark", size: "sm" })}
                            >
                              <span>Tinjau</span>
                              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              <div className="space-y-3 md:hidden">
                {paginatedReports.map((report) => (
                  <Card key={report.id} className="border-border bg-card">
                    <CardContent className="p-4 md:p-4">
                      <p className="font-bold text-foreground">{report.title}</p>
                      <p className="mt-0.5 text-xs font-medium text-zinc-600">
                        {report.projectName} · {report.reporterName}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <ReportModerationBadge status={report.moderationStatus} />
                        <ReportStatusBadge status={report.status} />
                        <ReportPriorityBadge priority={report.priority} />
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                        <span className="text-xs font-medium tabular-nums text-zinc-500">
                          {formatDateId(report.createdAt)}
                        </span>
                        <Link
                          href={`/admin/reports/${report.id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-foreground hover:text-primary"
                        >
                          Detail & Moderasi
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <AdminPagination
                currentPage={safeReportsPage}
                totalPages={totalReportPages}
                totalItems={filteredReports.length}
                pageSize={REPORTS_PAGE_SIZE}
                itemLabel="laporan"
                onPageChange={setReportsPage}
              />
            </>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFeedbacks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
              <MessageSquareText className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
              <p className="mt-3 text-sm font-bold text-foreground">Tidak ada masukan warga</p>
              <p className="mt-1 text-xs font-medium text-zinc-600">
                Belum ada masukan yang cocok dengan pencarian Anda.
              </p>
            </div>
          ) : (
            <>
              {paginatedFeedbacks.map((fb) => (
              <Card key={fb.id} className="border-border bg-card">
                <CardContent className="p-4 sm:p-5 md:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-600">
                        <span className="font-bold text-foreground">{fb.userName}</span>
                        <span>·</span>
                        <span>{fb.projectName}</span>
                        <span>·</span>
                        <span className="tabular-nums">{formatDateId(fb.createdAt)}</span>
                      </div>
                      <p className="mt-2 text-sm font-medium leading-relaxed text-foreground">
                        {fb.comment}
                      </p>
                      {fb.response && (
                        <div className="mt-3 rounded-xl border border-border bg-secondary/60 px-3.5 py-2.5 text-xs font-medium text-zinc-700">
                          <span className="font-bold text-foreground">Balasan Instansi: </span>
                          {fb.response}
                        </div>
                      )}
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setDeletingFeedback(fb);
                        setDeleteReason("");
                        setDeleteError(null);
                      }}
                      className="border-red-200 text-primary hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Hapus
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
              <AdminPagination
                currentPage={safeFeedbacksPage}
                totalPages={totalFeedbackPages}
                totalItems={filteredFeedbacks.length}
                pageSize={FEEDBACKS_PAGE_SIZE}
                itemLabel="masukan"
                onPageChange={setFeedbacksPage}
              />
            </>
          )}
        </div>
      )}

      {/* Delete Feedback Confirmation Dialog */}
      {deletingFeedback && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-feedback-title"
        >
          <Card className="w-full max-w-md border-border bg-card shadow-xl">
            <CardContent className="p-6 md:p-6">
              <div className="flex items-start justify-between gap-2">
                <h2 id="delete-feedback-title" className="text-lg font-bold text-foreground">
                  Hapus Masukan Warga
                </h2>
                <button
                  type="button"
                  onClick={() => !isPending && setDeletingFeedback(null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 hover:bg-secondary"
                  aria-label="Tutup dialog"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
              <p className="mt-2 text-xs font-medium text-zinc-600">
                Masukan dari <span className="font-bold text-foreground">{deletingFeedback.userName}</span> akan dihapus permanen.
              </p>

              <div className="mt-4">
                <label htmlFor="delete-feedback-reason" className="block text-xs font-bold text-foreground">
                  Alasan Penghapusan (Wajib)
                </label>
                <textarea
                  id="delete-feedback-reason"
                  rows={3}
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  placeholder="Contoh: Mengandung ujaran tidak pantas atau spam..."
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground placeholder:text-zinc-400 focus:border-foreground focus:outline-none"
                />
                {deleteError && (
                  <p className="mt-1.5 text-xs font-medium text-primary">{deleteError}</p>
                )}
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  onClick={() => setDeletingFeedback(null)}
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={isPending}
                  onClick={handleConfirmDeleteFeedback}
                >
                  {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />}
                  Hapus Permanen
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
