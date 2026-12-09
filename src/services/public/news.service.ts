import { MOCK_PUBLIC_NEWS } from "@/services/public/news-mock-data";
import {
  NEWS_CATEGORIES,
  NEWS_REGIONS,
  type NewsCategory,
  type NewsFilterParams,
  type NewsRegion,
  type PaginatedNewsResult,
  type PublicNewsArticle,
} from "@/services/public/news.types";

export const DEFAULT_NEWS_PAGE_SIZE = 6;

const PLACEHOLDER_HOST_PATTERNS = [
  "placeholder",
  "example.com",
  "example.org",
  "localhost",
  ".local",
  "simulasi",
];

/**
 * Memeriksa apakah `sourceUrl` merupakan URL eksternal nyata yang aman dibuka.
 * Mengembalikan `false` bila URL kosong, skema placeholder (`placeholder://`),
 * atau domain contoh/simulasi sehingga tombol "Baca Artikel Asli" tidak diaktifkan secara keliru.
 */
export function hasValidExternalSourceUrl(sourceUrl: string | null | undefined): boolean {
  const trimmed = (sourceUrl ?? "").trim();
  if (!trimmed || trimmed === "#") return false;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }

    const host = parsed.hostname.toLowerCase();
    if (!host || PLACEHOLDER_HOST_PATTERNS.some((pattern) => host.includes(pattern))) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export function normalizeNewsCategory(value?: string | null): NewsCategory | "all" {
  if (!value || value === "all") return "all";
  return (NEWS_CATEGORIES as readonly string[]).includes(value)
    ? (value as NewsCategory)
    : "all";
}

export function normalizeNewsRegion(value?: string | null): NewsRegion | "all" {
  if (!value || value === "all") return "all";
  return (NEWS_REGIONS as readonly string[]).includes(value) ? (value as NewsRegion) : "all";
}

export function normalizeNewsPage(value?: string | number | null): number {
  const parsed = typeof value === "number" ? value : Number.parseInt(String(value ?? "1"), 10);
  return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;
}

function sortByNewest(articles: PublicNewsArticle[]): PublicNewsArticle[] {
  return [...articles].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export function getAllPublicNews(
  dataset: PublicNewsArticle[] = MOCK_PUBLIC_NEWS
): PublicNewsArticle[] {
  return sortByNewest(dataset);
}

export function getFeaturedPublicNews(
  dataset: PublicNewsArticle[] = MOCK_PUBLIC_NEWS
): PublicNewsArticle | null {
  const ordered = sortByNewest(dataset);
  return ordered.find((item) => item.isFeatured) ?? ordered[0] ?? null;
}

/**
 * Menyaring dan memaginasi daftar berita pembangunan Bali.
 * Saat tidak ada filter/pencarian aktif dan `excludeFeaturedWhenUnfiltered` bernilai `true`,
 * berita utama yang sudah tampil di Featured News tidak diduplikasi pada daftar Latest News.
 * Saat pengguna mencari kata kunci atau memilih filter kategori/wilayah, seluruh berita
 * (termasuk Featured News) ikut dicari agar tidak ada berita yang terlewat.
 */
export function getFilteredPublicNews(
  params: NewsFilterParams & { excludeFeaturedId?: string | null },
  dataset: PublicNewsArticle[] = MOCK_PUBLIC_NEWS
): PaginatedNewsResult {
  const normalizedQuery = (params.q ?? "").trim().toLowerCase();
  const category = normalizeNewsCategory(params.category);
  const region = normalizeNewsRegion(params.region);
  const pageSize = params.pageSize && params.pageSize > 0 ? params.pageSize : DEFAULT_NEWS_PAGE_SIZE;

  const isFiltered = normalizedQuery !== "" || category !== "all" || region !== "all";
  const ordered = sortByNewest(dataset);

  const filtered = ordered.filter((article) => {
    if (!isFiltered && params.excludeFeaturedId && article.id === params.excludeFeaturedId) {
      return false;
    }

    if (category !== "all" && article.category !== category) {
      return false;
    }

    if (region !== "all" && article.region !== region) {
      return false;
    }

    if (normalizedQuery) {
      const haystacks = [
        article.title,
        article.summary,
        article.category,
        article.region,
        article.sourceName,
        ...article.bodyParagraphs,
      ];
      const matches = haystacks.some((text) => text.toLowerCase().includes(normalizedQuery));
      if (!matches) return false;
    }

    return true;
  });

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(normalizeNewsPage(params.page), totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const items = filtered.slice(startIndex, startIndex + pageSize);

  return {
    items,
    totalItems,
    totalPages,
    currentPage,
    pageSize,
  };
}

export function getPublicNewsBySlug(
  slug: string,
  dataset: PublicNewsArticle[] = MOCK_PUBLIC_NEWS
): PublicNewsArticle | null {
  const normalizedSlug = decodeURIComponent(slug).trim().toLowerCase();
  if (!normalizedSlug) return null;

  return (
    dataset.find(
      (item) =>
        item.slug.toLowerCase() === normalizedSlug || item.id.toLowerCase() === normalizedSlug
    ) ?? null
  );
}

export function getRelatedPublicNews(
  currentArticle: PublicNewsArticle,
  limit = 3,
  dataset: PublicNewsArticle[] = MOCK_PUBLIC_NEWS
): PublicNewsArticle[] {
  const candidates = sortByNewest(dataset).filter((item) => item.id !== currentArticle.id);

  const scored = candidates
    .map((item) => {
      let score = 0;
      if (item.category === currentArticle.category) score += 2;
      if (item.region === currentArticle.region) score += 2;
      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (
        new Date(b.item.publishedAt).getTime() - new Date(a.item.publishedAt).getTime()
      );
    });

  return scored.slice(0, limit).map((entry) => entry.item);
}
