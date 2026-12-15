"use server";

import { revalidatePath } from "next/cache";
import { newsFormSchema } from "@/lib/validations/news.schema";
import { getAdminContext } from "@/services/admin/admin-session.service";
import { deleteNews, saveNews, toggleNewsPublish } from "@/services/admin/admin-news.service";
import type { ApiResponse } from "@/types/api.types";

export async function saveNewsAction(input: {
  id?: string;
  title: string;
  slug: string;
  category: string;
  region: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  imageCaption?: string;
  authorName: string;
  isFeatured?: boolean;
  projectId?: string | null;
  isPublished: boolean;
}): Promise<ApiResponse<{ id: string }>> {
  const admin = await getAdminContext();
  if (!admin) {
    return {
      success: false,
      message: "Sesi Super Admin tidak valid.",
      error: { code: "UNAUTHORIZED" },
    };
  }

  const parsed = newsFormSchema.safeParse({
    ...input,
    projectId: input.projectId || null,
  });
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Input berita tidak valid.",
      error: { code: "VALIDATION_ERROR" },
    };
  }

  try {
    const res = await saveNews({
      ...parsed.data,
      projectId: parsed.data.projectId ?? null,
    });
    revalidatePath("/admin/news");
    revalidatePath("/news");
    revalidatePath("/");
    return {
      success: true,
      message: res.isEdit ? "Berita berhasil diperbarui." : "Berita baru berhasil ditambahkan.",
      data: { id: res.id },
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal menyimpan berita.",
      error: { code: "SAVE_FAILED" },
    };
  }
}

export async function toggleNewsPublishAction(
  id: string,
  isPublished: boolean
): Promise<ApiResponse<{ isPublished: boolean }>> {
  const admin = await getAdminContext();
  if (!admin) {
    return {
      success: false,
      message: "Sesi Super Admin tidak valid.",
      error: { code: "UNAUTHORIZED" },
    };
  }

  try {
    await toggleNewsPublish(id, isPublished);
    revalidatePath("/admin/news");
    revalidatePath("/news");
    revalidatePath("/");
    return {
      success: true,
      message: isPublished ? "Berita dipublikasikan." : "Berita disimpan sebagai draf.",
      data: { isPublished },
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal mengubah status publikasi.",
      error: { code: "UPDATE_FAILED" },
    };
  }
}

export async function deleteNewsAction(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
  const admin = await getAdminContext();
  if (!admin) {
    return {
      success: false,
      message: "Sesi Super Admin tidak valid.",
      error: { code: "UNAUTHORIZED" },
    };
  }

  try {
    await deleteNews(id);
    revalidatePath("/admin/news");
    revalidatePath("/news");
    revalidatePath("/");
    return {
      success: true,
      message: "Berita berhasil dihapus.",
      data: { deleted: true },
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal menghapus berita.",
      error: { code: "DELETE_FAILED" },
    };
  }
}
