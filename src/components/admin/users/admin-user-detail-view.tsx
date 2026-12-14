"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Ban, Building2, CheckCircle2, Loader2, UserMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserRoleBadge } from "@/components/shared/status-badge";
import { formatDateId } from "@/lib/helpers/format-date";
import { notifyAdmin } from "@/lib/toast/panel-toast";
import {
  assignGovernmentRoleAction,
  revokeGovernmentRoleAction,
  updateUserStatusAction,
} from "@/app/admin/users/actions";
import type { AdminUserItem } from "@/services/admin/admin-users.service";

export function AdminUserDetailView({
  user,
  verifiedAgencies,
  currentAdminId,
}: {
  user: AdminUserItem;
  verifiedAgencies: Array<{ id: string; name: string }>;
  currentAdminId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedAgencyId, setSelectedAgencyId] = useState(
    user.agencyId ?? verifiedAgencies[0]?.id ?? ""
  );
  const [suspendReason, setSuspendReason] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isSelf = user.id === currentAdminId;
  const isOtherAdmin = user.role === "admin";

  const handleToggleStatus = () => {
    const nextStatus = user.status === "active" ? "suspended" : "active";
    if (nextStatus === "suspended" && suspendReason.trim().length < 5) {
      setErrorMsg("Alasan penangguhan wajib diisi minimal 5 karakter.");
      return;
    }
    setErrorMsg(null);
    startTransition(async () => {
      const res = await updateUserStatusAction({
        userId: user.id,
        nextStatus,
        reason: suspendReason.trim(),
      });
      if (!res.success) {
        setErrorMsg(res.message);
        notifyAdmin({ type: "error", title: "Aksi gagal", description: res.message });
        return;
      }
      notifyAdmin({ type: "success", title: "Status akun diperbarui", description: res.message });
      setSuspendReason("");
      router.refresh();
    });
  };

  const handleAssignGov = () => {
    if (!selectedAgencyId) return;
    setErrorMsg(null);
    startTransition(async () => {
      const res = await assignGovernmentRoleAction({
        userId: user.id,
        agencyId: selectedAgencyId,
      });
      if (!res.success) {
        setErrorMsg(res.message);
        notifyAdmin({ type: "error", title: "Gagal menetapkan peran", description: res.message });
        return;
      }
      notifyAdmin({ type: "success", title: "Peran diperbarui", description: res.message });
      router.refresh();
    });
  };

  const handleRevokeGov = () => {
    setErrorMsg(null);
    startTransition(async () => {
      const res = await revokeGovernmentRoleAction({ userId: user.id });
      if (!res.success) {
        setErrorMsg(res.message);
        notifyAdmin({ type: "error", title: "Gagal mencabut peran", description: res.message });
        return;
      }
      notifyAdmin({ type: "success", title: "Peran dicabut", description: res.message });
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Kembali ke Daftar Pengguna
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{user.fullName}</h1>
          <UserRoleBadge role={user.role} />
        </div>
        <p className="mt-1 text-sm font-medium text-zinc-600">{user.email}</p>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-primary">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="border-border bg-card lg:col-span-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-foreground">Status Akun</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border bg-secondary/50 p-4 text-xs">
              <div>
                <p className="text-zinc-500">Status Saat Ini</p>
                <p className="mt-0.5 font-bold text-foreground">
                  {user.status === "active" ? "Aktif" : "Ditangguhkan"}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">Terdaftar</p>
                <p className="mt-0.5 font-medium tabular-nums text-foreground">
                  {formatDateId(user.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">Total Laporan</p>
                <p className="mt-0.5 font-bold tabular-nums text-foreground">{user.reportCount}</p>
              </div>
              <div>
                <p className="text-zinc-500">Total Masukan</p>
                <p className="mt-0.5 font-bold tabular-nums text-foreground">{user.feedbackCount}</p>
              </div>
            </div>

            {!isSelf ? (
              <div className="space-y-3">
                {user.status === "active" && (
                  <div>
                    <label htmlFor="suspend-reason" className="block text-xs font-bold text-foreground">
                      Alasan Penangguhan (Wajib)
                    </label>
                    <textarea
                      id="suspend-reason"
                      rows={2}
                      value={suspendReason}
                      onChange={(e) => setSuspendReason(e.target.value)}
                      placeholder="Tuliskan alasan penangguhan akun..."
                      className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground focus:border-foreground focus:outline-none"
                    />
                  </div>
                )}

                <Button
                  type="button"
                  size="sm"
                  disabled={isPending}
                  variant={user.status === "active" ? "destructive" : "default"}
                  onClick={handleToggleStatus}
                >
                  {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                  ) : user.status === "active" ? (
                    <Ban className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                  )}
                  {user.status === "active" ? "Tangguhkan Akun" : "Aktifkan Kembali"}
                </Button>
              </div>
            ) : (
              <p className="text-xs font-medium text-zinc-500">
                Anda tidak dapat menangguhkan akun Anda sendiri.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-border bg-card lg:col-span-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-foreground">
              Penetapan Petugas Instansi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isSelf || isOtherAdmin ? (
              <p className="text-xs font-medium text-zinc-600">
                Peran akun Super Admin tidak dapat diubah melalui halaman ini.
              </p>
            ) : (
              <>
                <div>
                  <label htmlFor="agency-select" className="block text-xs font-bold text-foreground">
                    Instansi Terverifikasi
                  </label>
                  <select
                    id="agency-select"
                    value={selectedAgencyId}
                    onChange={(e) => setSelectedAgencyId(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm font-medium text-foreground focus:border-foreground focus:outline-none"
                  >
                    {verifiedAgencies.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={isPending || !selectedAgencyId}
                    onClick={handleAssignGov}
                  >
                    <Building2 className="h-4 w-4" strokeWidth={1.75} />
                    Tetapkan sebagai Petugas Instansi
                  </Button>

                  {user.role === "government" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={handleRevokeGov}
                      className="border-red-200 text-primary hover:bg-red-50"
                    >
                      <UserMinus className="h-4 w-4" strokeWidth={1.75} />
                      Cabut Peran Instansi
                    </Button>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
