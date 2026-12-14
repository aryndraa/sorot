"use server";

import { revalidatePath } from "next/cache";
import { categoryFormSchema, regionFormSchema } from "@/lib/validations/admin.schema";
import { getAdminContext } from "@/services/admin/admin-session.service";
import {
  deleteCategory,
  deleteRegion,
  saveCategory,
  saveRegion,
} from "@/services/admin/admin-master-data.service";
import type { ApiResponse } from "@/types/api.types";

export async function saveRegionAction(input: {
  id?: string;
  name: string;
  code: string;
  type: "province" | "regency" | "city" | "district" | "village";
  parentId?: string | null;
}): Promise<ApiResponse<{ id: string }>> {
  const admin = await getAdminContext();
  if (!admin) {
    return {
      success: false,
      message: "Sesi Super Admin tidak valid.",
      error: { code: "UNAUTHORIZED" },
    };
  }

  const parsed = regionFormSchema.safeParse({
    ...input,
    parentId: input.parentId || null,
  });
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Input wilayah tidak valid.",
      error: { code: "VALIDATION_ERROR" },
    };
  }

  try {
    const res = await saveRegion({
      id: parsed.data.id,
      name: parsed.data.name,
      code: parsed.data.code,
      type: parsed.data.type,
      parentId: parsed.data.parentId ?? null,
    });
    revalidatePath("/admin/regions");
    revalidatePath("/projects");
    revalidatePath("/government/projects");
    return {
      success: true,
      message: res.isEdit ? "Data wilayah berhasil diperbarui." : "Wilayah baru berhasil ditambahkan.",
      data: { id: res.id },
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal menyimpan wilayah.",
      error: { code: "SAVE_FAILED" },
    };
  }
}

export async function deleteRegionAction(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
  const admin = await getAdminContext();
  if (!admin) {
    return {
      success: false,
      message: "Sesi Super Admin tidak valid.",
      error: { code: "UNAUTHORIZED" },
    };
  }

  try {
    await deleteRegion(id);
    revalidatePath("/admin/regions");
    revalidatePath("/projects");
    revalidatePath("/government/projects");
    return {
      success: true,
      message: "Wilayah berhasil dihapus.",
      data: { deleted: true },
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal menghapus wilayah.",
      error: { code: "DELETE_FAILED" },
    };
  }
}

export async function saveCategoryAction(input: {
  id?: string;
  name: string;
  description?: string;
}): Promise<ApiResponse<{ id: string }>> {
  const admin = await getAdminContext();
  if (!admin) {
    return {
      success: false,
      message: "Sesi Super Admin tidak valid.",
      error: { code: "UNAUTHORIZED" },
    };
  }

  const parsed = categoryFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Input kategori tidak valid.",
      error: { code: "VALIDATION_ERROR" },
    };
  }

  try {
    const res = await saveCategory(parsed.data);
    revalidatePath("/admin/categories");
    revalidatePath("/projects");
    revalidatePath("/government/projects");
    return {
      success: true,
      message: res.isEdit ? "Kategori proyek diperbarui." : "Kategori proyek baru ditambahkan.",
      data: { id: res.id },
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal menyimpan kategori.",
      error: { code: "SAVE_FAILED" },
    };
  }
}

export async function deleteCategoryAction(id: string): Promise<ApiResponse<{ deleted: boolean }>> {
  const admin = await getAdminContext();
  if (!admin) {
    return {
      success: false,
      message: "Sesi Super Admin tidak valid.",
      error: { code: "UNAUTHORIZED" },
    };
  }

  try {
    await deleteCategory(id);
    revalidatePath("/admin/categories");
    revalidatePath("/projects");
    revalidatePath("/government/projects");
    return {
      success: true,
      message: "Kategori proyek berhasil dihapus.",
      data: { deleted: true },
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal menghapus kategori.",
      error: { code: "DELETE_FAILED" },
    };
  }
}
