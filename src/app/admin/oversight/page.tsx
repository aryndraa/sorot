import { OversightView } from "@/components/admin/projects/oversight-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { listAllProjects } from "@/services/admin/admin-projects.service";

export const dynamic = "force-dynamic";

export default async function AdminOversightPage() {
  let data: Awaited<ReturnType<typeof listAllProjects>> | null = null;
  let errorMessage: string | null = null;

  try {
    data = await listAllProjects();
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage || !data) {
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
    />
  );
}
