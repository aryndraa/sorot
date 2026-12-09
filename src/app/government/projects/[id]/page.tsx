import type { Metadata } from "next";
import { ProjectDetailView } from "@/components/government/projects/project-detail-view";

export const metadata: Metadata = {
  title: "Detail Proyek Instansi | SOROT Bali",
};

export default async function GovernmentProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProjectDetailView projectId={id} />;
}
