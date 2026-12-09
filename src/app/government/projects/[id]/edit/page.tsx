import type { Metadata } from "next";
import { ProjectForm } from "@/components/government/projects/project-form";

export const metadata: Metadata = {
  title: "Edit Proyek | SOROT Bali",
};

export default async function EditGovernmentProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProjectForm mode="edit" projectId={id} />;
}
