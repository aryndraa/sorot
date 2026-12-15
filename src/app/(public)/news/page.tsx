import type { Metadata } from "next";
import {
  getFeaturedPublicNews,
  normalizeNewsCategory,
  normalizeNewsPage,
  normalizeNewsRegion,
} from "@/services/public/news.service";
import { fetchPublicNewsFromSupabase } from "@/services/public/news-supabase.service";
import { NewsExplorer } from "@/components/public/news/news-explorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Berita Pembangunan Bali — SOROT",
  description:
    "Pusat informasi perkembangan proyek infrastruktur, konstruksi jalan dan jembatan, serta fasilitas publik di seluruh kabupaten/kota Provinsi Bali.",
};

interface PublicNewsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getSingleParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function PublicNewsPage({ searchParams }: PublicNewsPageProps) {
  const [params, articles] = await Promise.all([searchParams, fetchPublicNewsFromSupabase()]);
  const featuredArticle = getFeaturedPublicNews(articles);

  const initialFilter = {
    q: getSingleParam(params.q),
    category: normalizeNewsCategory(getSingleParam(params.category)),
    region: normalizeNewsRegion(getSingleParam(params.region)),
    page: normalizeNewsPage(getSingleParam(params.page)),
  };

  const filterKey = `${initialFilter.q}|${initialFilter.category}|${initialFilter.region}|${initialFilter.page}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-12 lg:px-8">
      <NewsExplorer
        key={filterKey}
        articles={articles}
        featuredArticle={featuredArticle}
        initialFilter={initialFilter}
      />
    </div>
  );
}
