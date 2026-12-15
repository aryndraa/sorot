import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  fetchPublicNewsBySlugFromSupabase,
  fetchRelatedPublicNewsFromSupabase,
} from "@/services/public/news-supabase.service";
import { NewsDetailView } from "@/components/public/news/news-detail-view";

export const dynamic = "force-dynamic";

interface NewsDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: NewsDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await fetchPublicNewsBySlugFromSupabase(slug);

  if (!article) {
    return {
      title: "Berita Tidak Ditemukan — SOROT",
    };
  }

  return {
    title: `${article.title} — SOROT News`,
    description: article.summary,
  };
}

export default async function PublicNewsDetailPage({ params }: NewsDetailPageProps) {
  const { slug } = await params;
  const article = await fetchPublicNewsBySlugFromSupabase(slug);

  if (!article) {
    notFound();
  }

  const relatedArticles = await fetchRelatedPublicNewsFromSupabase(article, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12 lg:px-8">
      <NewsDetailView article={article} relatedArticles={relatedArticles} />
    </div>
  );
}
