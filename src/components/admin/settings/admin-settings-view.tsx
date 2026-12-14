"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bell, HardDrive, Loader2, Save, ShieldCheck, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { notifyAdmin } from "@/lib/toast/panel-toast";
import { updateSystemSettingsAction } from "@/app/admin/settings/actions";
import type { AdminSystemSettings } from "@/services/admin/admin-settings.service";

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 ${
        checked ? "border-foreground bg-foreground" : "border-border bg-secondary"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-card shadow-sm transition-transform duration-150 ${
          checked ? "translate-x-5" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export function AdminSettingsView({ initial }: { initial: AdminSystemSettings }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState<AdminSystemSettings>(initial);

  const handleSave = () => {
    startTransition(async () => {
      const res = await updateSystemSettingsAction(form);
      if (!res.success) {
        notifyAdmin({ type: "error", title: "Gagal menyimpan", description: res.message });
        return;
      }
      notifyAdmin({ type: "success", title: "Pengaturan disimpan", description: res.message });
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Pengaturan Sistem
          </h1>
          <p className="mt-1 text-sm font-medium text-zinc-600">
            Konfigurasi moderasi AI, mode pemeliharaan, notifikasi operasional, dan batas unggah berkas.
          </p>
        </div>

        <Button type="button" size="sm" disabled={isPending} onClick={handleSave}>
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
          ) : (
            <Save className="h-4 w-4" strokeWidth={1.75} />
          )}
          Simpan Pengaturan
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border-border bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
              <ShieldCheck className="h-4 w-4 text-zinc-600" strokeWidth={1.75} />
              Moderasi AI Otomatis
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-4">
            <p className="text-xs font-medium leading-relaxed text-zinc-600">
              Aktifkan pra-penyaringan laporan warga menggunakan AI sebelum ditinjau moderator.
            </p>
            <ToggleSwitch
              checked={form.aiModerationEnabled}
              onChange={(v) => setForm((f) => ({ ...f, aiModerationEnabled: v }))}
              label="Aktifkan moderasi AI"
            />
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
              <Wrench className="h-4 w-4 text-zinc-600" strokeWidth={1.75} />
              Mode Pemeliharaan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs font-medium leading-relaxed text-zinc-600">
                Tampilkan pemberitahuan pemeliharaan sementara pada halaman publik.
              </p>
              <ToggleSwitch
                checked={form.maintenanceModeEnabled}
                onChange={(v) => setForm((f) => ({ ...f, maintenanceModeEnabled: v }))}
                label="Aktifkan mode pemeliharaan"
              />
            </div>
            <Input
              value={form.maintenanceMessage}
              onChange={(e) => setForm((f) => ({ ...f, maintenanceMessage: e.target.value }))}
              placeholder="Pesan pemeliharaan opsional..."
            />
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
              <Bell className="h-4 w-4 text-zinc-600" strokeWidth={1.75} />
              Notifikasi Sistem
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs font-medium text-zinc-600">
                Kirim notifikasi email saat laporan warga baru masuk.
              </p>
              <ToggleSwitch
                checked={form.notifyEmailOnReport}
                onChange={(v) => setForm((f) => ({ ...f, notifyEmailOnReport: v }))}
                label="Notifikasi email laporan baru"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs font-medium text-zinc-600">
                Kirim peringatan otomatis saat proyek terdeteksi berisiko tinggi.
              </p>
              <ToggleSwitch
                checked={form.notifyOnAnomaly}
                onChange={(v) => setForm((f) => ({ ...f, notifyOnAnomaly: v }))}
                label="Notifikasi anomali proyek"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
              <HardDrive className="h-4 w-4 text-zinc-600" strokeWidth={1.75} />
              Batas Ukuran Unggahan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <label htmlFor="max-upload-mb" className="block text-xs font-bold text-foreground">
              Maksimum Ukuran Berkas (MB)
            </label>
            <Input
              id="max-upload-mb"
              type="number"
              min={1}
              max={25}
              value={form.maxUploadSizeMb}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  maxUploadSizeMb: Math.max(1, Math.min(25, Number(e.target.value) || 1)),
                }))
              }
              className="max-w-[140px] tabular-nums"
            />
            <p className="text-xs font-medium text-zinc-500">
              Berlaku untuk foto lapangan, bukti laporan warga, dan dokumen pendukung (1–25 MB).
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
