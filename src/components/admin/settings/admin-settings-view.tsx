"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, Save, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { notifyAdmin } from "@/lib/toast/panel-toast";
import { updateSystemSettingsAction } from "@/app/admin/settings/actions";
import { signOutUser } from "@/services/auth/auth.service";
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
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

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
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Pengaturan Sistem
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          Konfigurasi mode pemeliharaan dan manajemen sesi akun.
        </p>
      </div>

      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
            <Wrench className="h-4 w-4 text-zinc-600" strokeWidth={1.75} />
            Mode Pemeliharaan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSave();
            }}
            className="space-y-4"
          >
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
            <div className="flex justify-end pt-1">
              <Button type="submit" variant="dark" size="sm" disabled={isPending}>
                {isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                ) : (
                  <Save className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                <span>{isPending ? "Menyimpan..." : "Simpan Mode Pemeliharaan"}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Aksi Akun (Logout) */}
      <section
        aria-label="Aksi akun"
        className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6"
      >
        <div className="space-y-1">
          <h2 className="text-base font-bold text-foreground">Aksi Akun</h2>
          <p className="text-xs font-medium text-zinc-600">
            Keluar dari sesi Panel Admin pada perangkat ini.
          </p>
          {logoutError && (
            <p role="alert" className="pt-1 text-xs font-medium text-primary">
              {logoutError}
            </p>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="default"
          disabled={isSigningOut}
          onClick={async () => {
            setLogoutError(null);
            setIsSigningOut(true);
            try {
              await signOutUser();
              router.push("/login");
              router.refresh();
            } catch {
              setLogoutError("Gagal keluar dari sesi. Silakan coba lagi.");
              setIsSigningOut(false);
            }
          }}
          className="shrink-0 self-start text-primary hover:border-primary/40 hover:bg-red-50 hover:text-primary sm:self-auto"
        >
          {isSigningOut ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Keluar...</span>
            </>
          ) : (
            <>
              <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Keluar</span>
            </>
          )}
        </Button>
      </section>
    </div>
  );
}
