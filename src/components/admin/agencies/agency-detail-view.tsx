"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  BadgeCheck,
  Ban,
  ExternalLink,
  FileText,
  FolderKanban,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AgencyStatusBadge, ProjectStatusBadge } from "@/components/shared/status-badge";
import { formatCurrencyCompact, formatPercentage } from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import { notifyAdmin } from "@/lib/toast/panel-toast";
import { updateAgencyStatusAction } from "@/app/admin/agencies/actions";
import type { AdminAgencyDetail } from "@/services/admin/admin-agencies.service";

type DialogAction = "verified" | "rejected" | "suspended";

const STAFF_PAGE_SIZE = 5;
const AGENCY_PROJECTS_PAGE_SIZE = 5;

export function AgencyDetailView({ agency }: { agency: AdminAgencyDetail }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [dialogAction, setDialogAction] = useState<DialogAction | null>(null);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [staffPage, setStaffPage] = useState(1);
  const [projectsPage, setProjectsPage] = useState(1);

  const staffTotalPages = Math.max(1, Math.ceil(agency.staff.length / STAFF_PAGE_SIZE));
  const safeStaffPage = Math.min(staffPage, staffTotalPages);
  const paginatedStaff = agency.staff.slice(
    (safeStaffPage - 1) * STAFF_PAGE_SIZE,
    safeStaffPage * STAFF_PAGE_SIZE
  );

  const projectsTotalPages = Math.max(
    1,
    Math.ceil(agency.projects.length / AGENCY_PROJECTS_PAGE_SIZE)
  );
  const safeProjectsPage = Math.min(projectsPage, projectsTotalPages);
  const paginatedProjects = agency.projects.slice(
    (safeProjectsPage - 1) * AGENCY_PROJECTS_PAGE_SIZE,
    safeProjectsPage * AGENCY_PROJECTS_PAGE_SIZE
  );

  const openDialog = (action: DialogAction) => {
    setDialogAction(action);
    setNote("");
    setNoteError(null);
  };

  const closeDialog = () => {
    if (isPending) return;
    setDialogAction(null);
    setNote("");
    setNoteError(null);
  };

  const handleConfirm = () => {
    if (!dialogAction) return;
    if ((dialogAction === "rejected" || dialogAction === "suspended") && note.trim().length < 5) {
      setNoteError("Catatan alasan wajib diisi minimal 5 karakter.");
      return;
    }

    setNoteError(null);
    startTransition(async () => {
      const res = await updateAgencyStatusAction({
        agencyId: agency.id,
        nextStatus: dialogAction,
        note: note.trim(),
      });

      if (!res.success) {
        setNoteError(res.message);
        notifyAdmin({
          type: "error",
          title: "Aksi gagal",
          description: res.message,
        });
        return;
      }

      notifyAdmin({
        type: "success",
        title: "Status instansi diperbarui",
        description: res.message,
      });
      setDialogAction(null);
      router.refresh();
    });
  };

  const dialogTitle =
    dialogAction === "verified"
      ? agency.status === "pending"
        ? "Verifikasi Instansi"
        : "Aktifkan Kembali Instansi"
      : dialogAction === "rejected"
        ? "Tolak Pengajuan Instansi"
        : "Tangguhkan Instansi";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/agencies"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "mb-5 bg-card",
            })}
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Kembali ke Daftar Instansi</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{agency.name}</h1>
            <AgencyStatusBadge status={agency.status} />
          </div>
          {agency.shortName && (
            <p className="mt-1 text-sm font-medium text-zinc-600">{agency.shortName}</p>
          )}
        </div>

        {/* Status Transition Actions */}
        <div
          data-tutorial-target="admin-agency-actions"
          className="flex flex-wrap items-center gap-2"
        >
          {agency.status === "pending" && (
            <>
              <Button type="button" variant="dark" size="sm" onClick={() => openDialog("verified")}>
                <BadgeCheck className="h-4 w-4" strokeWidth={1.75} />
                Verifikasi Instansi
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => openDialog("rejected")}
                className="border-red-200 text-primary hover:bg-red-50"
              >
                <XCircle className="h-4 w-4" strokeWidth={1.75} />
                Tolak
              </Button>
            </>
          )}

          {agency.status === "verified" && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => openDialog("suspended")}
              className="border-red-200 text-primary hover:bg-red-50"
            >
              <Ban className="h-4 w-4" strokeWidth={1.75} />
              Tangguhkan Instansi
            </Button>
          )}

          {(agency.status === "suspended" || agency.status === "rejected") && (
            <Button type="button" size="sm" onClick={() => openDialog("verified")}>
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
              Aktifkan Kembali
            </Button>
          )}
        </div>
      </div>

      {/* Profile & Verification Document */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card data-tutorial-target="admin-agency-info" className="border-border bg-card lg:col-span-7">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-foreground">
              Informasi & Kontak Instansi
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-zinc-500">Tingkat & Wilayah Kerja</p>
              <p className="mt-1 font-bold capitalize text-foreground">
                {agency.agencyLevel} {agency.regionName ? `· ${agency.regionName}` : ""}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500">Jam Layanan</p>
              <p className="mt-1 font-medium text-foreground">{agency.serviceHours || "—"}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500">Pejabat Penanggung Jawab (PPK)</p>
              <p className="mt-1 font-bold text-foreground">{agency.officerName || "—"}</p>
              <p className="text-xs font-medium text-zinc-600">{agency.officerTitle || "—"}</p>
              {agency.officerNip && (
                <p className="mt-0.5 font-mono text-[11px] tabular-nums text-zinc-500">
                  NIP: {agency.officerNip}
                </p>
              )}
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500">Email Resmi & Website</p>
              <p className="mt-1 flex items-center gap-1.5 font-medium text-foreground">
                <Mail className="h-3.5 w-3.5 text-zinc-500" strokeWidth={1.75} />
                {agency.email}
              </p>
              {agency.website && (
                <a
                  href={agency.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  {agency.website}
                  <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                </a>
              )}
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500">Telepon</p>
              <p className="mt-1 flex items-center gap-1.5 font-medium text-foreground tabular-nums">
                <Phone className="h-3.5 w-3.5 text-zinc-500" strokeWidth={1.75} />
                {agency.phone || "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500">Tanggal Verifikasi</p>
              <p className="mt-1 font-medium text-foreground tabular-nums">
                {agency.verifiedAt ? formatDateId(agency.verifiedAt) : "Belum diverifikasi"}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-medium text-zinc-500">Alamat Kantor</p>
              <p className="mt-1 flex items-start gap-1.5 font-medium text-foreground">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" strokeWidth={1.75} />
                <span>{agency.address || "—"}</span>
              </p>
            </div>
            {agency.description && (
              <div className="sm:col-span-2">
                <p className="text-xs font-medium text-zinc-500">Deskripsi Tugas Pokok</p>
                <p className="mt-1 text-xs font-medium leading-relaxed text-zinc-700">
                  {agency.description}
                </p>
              </div>
            )}
            {agency.status === "rejected" && agency.rejectionReason && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800 sm:col-span-2">
                <p className="font-bold">Alasan Penolakan:</p>
                <p className="mt-0.5">{agency.rejectionReason}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border bg-card lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-foreground">
              Dokumen SK Verifikasi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-border bg-secondary/50 p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground">
                  <FileText className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-foreground">
                    {agency.verificationDocument ? "Berkas SK Instansi" : "Belum ada berkas SK"}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-medium text-zinc-600">
                    {agency.verificationDocument ?? "Dokumen belum diunggah ke penyimpanan"}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                {agency.signedDocumentUrl ? (
                  <a
                    href={agency.signedDocumentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-xs font-medium text-foreground transition-colors hover:bg-secondary"
                  >
                    <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Buka Dokumen SK (Berlaku 60 Detik)
                  </a>
                ) : (
                  <p className="rounded-xl border border-dashed border-border bg-card px-3 py-2 text-center text-xs font-medium text-zinc-600">
                    Dokumen belum diunggah ke penyimpanan
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Staff & Projects */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="border-border bg-card lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
              <Users className="h-4 w-4 text-zinc-600" strokeWidth={1.75} />
              Daftar Petugas ({agency.staff.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {agency.staff.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-xs font-medium text-zinc-600">
                Belum ada akun petugas terhubung ke instansi ini.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="divide-y divide-border">
                  {paginatedStaff.map((person) => (
                    <div key={person.id} className="flex items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-foreground">{person.fullName}</p>
                        <p className="truncate text-xs font-medium text-zinc-600">{person.email}</p>
                      </div>
                      <span className="shrink-0 rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
                        {person.status === "active" ? "Aktif" : "Ditangguhkan"}
                      </span>
                    </div>
                  ))}
                </div>
                <AdminPagination
                  currentPage={safeStaffPage}
                  totalPages={staffTotalPages}
                  totalItems={agency.staff.length}
                  pageSize={STAFF_PAGE_SIZE}
                  itemLabel="petugas"
                  onPageChange={setStaffPage}
                />
              </div>
            )}
          </CardContent>
        </Card>

        <Card data-tutorial-target="admin-agency-projects" className="border-border bg-card lg:col-span-7">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
              <FolderKanban className="h-4 w-4 text-zinc-600" strokeWidth={1.75} />
              Proyek Instansi — Read-Only ({agency.projects.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {agency.projects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-xs font-medium text-zinc-600">
                Instansi ini belum memiliki proyek terdaftar.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="divide-y divide-border">
                  {paginatedProjects.map((project) => (
                    <div key={project.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-foreground">{project.name}</p>
                        <p className="mt-0.5 text-xs font-medium tabular-nums text-zinc-600">
                          {project.code} · Pagu {formatCurrencyCompact(project.budgetCeiling)} · Progres{" "}
                          {formatPercentage(project.progress)}
                        </p>
                      </div>
                      <ProjectStatusBadge status={project.status} />
                    </div>
                  ))}
                </div>
                <AdminPagination
                  currentPage={safeProjectsPage}
                  totalPages={projectsTotalPages}
                  totalItems={agency.projects.length}
                  pageSize={AGENCY_PROJECTS_PAGE_SIZE}
                  itemLabel="proyek"
                  onPageChange={setProjectsPage}
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Related Activity Logs */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
            <Activity className="h-4 w-4 text-zinc-600" strokeWidth={1.75} />
            Riwayat Log Instansi
          </CardTitle>
        </CardHeader>
        <CardContent>
          {agency.activityLogs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-xs font-medium text-zinc-600">
              Belum ada riwayat perubahan status untuk instansi ini.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {agency.activityLogs.map((log) => (
                <div key={log.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-sm font-bold text-foreground">{log.actionLabel}</p>
                    <p className="mt-0.5 text-xs font-medium text-zinc-600">
                      Oleh {log.actorName}
                      {typeof log.metadata?.note === "string" && log.metadata.note
                        ? ` · Catatan: ${log.metadata.note}`
                        : ""}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium tabular-nums text-zinc-500">
                    {formatDateId(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      {dialogAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="agency-action-dialog-title"
        >
          <Card className="w-full max-w-md border-border bg-card shadow-xl">
            <CardContent className="p-6 md:p-6">
              <div className="flex items-start justify-between gap-2">
                <h2 id="agency-action-dialog-title" className="text-lg font-bold text-foreground">
                  {dialogTitle}
                </h2>
                <button
                  type="button"
                  onClick={closeDialog}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 hover:bg-secondary hover:text-foreground"
                  aria-label="Tutup dialog"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>

              <p className="mt-2 text-sm font-medium text-zinc-600">
                Instansi: <span className="font-bold text-foreground">{agency.name}</span>
              </p>

              <div className="mt-4">
                <label htmlFor="agency-action-note" className="block text-xs font-bold text-foreground">
                  Catatan {dialogAction === "rejected" || dialogAction === "suspended" ? "(Wajib)" : "(Opsional)"}
                </label>
                <textarea
                  id="agency-action-note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Tuliskan alasan atau catatan verifikasi..."
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground placeholder:text-zinc-400 focus:border-foreground focus:outline-none"
                />
                {noteError && (
                  <p className="mt-1.5 text-xs font-medium text-primary">{noteError}</p>
                )}
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" disabled={isPending} onClick={closeDialog}>
                  Batal
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={isPending}
                  onClick={handleConfirm}
                  variant={dialogAction === "verified" ? "default" : "destructive"}
                >
                  {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />}
                  Konfirmasi
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
