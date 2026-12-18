"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowUpRight, Building2, CheckCircle2, Loader2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useForm, useWatch } from "react-hook-form";
import { DEMO_ACCOUNTS, type DemoAccount } from "@/lib/constants/demo-accounts";
import { loginSchema, type LoginInput } from "@/lib/validations/auth.schema";
import {
  sanitizeRedirectPath,
  signInWithEmail,
  type UserRole,
} from "@/services/auth/auth.service";
import { DemoAccountPicker } from "@/components/auth/demo-account-picker";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { AUTH_INPUT_CLASSES, PasswordInput } from "@/components/auth/password-input";

const AUTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function resolvePostLoginPath(role: UserRole, rawNext: string | null): string {
  const safeNext = rawNext ? sanitizeRedirectPath(rawNext, "") : "";
  if (safeNext) return safeNext;

  if (role === "government") return "/government/dashboard";
  if (role === "admin") return "/admin/dashboard";
  return "/user/dashboard";
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();

  const callbackError = searchParams.get("error");
  const callbackReason = searchParams.get("reason");
  const initialQueryError =
    callbackError === "auth_callback_failed" || callbackError === "auth_confirm_failed"
      ? callbackReason === "denied"
        ? "Izin akses Google dibatalkan. Silakan coba masuk kembali."
        : callbackReason === "pkce"
          ? "Sesi masuk Google tidak ditemukan di browser ini. Pastikan cookie aktif dan buka SOROT dari alamat yang sama saat memulai login, lalu coba lagi."
          : callbackReason === "profile"
            ? "Login Google berhasil, tetapi profil akun SOROT belum dapat dibaca dari database. Hubungi admin atau coba lagi beberapa saat."
            : callbackReason === "suspended"
              ? "Akun Anda sedang ditangguhkan oleh admin. Hubungi pengelola untuk informasi lebih lanjut."
              : callbackReason === "provider"
                ? "Penyedia autentikasi Google mengembalikan kesalahan. Periksa konfigurasi Google OAuth & Redirect URL di Supabase, lalu coba lagi."
                : "Tautan verifikasi atau autentikasi tidak valid atau sudah kedaluwarsa. Silakan coba masuk kembali."
      : null;

  const [formError, setFormError] = React.useState<string | null>(initialQueryError);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const currentEmail = useWatch({ control, name: "email" });
  const rawNextParam = searchParams.get("next");
  const safeGoogleNext = sanitizeRedirectPath(rawNextParam, "/user/dashboard");

  // Pre-fill demo government account when redirected via ?role=government
  React.useEffect(() => {
    const requestedRole = searchParams.get("role");
    if (requestedRole === "government") {
      const govDemo = DEMO_ACCOUNTS.find((acc) => acc.role === "government");
      if (govDemo) {
        setValue("email", govDemo.email, { shouldValidate: false });
        setValue("password", govDemo.password, { shouldValidate: false });
      }
    }
  }, [searchParams, setValue]);

  function handleSelectDemo(account: DemoAccount) {
    setFormError(null);
    setSuccessMessage(null);
    setValue("email", account.email, { shouldValidate: true });
    setValue("password", account.password, { shouldValidate: true });
  }

  function handleGoogleDemoLogin() {
    setFormError(null);
    const destination = resolvePostLoginPath("citizen", rawNextParam);

    setSuccessMessage(
      "Berhasil masuk dengan akun Google demo (Warga Bali · warga.demo@sorot.id). Mengarahkan..."
    );

    setTimeout(() => {
      router.push(destination);
      router.refresh();
    }, 550);
  }

  async function onSubmit(values: LoginInput) {
    setFormError(null);
    setSuccessMessage(null);

    const authResult = await signInWithEmail({
      email: values.email,
      password: values.password,
    });

    if (authResult.success && authResult.data?.profile) {
      const { profile } = authResult.data;
      const destination = resolvePostLoginPath(profile.role, rawNextParam);

      setSuccessMessage(`Berhasil masuk sebagai ${profile.fullName}. Mengarahkan...`);
      router.push(destination);
      router.refresh();
      return;
    }

    // Never allow demo fallback if the account is explicitly suspended in Supabase.
    if (authResult.errorCode === "ACCOUNT_SUSPENDED") {
      setFormError(authResult.message);
      return;
    }

    // Demo Account Fallback (NFR-15) for judging when demo accounts are not seeded in Supabase Auth
    const matchedDemo = DEMO_ACCOUNTS.find(
      (account) =>
        account.email.toLowerCase() === values.email.trim().toLowerCase() &&
        account.password === values.password
    );

    if (matchedDemo) {
      const destination = resolvePostLoginPath(matchedDemo.role, rawNextParam);
      setSuccessMessage(`Berhasil masuk dalam Mode Demo sebagai ${matchedDemo.label}. Mengarahkan...`);
      setTimeout(() => {
        router.push(destination);
        router.refresh();
      }, 450);
      return;
    }

    setFormError(authResult.message);
  }

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: AUTH_EASE }}
      className="w-full space-y-6"
    >
      {/* Header Form (Zero Eyebrow Badge) */}
      <div className="space-y-2">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Masuk ke Akun SOROT
        </h1>
        <p className="text-sm font-medium text-muted-foreground sm:text-base">
          Masuk sebagai warga terdaftar atau petugas instansi terverifikasi untuk melanjutkan.
        </p>
      </div>

      {/* General Error Banner */}
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      {/* Success Banner */}
      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Google OAuth (Supabase Auth with Demo Fallback) */}
      <GoogleAuthButton
        label="Lanjutkan dengan Google"
        nextPath={safeGoogleNext}
        disabled={isSubmitting || Boolean(successMessage)}
        onError={(message) => setFormError(message)}
        onDemoSuccess={handleGoogleDemoLogin}
      />

      <div className="relative flex items-center py-0.5">
        <div className="flex-1 border-t border-border" />
        <span className="px-3 text-xs font-medium text-muted-foreground">
          atau masuk dengan email
        </span>
        <div className="flex-1 border-t border-border" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Email Field */}
        <div>
          <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold text-foreground">
            Alamat email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            aria-invalid={Boolean(errors.email)}
            className={AUTH_INPUT_CLASSES}
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs font-medium text-destructive">{errors.email.message}</p>
          )}
        </div>

        {/* Password Field with Split Forgot Link */}
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="login-password" className="text-sm font-semibold text-foreground">
              Kata sandi
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-foreground underline underline-offset-4 transition-colors hover:text-primary"
            >
              Lupa kata sandi?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="Masukkan kata sandi"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          {errors.password && (
            <p className="mt-1.5 text-xs font-medium text-destructive">{errors.password.message}</p>
          )}
        </div>

        {/* Primary Signal Red Pill Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="group mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} aria-hidden="true" />
              <span>Memproses...</span>
            </>
          ) : (
            <>
              <span>Masuk Sekarang</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </form>

      {/* Link to Register */}
      <div className="space-y-4">
        <p className="text-center text-sm font-medium text-muted-foreground">
          Belum memiliki akun warga?{" "}
          <Link
            href="/register"
            className="font-bold text-foreground underline underline-offset-4 transition-colors hover:text-primary"
          >
            Daftar akun baru
          </Link>
        </p>

        <Link
          href="/register/agency"
          className="group flex flex-col gap-3 rounded-2xl border border-border bg-secondary/50 p-3.5 transition-colors duration-200 hover:border-foreground/30 hover:bg-secondary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors group-hover:border-foreground/30">
              <Building2 className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="min-w-0 text-left">
              <p className="text-xs font-bold text-foreground">
                Mewakili OPD / Dinas Pemerintah?
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                Daftarkan instansi untuk verifikasi &amp; pengelolaan proyek.
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center justify-center gap-1 self-end rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground transition-colors group-hover:border-foreground group-hover:bg-foreground group-hover:text-background sm:self-auto">
            <span>Ajukan Verifikasi</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
        </Link>
      </div>

      {/* Demo Account Picker (NFR-15) */}
      <DemoAccountPicker onSelect={handleSelectDemo} selectedEmail={currentEmail} />
    </motion.div>
  );
}
