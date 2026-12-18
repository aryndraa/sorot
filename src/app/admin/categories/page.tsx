import type { Metadata } from "next";
import { AdminCategoriesView } from "@/components/admin/master-data/admin-categories-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { listCategories } from "@/services/admin/admin-master-data.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kategori Proyek",
};

export default async function AdminCategoriesPage() {
  let categories: Awaited<ReturnType<typeof listCategories>> | null = null;
  let errorMessage: string | null = null;

  try {
    categories = await listCategories();
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage || !categories) {
    return (
      <AdminErrorState
        title="Gagal memuat kategori proyek"
        message={errorMessage ?? "Data tidak tersedia."}
      />
    );
  }

  return <AdminCategoriesView categories={categories} />;
}
