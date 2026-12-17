"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, Mail, ShieldCheck, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { signOutUser } from "@/services/auth/auth.service";
import type { AdminProfile } from "@/services/admin/admin-session.service";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "A";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function AdminSettingsView({ profile }: { profile: AdminProfile }) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Pengaturan Sistem
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          Informasi profil akun dan pengelolaan sesi login.
        </p>
      </div>

      {/* Profil Akun (Read-Only) */}
      <Card data-tutorial-target="admin-settings-profile" className="border-border bg-card">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
            <User className="h-4 w-4 text-zinc-600" strokeWidth={1.75} />
            Profil Akun
          </CardTitle>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Aktif
          </span>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-3.5">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-foreground font-mono text-sm font-bold text-background"
            >
              {getInitials(profile.fullName)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-foreground">{profile.fullName}</p>
              <p className="truncate text-xs font-medium text-zinc-600">{profile.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 text-sm sm:grid-cols-2">
            <div className="min-w-0">
              <p className="text-xs font-medium text-zinc-500">Nama Lengkap</p>
              <p className="mt-1 font-bold text-foreground">{profile.fullName}</p>
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium text-zinc-500">Email Terdaftar</p>
              <p className="mt-1 flex items-center gap-1.5 truncate font-medium text-foreground">
                <Mail className="h-3.5 w-3.5 shrink-0 text-zinc-500" strokeWidth={1.75} />
                <span className="truncate">{profile.email}</span>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Aksi Akun (Logout) */}
      <section
        data-tutorial-target="admin-settings-logout"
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
          className="shrink-0 self-end text-primary hover:border-primary/40 hover:bg-red-50 hover:text-primary sm:self-auto"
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
