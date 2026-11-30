"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useForm, useWatch } from "react-hook-form";
import {
  DEMO_ACCOUNTS,
  getRoleDashboardPath,
  type DemoAccount,
} from "@/lib/constants/demo-accounts";
import { loginSchema, type LoginInput } from "@/lib/validations/auth.schema";
import { DemoAccountPicker } from "@/components/auth/demo-account-picker";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { AUTH_INPUT_CLASSES, PasswordInput } from "@/components/auth/password-input";

const AUTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();

  const [formError, setFormError] = React.useState<string | null>(null);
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
    const nextPath = searchParams.get("next");
    const safeNextPath = nextPath && nextPath.startsWith("/") ? nextPath : null;
    const destination = safeNextPath ?? "/user/dashboard";

    setSuccessMessage(
      "Berhasil masuk dengan akun Google demo (Warga Bali · warga.demo@sorot.id). Mengarahkan ke panel warga..."
    );

    setTimeout(() => {
      router.push(destination);
    }, 650);
  }

  async function onSubmit(values: LoginInput) {
    setFormError(null);
    setSuccessMessage(null);

    // Simulated auth latency until Supabase Auth session integration is wired
    await new Promise((resolve) => setTimeout(resolve, 650));

    const matchedDemo = DEMO_ACCOUNTS.find(
      (account) =>
        account.email.toLowerCase() === values.email.toLowerCase() &&
        account.password === values.password
    );

    if (!matchedDemo) {
      setFormError(
        "Email atau kata sandi tidak sesuai. Gunakan akun terdaftar atau pilih salah satu akun demo di bawah."
      );
      return;
    }

    const nextPath = searchParams.get("next");
    const safeNextPath = nextPath && nextPath.startsWith("/") ? nextPath : null;
    const destination = safeNextPath ?? getRoleDashboardPath(matchedDemo.role);

    setSuccessMessage(`Berhasil masuk sebagai ${matchedDemo.label}. Mengarahkan ke panel...`);

    setTimeout(() => {
      router.push(destination);
    }, 550);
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

      {/* Google Auth (Demo Public / Warga) */}
      <GoogleAuthButton
        label="Lanjutkan dengan Google"
        disabled={isSubmitting || Boolean(successMessage)}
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
      <p className="text-center text-sm font-medium text-muted-foreground">
        Belum memiliki akun warga?{" "}
        <Link
          href="/register"
          className="font-bold text-foreground underline underline-offset-4 transition-colors hover:text-primary"
        >
          Daftar akun baru
        </Link>
      </p>

      {/* Demo Account Picker (NFR-15) */}
      <DemoAccountPicker onSelect={handleSelectDemo} selectedEmail={currentEmail} />
    </motion.div>
  );
}
