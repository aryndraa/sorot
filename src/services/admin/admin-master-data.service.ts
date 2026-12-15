import { unstable_cache } from "next/cache";
import { SOROT_CACHE_TAGS, SOROT_CACHE_TTL } from "@/lib/cache/cache-tags";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logAdminActivity } from "@/services/admin/admin-activity.service";
import type { Database } from "@/types/database.types";

export type RegionType = Database["public"]["Enums"]["region_type"];

export interface AdminRegionItem {
  id: string;
  name: string;
  code: string;
  type: RegionType;
  parentId: string | null;
  parentName: string | null;
  projectCount: number;
}

export interface AdminCategoryItem {
  id: string;
  name: string;
  description: string | null;
  projectCount: number;
}

const listRegionsCached = unstable_cache(
  async (): Promise<AdminRegionItem[]> => {
    const supabase = createSupabasePublicClient();

    const [regionsRes, projectsRes] = await Promise.all([
      supabase
        .from("regions")
        .select("id, name, code, type, parent_id")
        .order("code", { ascending: true }),
      supabase.from("projects").select("region_id"),
    ]);

    if (regionsRes.error) {
      throw new Error("Gagal memuat data wilayah.");
    }

    const countMap = new Map<string, number>();
    for (const p of projectsRes.data ?? []) {
      countMap.set(p.region_id, (countMap.get(p.region_id) ?? 0) + 1);
    }

    const rows = regionsRes.data ?? [];
    const nameMap = new Map(rows.map((r) => [r.id, r.name]));

    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      code: r.code,
      type: r.type,
      parentId: r.parent_id,
      parentName: r.parent_id ? (nameMap.get(r.parent_id) ?? null) : null,
      projectCount: countMap.get(r.id) ?? 0,
    }));
  },
  ["admin-master-regions"],
  {
    revalidate: SOROT_CACHE_TTL.referenceSeconds,
    tags: [SOROT_CACHE_TAGS.regions, SOROT_CACHE_TAGS.projects],
  }
);

export async function listRegions(): Promise<AdminRegionItem[]> {
  return listRegionsCached();
}

export async function saveRegion(input: {
  id?: string;
  name: string;
  code: string;
  type: RegionType;
  parentId: string | null;
}): Promise<{ id: string; isEdit: boolean }> {
  const supabase = await createSupabaseServerClient();

  if (input.id) {
    const { error } = await supabase
      .from("regions")
      .update({
        name: input.name,
        code: input.code,
        type: input.type,
        parent_id: input.parentId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.id);

    if (error) {
      if (error.code === "23505") {
        throw new Error(`Kode wilayah "${input.code}" sudah digunakan.`);
      }
      throw new Error("Gagal memperbarui wilayah.");
    }

    await logAdminActivity("update_region", "region", input.id, {
      name: input.name,
      code: input.code,
      type: input.type,
    });
    return { id: input.id, isEdit: true };
  }

  const { data, error } = await supabase
    .from("regions")
    .insert({
      name: input.name,
      code: input.code,
      type: input.type,
      parent_id: input.parentId,
    })
    .select("id")
    .single();

  if (error || !data) {
    if (error?.code === "23505") {
      throw new Error(`Kode wilayah "${input.code}" sudah digunakan.`);
    }
    throw new Error("Gagal menambah wilayah baru.");
  }

  await logAdminActivity("create_region", "region", data.id, {
    name: input.name,
    code: input.code,
    type: input.type,
  });
  return { id: data.id, isEdit: false };
}

export async function deleteRegion(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { data: current } = await supabase
    .from("regions")
    .select("id, name")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("regions").delete().eq("id", id);
  if (error) {
    if (error.code === "23503") {
      const { count } = await supabase
        .from("projects")
        .select("id", { count: "exact", head: true })
        .eq("region_id", id);
      if ((count ?? 0) > 0) {
        throw new Error(`Tidak dapat dihapus karena masih digunakan oleh ${count} proyek.`);
      }
      throw new Error("Tidak dapat dihapus karena masih memiliki wilayah turunan atau relasi aktif.");
    }
    throw new Error("Gagal menghapus wilayah.");
  }

  await logAdminActivity("delete_region", "region", id, {
    name: current?.name ?? null,
  });
}

const listCategoriesCached = unstable_cache(
  async (): Promise<AdminCategoryItem[]> => {
    const supabase = createSupabasePublicClient();

    const [categoriesRes, projectsRes] = await Promise.all([
      supabase
        .from("project_categories")
        .select("id, name, description")
        .order("name", { ascending: true }),
      supabase.from("projects").select("category_id"),
    ]);

    if (categoriesRes.error) {
      throw new Error("Gagal memuat kategori proyek.");
    }

    const countMap = new Map<string, number>();
    for (const p of projectsRes.data ?? []) {
      countMap.set(p.category_id, (countMap.get(p.category_id) ?? 0) + 1);
    }

    return (categoriesRes.data ?? []).map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      projectCount: countMap.get(c.id) ?? 0,
    }));
  },
  ["admin-master-categories"],
  {
    revalidate: SOROT_CACHE_TTL.referenceSeconds,
    tags: [SOROT_CACHE_TAGS.categories, SOROT_CACHE_TAGS.projects],
  }
);

export async function listCategories(): Promise<AdminCategoryItem[]> {
  return listCategoriesCached();
}

export async function saveCategory(input: {
  id?: string;
  name: string;
  description: string;
}): Promise<{ id: string; isEdit: boolean }> {
  const supabase = await createSupabaseServerClient();

  if (input.id) {
    const { error } = await supabase
      .from("project_categories")
      .update({
        name: input.name,
        description: input.description || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.id);

    if (error) {
      if (error.code === "23505") {
        throw new Error(`Kategori "${input.name}" sudah ada.`);
      }
      throw new Error("Gagal memperbarui kategori proyek.");
    }

    await logAdminActivity("update_category", "project_category", input.id, {
      name: input.name,
    });
    return { id: input.id, isEdit: true };
  }

  const { data, error } = await supabase
    .from("project_categories")
    .insert({
      name: input.name,
      description: input.description || null,
    })
    .select("id")
    .single();

  if (error || !data) {
    if (error?.code === "23505") {
      throw new Error(`Kategori "${input.name}" sudah ada.`);
    }
    throw new Error("Gagal menambah kategori proyek.");
  }

  await logAdminActivity("create_category", "project_category", data.id, {
    name: input.name,
  });
  return { id: data.id, isEdit: false };
}

export async function deleteCategory(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { data: current } = await supabase
    .from("project_categories")
    .select("id, name")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("project_categories").delete().eq("id", id);
  if (error) {
    if (error.code === "23503") {
      const { count } = await supabase
        .from("projects")
        .select("id", { count: "exact", head: true })
        .eq("category_id", id);
      throw new Error(`Tidak dapat dihapus karena masih digunakan oleh ${count ?? 0} proyek.`);
    }
    throw new Error("Gagal menghapus kategori proyek.");
  }

  await logAdminActivity("delete_category", "project_category", id, {
    name: current?.name ?? null,
  });
}
