import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminNewsEditorForm } from "@/components/admin/news/admin-news-editor-form";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import {
  getAdminNewsById,
  listNewsProjectOptions,
} from "@/services/admin/admin-news.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sunting Berita",
};

export default async function AdminNewsEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let article: Awaited<ReturnType<typeof getAdminNewsById>> = null;
  let projects: Awaited<ReturnType<typeof listNewsProjectOptions>> = [];
  let errorMessage: string | null = null;

  try {
    [article, projects] = await Promise.all([
      getAdminNewsById(id),
      listNewsProjectOptions(),
    ]);
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Gagal memuat berita.";
  }

  if (errorMessage) {
    return <AdminErrorState title="Gagal memuat berita" message={errorMessage} />;
  }
  if (!article) {
    notFound();
  }

  return <AdminNewsEditorForm initialNews={article} projects={projects} />;
}
