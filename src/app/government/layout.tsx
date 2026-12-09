import type { Metadata } from "next";
import { GovernmentShell } from "@/components/government/government-shell";

export const metadata: Metadata = {
  title: "Panel Instansi | SOROT Bali",
  description:
    "Panel manajemen proyek pembangunan daerah, serapan anggaran, dan tindak lanjut laporan masyarakat untuk instansi pemerintah Provinsi Bali.",
};

export default function GovernmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <GovernmentShell>{children}</GovernmentShell>;
}
