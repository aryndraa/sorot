import type { Metadata } from "next";
import { MOCK_PROJECTS } from "@/lib/constants/mock-projects";
import { CreateReportForm } from "@/components/user/create-report-form";

export const metadata: Metadata = {
  title: "Buat Laporan — SOROT",
  description:
    "Kirim laporan kendala proyek pembangunan infrastruktur publik di Bali kepada instansi pelaksana.",
};

export default function CreateUserReportPage() {
  return <CreateReportForm projects={MOCK_PROJECTS} />;
}
