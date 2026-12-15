"use server";

import { revalidatePath } from "next/cache";
import { agencyStatusActionSchema } from "@/lib/validations/admin.schema";
import { getAdminContext } from "@/services/admin/admin-session.service";
import { setAgencyStatus } from "@/services/admin/admin-agencies.service";
import type { ApiResponse } from "@/types/api.types";

export async function updateAgencyStatusAction(input: {
  agencyId: string;
  nextStatus: "verified" | "rejected" | "suspended";
  note?: string;
}): Promise<ApiResponse<{ nextStatus: string }>> {
  const admin = await getAdminContext();
  if (!admin) {
    return {
      success: false,
      message: "Sesi Super Admin tidak valid. Silakan masuk kembali.",
      error: { code: "UNAUTHORIZED" },
    };
  }

  const parsed = agencyStatusActionSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Input tidak valid.";
    return {
      success: false,
      message: firstIssue,
      error: { code: "VALIDATION_ERROR" },
    };
  }

  try {
    const result = await setAgencyStatus(
      parsed.data.agencyId,
      parsed.data.nextStatus,
      parsed.data.note
    );

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/government");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/agencies");
    revalidatePath("/admin/agencies/verification");
    revalidatePath(`/admin/agencies/${parsed.data.agencyId}`);

    const actionText =
      result.nextStatus === "verified"
        ? "berhasil diverifikasi"
        : result.nextStatus === "rejected"
          ? "ditolak"
          : "ditangguhkan";

    return {
      success: true,
      message: `Instansi ${result.agencyName} ${actionText}.`,
      data: { nextStatus: result.nextStatus },
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal memperbarui status instansi.",
      error: { code: "UPDATE_FAILED" },
    };
  }
}
