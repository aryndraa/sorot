"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowUpRight, Building2, CheckCircle2, Loader2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useForm } from "react-hook-form";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth.schema";
import { signUpCitizen } from "@/services/auth/auth.service";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { AUTH_INPUT_CLASSES, PasswordInput } from "@/components/auth/password-input";

const AUTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function RegisterForm() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [formError, setFormError] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  function handleGoogleDemoRegister() {
    setFormError(null);
    setSuccessMessage(
      "Akun warga berhasil terhubung lewat Google demo (Warga Bali · warga.demo@sorot.id). Mengarahkan ke dashboard..."
    );
    setTimeout(() => {
      router.push("/user/dashboard");
      router.refresh();
    }, 650);
  }

  async function onSubmit(values: RegisterInput) {
    setFormError(null);
    setSuccessMessage(null);

    const result = await signUpCitizen({
      fullName: values.fullName,
      email: values.email,
      password: values.password,
    });

    if (!result.success) {
      setFormError(result.message);
      return;
    }

    setSuccessMessage(result.message);

    if (!result.data?.needsEmailConfirmation) {
      setTimeout(() => {
        router.push("/user/dashboard");
        router.refresh();
      }, 650);
    }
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
          Daftar Akun Warga
        </h1>
        <p className="text-sm font-medium text-muted-foreground sm:text-base">
          Buat akun untuk mengirim laporan kondisi proyek publik, melampirkan foto lapangan, dan
          memantau tindak lanjut instansi.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-sm font-medium text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Google OAuth (Supabase Auth with Demo Fallback) */}
      <GoogleAuthButton
        label="Daftar dengan Google"
        nextPath="/user/dashboard"
        disabled={isSubmitting || Boolean(successMessage)}
        onError={(message) => setFormError(message)}
        onDemoSuccess={handleGoogleDemoRegister}
      />

      <div className="relative flex items-center py-0.5">
        <div className="flex-1 border-t border-border" />
        <span className="px-3 text-xs font-medium text-muted-foreground">
          atau daftar dengan email
        </span>
        <div className="flex-1 border-t border-border" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Full Name */}
        <div>
          <label
            htmlFor="register-full-name"
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Nama lengkap
          </label>
          <input
            id="register-full-name"
            type="text"
            autoComplete="name"
            placeholder="Contoh: I Made Pratama"
            aria-invalid={Boolean(errors.fullName)}
            className={AUTH_INPUT_CLASSES}
            {...register("fullName")}
          />
          {errors.fullName && (
            <p className="mt-1.5 text-xs font-medium text-destructive">{errors.fullName.message}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Alamat email
          </label>
          <input
            id="register-email"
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

        {/* Password & Confirm Password (2 columns on sm+) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Kata sandi
            </label>
            <PasswordInput
              id="register-password"
              autoComplete="new-password"
              placeholder="Min. 8 karakter"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
            {errors.password && (
              <p className="mt-1.5 text-xs font-medium text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-confirm-password"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Konfirmasi kata sandi
            </label>
            <PasswordInput
              id="register-confirm-password"
              autoComplete="new-password"
              placeholder="Ulangi kata sandi"
              aria-invalid={Boolean(errors.confirmPassword)}
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && (
              <p className="mt-1.5 text-xs font-medium text-destructive">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        {/* Public Participation Agreement Checkbox */}
        <div className="pt-1">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-border accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              {...register("acceptTerms")}
            />
            <span className="text-xs font-medium leading-relaxed text-muted-foreground">
              Saya menyatakan akan menyampaikan laporan berdasarkan kondisi lapangan yang
              sebenarnya sebagai bahan verifikasi instansi.
            </span>
          </label>
          {errors.acceptTerms && (
            <p className="mt-1.5 text-xs font-medium text-destructive">
              {errors.acceptTerms.message}
            </p>
          )}
        </div>

        {/* Primary Signal Red Pill Submit */}
        <button
          type="submit"
          disabled={isSubmitting || Boolean(successMessage)}
          className="group mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} aria-hidden="true" />
              <span>Memproses...</span>
            </>
          ) : (
            <>
              <span>Buat Akun Warga</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </form>

      {/* Link to Login */}
      <p className="text-center text-sm font-medium text-muted-foreground">
        Sudah memiliki akun?{" "}
        <Link
          href="/login"
          className="font-bold text-foreground underline underline-offset-4 transition-colors hover:text-primary"
        >
          Masuk di sini
        </Link>
      </p>

      {/* Government Agency Account Notice */}
      <div className="flex items-start gap-3 rounded-2xl bg-muted p-4">
        <Building2
          className="mt-0.5 h-4 w-4 shrink-0 text-foreground"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <div className="space-y-1 text-xs font-medium leading-relaxed text-muted-foreground">
          <p>
            Pendaftaran ini dikhususkan bagi masyarakat umum (Warga). Mewakili OPD / Dinas
            Pemerintah?{" "}
            <Link
              href="/register/agency"
              className="font-bold text-foreground underline underline-offset-4 transition-colors hover:text-primary"
            >
              Ajukan Verifikasi Instansi
            </Link>
            .
          </p>
        </div>
      </div>
    </motion.div>
  );
}
