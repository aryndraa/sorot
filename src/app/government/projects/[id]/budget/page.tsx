import type { Metadata } from "next";
import { ProjectBudgetForm } from "@/components/government/projects/project-budget-form";

export const metadata: Metadata = {
  title: "Perbarui Anggaran Proyek | SOROT Bali",
};

export default async function GovernmentProjectBudgetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProjectBudgetForm projectId={id} />;
}
