import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Pulihkan Kata Sandi",
  description: "Atur ulang kata sandi akun SOROT Anda melalui alamat email terdaftar.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
