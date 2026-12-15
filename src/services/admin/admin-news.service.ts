import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logAdminActivity } from "@/services/admin/admin-activity.service";
import type { NewsCategory, NewsRegion } from "@/services/public/news.types";

export interface AdminNewsItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: NewsCategory;
  region: NewsRegion;
  imageUrl: string;
  imageCaption: string;
  authorName: string;
  isFeatured: boolean;
  projectId: string | null;
  isPublished: boolean;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminNewsProjectOption {
  id: string;
  code: string;
  name: string;
}

function mapRow(n: {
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
  is_featured: boolean;
  project_id: string | null;
  is_published: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
}): AdminNewsItem {
  return {
    id: n.id,
    slug: n.slug,
    title: n.title,
    excerpt: n.excerpt,
    content: n.content,
    category: n.category as NewsCategory,
    region: n.region as NewsRegion,
    imageUrl: n.image_url,
    imageCaption: n.image_caption,
    authorName: n.author_name,
    isFeatured: n.is_featured,
    projectId: n.project_id,
    isPublished: n.is_published,
    publishedAt: n.published_at,
    createdAt: n.created_at,
    updatedAt: n.updated_at,
  };
}

export async function listNews(): Promise<AdminNewsItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("news")
    .select(
      "id, slug, title, excerpt, content, category, region, image_url, image_caption, author_name, is_featured, project_id, is_published, published_at, created_at, updated_at"
    )
    .order("published_at", { ascending: false });

  if (error) {
    throw new Error("Gagal memuat daftar berita.");
  }

  return (data ?? []).map(mapRow);
}

export async function getAdminNewsById(id: string): Promise<AdminNewsItem | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("news")
    .select(
      "id, slug, title, excerpt, content, category, region, image_url, image_caption, author_name, is_featured, project_id, is_published, published_at, created_at, updated_at"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error("Gagal memuat detail berita.");
  }
  return data ? mapRow(data) : null;
}

export async function listNewsProjectOptions(): Promise<AdminNewsProjectOption[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("projects")
    .select("id, code, name")
    .order("code", { ascending: true });
  return data ?? [];
}

export async function saveNews(input: {
  id?: string;
  title: string;
  slug: string;
  category: NewsCategory;
  region: NewsRegion;
  excerpt: string;
  content: string;
  imageUrl: string;
  imageCaption: string;
  authorName: string;
  isFeatured: boolean;
  projectId: string | null;
  isPublished: boolean;
}): Promise<{ id: string; isEdit: boolean }> {
  const supabase = await createSupabaseServerClient();

  if (input.isFeatured) {
    await supabase.from("news").update({ is_featured: false }).eq("is_featured", true);
  }

  const payload = {
    title: input.title,
    slug: input.slug,
    category: input.category,
    region: input.region,
    excerpt: input.excerpt,
    content: input.content,
    image_url: input.imageUrl,
    image_caption: input.imageCaption || input.title,
    author_name: input.authorName,
    source_url: `https://sorot.bali.go.id/news/${input.slug}`,
    is_featured: input.isFeatured,
    project_id: input.projectId || null,
    is_published: input.isPublished,
    updated_at: new Date().toISOString(),
  };

  if (input.id) {
    const { error } = await supabase.from("news").update(payload).eq("id", input.id);
    if (error) {
      if (error.code === "23505") {
        throw new Error(`Slug "${input.slug}" sudah digunakan berita lain.`);
      }
      throw new Error("Gagal memperbarui berita.");
    }

    await logAdminActivity("update_news", "news", input.id, {
      title: input.title,
      is_published: input.isPublished,
    });
    return { id: input.id, isEdit: true };
  }

  const { data, error } = await supabase
    .from("news")
    .insert({ ...payload, published_at: new Date().toISOString() })
    .select("id")
    .single();

  if (error || !data) {
    if (error?.code === "23505") {
      throw new Error(`Slug "${input.slug}" sudah digunakan berita lain.`);
    }
    throw new Error("Gagal menambah berita baru.");
  }

  await logAdminActivity("create_news", "news", data.id, {
    title: input.title,
    is_published: input.isPublished,
  });
  return { id: data.id, isEdit: false };
}

export async function toggleNewsPublish(id: string, isPublished: boolean): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("news")
    .update({ is_published: isPublished, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    throw new Error("Gagal mengubah status publikasi berita.");
  }

  await logAdminActivity("update_news", "news", id, { is_published: isPublished });
}

export async function deleteNews(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { data: current } = await supabase
    .from("news")
    .select("id, title")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("news").delete().eq("id", id);
  if (error) {
    throw new Error("Gagal menghapus berita.");
  }

  await logAdminActivity("delete_news", "news", id, { title: current?.title ?? null });
}
