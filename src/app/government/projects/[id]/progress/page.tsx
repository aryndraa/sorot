import type { Metadata } from "next";
import { ProjectProgressForm } from "@/components/government/projects/project-progress-form";

export const metadata: Metadata = {
  title: "Perbarui Progres Proyek | SOROT Bali",
};

export default async function GovernmentProjectProgressPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProjectProgressForm projectId={id} />;
}
