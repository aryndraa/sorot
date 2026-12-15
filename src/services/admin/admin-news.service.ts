import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logAdminActivity } from "@/services/admin/admin-activity.service";

export interface AdminNewsItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  imageUrl: string;
  authorName: string;
  isPublished: boolean;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

export async function listNews(): Promise<AdminNewsItem[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("news")
    .select(
      "id, slug, title, excerpt, content, category, image_url, author_name, is_published, published_at, created_at, updated_at"
    )
    .order("published_at", { ascending: false });

  if (error) {
    throw new Error("Gagal memuat daftar berita.");
  }

  return (data ?? []).map((n) => ({
    id: n.id,
    slug: n.slug,
    title: n.title,
    excerpt: n.excerpt,
    content: n.content,
    category: n.category,
    imageUrl: n.image_url,
    authorName: n.author_name,
    isPublished: n.is_published,
    publishedAt: n.published_at,
    createdAt: n.created_at,
    updatedAt: n.updated_at,
  }));
}

export async function saveNews(input: {
  id?: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  authorName: string;
  isPublished: boolean;
}): Promise<{ id: string; isEdit: boolean }> {
  const supabase = await createSupabaseServerClient();

  if (input.id) {
    const { error } = await supabase
      .from("news")
      .update({
        title: input.title,
        slug: input.slug,
        category: input.category,
        excerpt: input.excerpt,
        content: input.content,
        image_url: input.imageUrl,
        author_name: input.authorName,
        is_published: input.isPublished,
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.id);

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
    .insert({
      title: input.title,
      slug: input.slug,
      category: input.category,
      excerpt: input.excerpt,
      content: input.content,
      image_url: input.imageUrl,
      author_name: input.authorName,
      is_published: input.isPublished,
      published_at: new Date().toISOString(),
    })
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
    .update({
      is_published: isPublished,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    throw new Error("Gagal mengubah status publikasi berita.");
  }

  await logAdminActivity("update_news", "news", id, {
    is_published: isPublished,
  });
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

  await logAdminActivity("delete_news", "news", id, {
    title: current?.title ?? null,
  });
}
