"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowLeft, ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useForm } from "react-hook-form";
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/validations/auth.schema";
import { updatePassword } from "@/services/auth/auth.service";
import { PasswordInput } from "@/components/auth/password-input";

const AUTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function ResetPasswordForm() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [formError, setFormError] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: ResetPasswordInput) {
    setFormError(null);
    setSuccessMessage(null);

    const result = await updatePassword(values.password);
    if (!result.success) {
      setFormError(result.message);
      return;
    }

    setSuccessMessage(result.message);
    setTimeout(() => {
      router.push("/");
      router.refresh();
    }, 900);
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
          Atur Ulang Kata Sandi
        </h1>
        <p className="text-sm font-medium text-muted-foreground sm:text-base">
          Buat kata sandi baru minimal 8 karakter dengan kombinasi huruf dan angka.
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

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="reset-password"
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Kata sandi baru
          </label>
          <PasswordInput
            id="reset-password"
            autoComplete="new-password"
            placeholder="Minimal 8 karakter (huruf & angka)"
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
            htmlFor="reset-confirm-password"
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Konfirmasi kata sandi baru
          </label>
          <PasswordInput
            id="reset-confirm-password"
            autoComplete="new-password"
            placeholder="Ulangi kata sandi baru"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <p className="mt-1.5 text-xs font-medium text-destructive">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || Boolean(successMessage)}
          className="group mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} aria-hidden="true" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <>
              <span>Simpan Kata Sandi Baru</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </form>

      <div className="pt-1 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Kembali ke halaman masuk</span>
        </Link>
      </div>
    </motion.div>
  );
}
