import type { Metadata } from "next";
import { AdminNewsView } from "@/components/admin/news/admin-news-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { listNews } from "@/services/admin/admin-news.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kelola Berita",
};

export default async function AdminNewsPage() {
  let news: Awaited<ReturnType<typeof listNews>> | null = null;
  let errorMessage: string | null = null;

  try {
    news = await listNews();
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage || !news) {
    return (
      <AdminErrorState
        title="Gagal memuat daftar berita"
        message={errorMessage ?? "Data tidak tersedia."}
      />
    );
  }

  return <AdminNewsView news={news} />;
}
