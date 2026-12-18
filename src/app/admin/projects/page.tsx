import type { Metadata } from "next";
import { AdminProjectsListView } from "@/components/admin/projects/admin-projects-list-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { listAllProjects } from "@/services/admin/admin-projects.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Semua Proyek",
};

export default async function AdminProjectsPage() {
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
        title="Gagal memuat daftar proyek"
        message={errorMessage ?? "Data tidak tersedia."}
      />
    );
  }

  return (
    <AdminProjectsListView
      projects={data.projects}
      agencies={data.agencies}
      regions={data.regions}
      categories={data.categories}
    />
  );
}
