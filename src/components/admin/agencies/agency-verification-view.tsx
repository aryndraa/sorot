"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  FileCheck2,
  Loader2,
  X,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AgencyStatusBadge } from "@/components/shared/status-badge";
import { formatDateId } from "@/lib/helpers/format-date";
import { notifyAdmin } from "@/lib/toast/panel-toast";
import { updateAgencyStatusAction } from "@/app/admin/agencies/actions";
import type { AdminAgencySummary } from "@/services/admin/admin-agencies.service";

export function AgencyVerificationView({
  pendingAgencies,
}: {
  pendingAgencies: AdminAgencySummary[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [modal, setModal] = useState<{
    agency: AdminAgencySummary;
    action: "verified" | "rejected";
  } | null>(null);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);

  const openModal = (agency: AdminAgencySummary, action: "verified" | "rejected") => {
    setModal({ agency, action });
    setNote("");
    setNoteError(null);
  };

  const handleConfirm = () => {
    if (!modal) return;
    if (modal.action === "rejected" && note.trim().length < 5) {
      setNoteError("Alasan penolakan wajib diisi minimal 5 karakter.");
      return;
    }

    setNoteError(null);
    startTransition(async () => {
      const res = await updateAgencyStatusAction({
        agencyId: modal.agency.id,
        nextStatus: modal.action,
        note: note.trim(),
      });
      if (!res.success) {
        setNoteError(res.message);
        notifyAdmin({ type: "error", title: "Aksi gagal", description: res.message });
        return;
      }
      notifyAdmin({
        type: "success",
        title: modal.action === "verified" ? "Instansi diverifikasi" : "Pengajuan ditolak",
        description: res.message,
      });
      setModal(null);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Verifikasi Instansi Baru
          </h1>
          <p className="mt-1 text-sm font-medium text-zinc-600">
            Tinjau dokumen SK pengajuan OPD baru sebelum mengaktifkan akun petugas instansi.
          </p>
        </div>

        <Link
          href="/admin/agencies"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-bold text-foreground hover:bg-secondary"
        >
          Ke Pemantauan Instansi
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        </Link>
      </div>

      {pendingAgencies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <FileCheck2 className="mx-auto h-8 w-8 text-emerald-600" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-bold text-foreground">
            Tidak ada pengajuan menunggu verifikasi
          </p>
          <p className="mt-1 text-xs font-medium text-zinc-600">
            Seluruh pengajuan instansi pemerintah telah diproses.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {pendingAgencies.map((agency) => (
            <Card key={agency.id} className="border-border bg-card">
              <CardContent className="p-5 md:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <AgencyStatusBadge status={agency.status} />
                      <span className="text-xs font-medium capitalize text-zinc-600">
                        Tingkat {agency.agencyLevel}
                        {agency.regionName ? ` · ${agency.regionName}` : ""}
                      </span>
                    </div>
                    <h2 className="mt-2 text-base font-bold text-foreground">{agency.name}</h2>
                    <p className="mt-0.5 text-xs font-medium text-zinc-600">{agency.email}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums text-zinc-500">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {formatDateId(agency.createdAt)}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2 rounded-xl border border-border bg-secondary/40 p-3.5 text-xs sm:grid-cols-2">
                  <div>
                    <p className="text-zinc-500">Pejabat Pengaju (PPK)</p>
                    <p className="mt-0.5 font-bold text-foreground">{agency.officerName || "—"}</p>
                    {agency.officerNip && (
                      <p className="font-mono text-[11px] tabular-nums text-zinc-600">
                        NIP: {agency.officerNip}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-zinc-500">Kontak & Alamat</p>
                    <p className="mt-0.5 font-medium text-foreground">{agency.phone || "—"}</p>
                    <p className="truncate text-zinc-600">{agency.address || "—"}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5">
                  <Link
                    href={`/admin/agencies/${agency.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-foreground hover:text-primary"
                  >
                    Periksa SK & Detail
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => openModal(agency, "rejected")}
                      className="h-8 border-red-200 px-3 text-xs text-primary hover:bg-red-50"
                    >
                      <XCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Tolak
                    </Button>
                    <Button
                      type="button"
                      variant="dark"
                      size="sm"
                      onClick={() => openModal(agency, "verified")}
                      className="h-8 px-3 text-xs"
                    >
                      <BadgeCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Verifikasi
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <Card className="w-full max-w-md border-border bg-card shadow-xl">
            <CardContent className="p-6 md:p-6">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-lg font-bold text-foreground">
                  {modal.action === "verified" ? "Verifikasi Instansi" : "Tolak Pengajuan Instansi"}
                </h2>
                <button
                  type="button"
                  onClick={() => !isPending && setModal(null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 hover:bg-secondary"
                  aria-label="Tutup dialog"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
              <p className="mt-2 text-sm font-medium text-zinc-600">
                Instansi: <strong className="text-foreground">{modal.agency.name}</strong>
              </p>
              <div className="mt-4">
                <label className="block text-xs font-bold text-foreground">
                  Catatan {modal.action === "rejected" ? "(Wajib)" : "(Opsional)"}
                </label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Tuliskan catatan verifikasi atau alasan penolakan..."
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground focus:border-foreground focus:outline-none"
                />
                {noteError && <p className="mt-1.5 text-xs font-medium text-primary">{noteError}</p>}
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  onClick={() => setModal(null)}
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={isPending}
                  variant={modal.action === "verified" ? "dark" : "destructive"}
                  onClick={handleConfirm}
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
