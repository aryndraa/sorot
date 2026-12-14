"use server";

import { revalidatePath } from "next/cache";
import {
  assignGovernmentRoleSchema,
  revokeGovernmentRoleSchema,
  userStatusActionSchema,
} from "@/lib/validations/admin.schema";
import { getAdminContext } from "@/services/admin/admin-session.service";
import {
  assignGovernmentRole,
  revokeGovernmentRole,
  setUserStatus,
} from "@/services/admin/admin-users.service";
import type { ApiResponse } from "@/types/api.types";

export async function updateUserStatusAction(input: {
  userId: string;
  nextStatus: "active" | "suspended";
  reason?: string;
}): Promise<ApiResponse<{ nextStatus: string }>> {
  const admin = await getAdminContext();
  if (!admin) {
    return {
      success: false,
      message: "Sesi Super Admin tidak valid.",
      error: { code: "UNAUTHORIZED" },
    };
  }

  const parsed = userStatusActionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Input tidak valid.",
      error: { code: "VALIDATION_ERROR" },
    };
  }

  try {
    const res = await setUserStatus(
      parsed.data.userId,
      admin.profile.id,
      parsed.data.nextStatus,
      parsed.data.reason
    );
    revalidatePath("/admin/users");
    revalidatePath(`/admin/users/${parsed.data.userId}`);
    revalidatePath("/admin/dashboard");
    return {
      success: true,
      message: `Akun ${res.fullName} berhasil ${parsed.data.nextStatus === "suspended" ? "ditangguhkan" : "diaktifkan"}.`,
      data: { nextStatus: parsed.data.nextStatus },
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal memperbarui status pengguna.",
      error: { code: "UPDATE_FAILED" },
    };
  }
}

export async function assignGovernmentRoleAction(input: {
  userId: string;
  agencyId: string;
}): Promise<ApiResponse<{ assigned: boolean }>> {
  const admin = await getAdminContext();
  if (!admin) {
    return {
      success: false,
      message: "Sesi Super Admin tidak valid.",
      error: { code: "UNAUTHORIZED" },
    };
  }

  const parsed = assignGovernmentRoleSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Input tidak valid.",
      error: { code: "VALIDATION_ERROR" },
    };
  }

  try {
    const res = await assignGovernmentRole(
      parsed.data.userId,
      admin.profile.id,
      parsed.data.agencyId
    );
    revalidatePath("/admin/users");
    revalidatePath(`/admin/users/${parsed.data.userId}`);
    revalidatePath("/admin/agencies");
    return {
      success: true,
      message: `${res.fullName} ditetapkan sebagai petugas ${res.agencyName}.`,
      data: { assigned: true },
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal menetapkan petugas instansi.",
      error: { code: "UPDATE_FAILED" },
    };
  }
}

export async function revokeGovernmentRoleAction(input: {
  userId: string;
}): Promise<ApiResponse<{ revoked: boolean }>> {
  const admin = await getAdminContext();
  if (!admin) {
    return {
      success: false,
      message: "Sesi Super Admin tidak valid.",
      error: { code: "UNAUTHORIZED" },
    };
  }

  const parsed = revokeGovernmentRoleSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Input tidak valid.",
      error: { code: "VALIDATION_ERROR" },
    };
  }

  try {
    const res = await revokeGovernmentRole(parsed.data.userId, admin.profile.id);
    revalidatePath("/admin/users");
    revalidatePath(`/admin/users/${parsed.data.userId}`);
    revalidatePath("/admin/agencies");
    return {
      success: true,
      message: `Peran petugas instansi untuk ${res.fullName} dicabut (kembali menjadi Warga).`,
      data: { revoked: true },
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal mencabut peran petugas.",
      error: { code: "UPDATE_FAILED" },
    };
  }
}
