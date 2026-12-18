import type { Metadata } from "next";
import { OversightView } from "@/components/admin/projects/oversight-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { listAllProjects } from "@/services/admin/admin-projects.service";
import { getAdminAiRiskOverview } from "@/services/admin/admin-ai-risk.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pengawasan Proyek Berisiko",
};

export default async function AdminOversightPage() {
  let data: Awaited<ReturnType<typeof listAllProjects>> | null = null;
  let aiOverview: Awaited<ReturnType<typeof getAdminAiRiskOverview>> | null = null;
  let errorMessage: string | null = null;

  try {
    const [projectsResult, aiResult] = await Promise.all([
      listAllProjects(),
      getAdminAiRiskOverview(),
    ]);
    data = projectsResult;
    aiOverview = aiResult;
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage || !data || !aiOverview) {
    return (
      <AdminErrorState
        title="Gagal memuat pengawasan proyek"
        message={errorMessage ?? "Data tidak tersedia."}
      />
    );
  }

  return (
    <OversightView
      projects={data.projects}
      agencies={data.agencies}
      regions={data.regions}
      aiOverview={aiOverview.data}
      aiMigrationMissing={aiOverview.migrationMissing}
    />
  );
}
