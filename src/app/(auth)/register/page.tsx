import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Daftar Akun Warga",
  description:
    "Buat akun warga SOROT untuk mengirim laporan proyek publik beserta foto lapangan dan memantau tindak lanjut instansi.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
