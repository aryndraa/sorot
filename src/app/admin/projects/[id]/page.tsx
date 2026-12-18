import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminProjectDetailView } from "@/components/admin/projects/admin-project-detail-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { getProjectOversightDetail } from "@/services/admin/admin-projects.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Detail Pengawasan Proyek",
};

export default async function AdminProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let project: Awaited<ReturnType<typeof getProjectOversightDetail>> = null;
  let errorMessage: string | null = null;

  try {
    project = await getProjectOversightDetail(id);
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage) {
    return <AdminErrorState title="Gagal memuat detail proyek" message={errorMessage} />;
  }
  if (!project) notFound();

  return <AdminProjectDetailView project={project} />;
}
