import type { Metadata } from "next";
import { ProjectForm } from "@/components/government/projects/project-form";

export const metadata: Metadata = {
  title: "Tambah Proyek Baru | SOROT Bali",
};

export default function CreateGovernmentProjectPage() {
  return <ProjectForm mode="create" />;
}
