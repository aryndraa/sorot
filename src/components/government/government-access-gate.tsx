"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, Loader2, LogIn, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { UserRoleBadge } from "@/components/shared/status-badge";
import { signInWithEmail } from "@/services/auth/auth.service";
import type { ActiveNonGovernmentUser } from "@/lib/auth/require-role";

const DEMO_GOVERNMENT_EMAIL = "instansi.demo@sorot.id";
const DEMO_GOVERNMENT_PASSWORD =
  process.env.NEXT_PUBLIC_DEMO_GOVERNMENT_PASSWORD ?? "DemoInstansi2026!";

export function GovernmentAccessGate({
  currentUser,
}: {
  currentUser: ActiveNonGovernmentUser | null;
}) {
  const router = useRouter();
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleDemoGovernmentLogin = async () => {
    setIsLoadingDemo(true);
    setErrorMessage(null);
    try {
      const result = await signInWithEmail({
        email: DEMO_GOVERNMENT_EMAIL,
        password: DEMO_GOVERNMENT_PASSWORD,
      });

      if (!result.success) {
        setErrorMessage(result.message);
        return;
      }

      router.refresh();
    } catch {
      setErrorMessage("Gagal menghubungkan ke akun demo instansi. Coba lagi.");
    } finally {
      setIsLoadingDemo(false);
    }
  };

  const backPanelHref =
    currentUser?.role === "admin"
      ? "/admin/dashboard"
      : currentUser?.role === "citizen"
        ? "/user/dashboard"
        : "/";

  const backPanelLabel =
    currentUser?.role === "admin"
      ? "Kembali ke Panel Admin"
      : currentUser?.role === "citizen"
        ? "Kembali ke Panel Warga"
        : "Kembali ke Website Publik";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <Card className="w-full max-w-md border-border bg-card shadow-sm">
        <CardContent className="p-6 sm:p-8 md:p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-primary">
            <ShieldAlert className="h-5 w-5" strokeWidth={1.75} />
          </div>

          <h1 className="mt-5 text-xl font-bold tracking-tight text-foreground">
            Halaman ini khusus Instansi Pemerintah
          </h1>
          <p className="mt-2 text-sm font-medium leading-relaxed text-zinc-600">
            Akses Panel Instansi SOROT dibatasi untuk akun instansi pemerintah yang aktif dan terverifikasi.
          </p>

          {currentUser && (
            <div className="mt-4 rounded-2xl border border-border bg-secondary/70 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-600">Sesi aktif saat ini</span>
                <UserRoleBadge role={currentUser.role} />
              </div>
              <p className="mt-1.5 truncate text-sm font-bold text-foreground">
                {currentUser.fullName}
              </p>
              <p className="truncate text-xs font-medium text-zinc-600">{currentUser.email}</p>
              {currentUser.status === "suspended" && (
                <p className="mt-2 text-xs font-medium text-primary">
                  Akun Anda saat ini berstatus ditangguhkan.
                </p>
              )}
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {errorMessage}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/login?next=/government/dashboard"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <LogIn className="h-4 w-4" strokeWidth={1.75} />
              Masuk ke Akun Instansi
            </Link>

            <Button
              type="button"
              variant="outline"
              disabled={isLoadingDemo}
              onClick={() => void handleDemoGovernmentLogin()}
              className="w-full justify-center"
            >
              {isLoadingDemo ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              ) : (
                <Building2 className="h-4 w-4" strokeWidth={1.75} />
              )}
              {isLoadingDemo ? "Mengaktifkan sesi demo..." : "Gunakan Akun Demo Instansi"}
            </Button>

            <Link
              href={backPanelHref}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-secondary hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
              {backPanelLabel}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
