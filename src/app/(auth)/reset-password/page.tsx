import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Atur Ulang Kata Sandi",
  description: "Masukkan kata sandi baru untuk mengamankan akun SOROT Anda.",
};

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
