import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  NEWS_CATEGORIES,
  NEWS_REGIONS,
  type NewsCategory,
  type NewsRegion,
  type PublicNewsArticle,
} from "@/services/public/news.types";

function toValidCategory(value: string): NewsCategory {
  return (NEWS_CATEGORIES as readonly string[]).includes(value)
    ? (value as NewsCategory)
    : "Infrastruktur";
}

function toValidRegion(value: string): NewsRegion {
  return (NEWS_REGIONS as readonly string[]).includes(value)
    ? (value as NewsRegion)
    : "Denpasar";
}

function mapNewsRow(row: {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  region: string;
  image_url: string;
  image_caption: string;
  author_name: string;
  source_url: string;
  is_featured: boolean;
  published_at: string;
}): PublicNewsArticle {
  const paragraphs = row.content
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.excerpt,
    bodyParagraphs: paragraphs.length > 0 ? paragraphs : [row.excerpt],
    markdownContent: row.content,
    category: toValidCategory(row.category),
    region: toValidRegion(row.region),
    sourceName: row.author_name || "Redaksi SOROT Bali",
    sourceUrl: row.source_url || `https://sorot.bali.go.id/news/${row.slug}`,
    publishedAt: row.published_at,
    image: row.image_url || "/assets/images/hero-bali-infra.jpg",
    imageCaption: row.image_caption || row.title,
    isFeatured: Boolean(row.is_featured),
    isSimulated: false,
  };
}

export async function fetchPublicNewsFromSupabase(): Promise<PublicNewsArticle[]> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("news")
      .select(
        "id, slug, title, excerpt, content, category, region, image_url, image_caption, author_name, source_url, is_featured, published_at"
      )
      .eq("is_published", true)
      .order("published_at", { ascending: false });

    if (error || !data) {
      return [];
    }
    return data.map(mapNewsRow);
  } catch {
    return [];
  }
}

export async function fetchPublicNewsBySlugFromSupabase(
  slug: string
): Promise<PublicNewsArticle | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("news")
      .select(
        "id, slug, title, excerpt, content, category, region, image_url, image_caption, author_name, source_url, is_featured, published_at"
      )
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error || !data) {
      return null;
    }
    return mapNewsRow(data);
  } catch {
    return null;
  }
}

export async function fetchRelatedPublicNewsFromSupabase(
  current: PublicNewsArticle,
  limit = 3
): Promise<PublicNewsArticle[]> {
  const all = await fetchPublicNewsFromSupabase();
  const others = all.filter((item) => item.id !== current.id);
  const scored = others.sort((a, b) => {
    const scoreA = (a.region === current.region ? 2 : 0) + (a.category === current.category ? 1 : 0);
    const scoreB = (b.region === current.region ? 2 : 0) + (b.category === current.category ? 1 : 0);
    if (scoreB !== scoreA) return scoreB - scoreA;
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });
  return scored.slice(0, limit);
}
