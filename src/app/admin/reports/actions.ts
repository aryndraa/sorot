"use server";

import { revalidatePath } from "next/cache";
import {
  deleteFeedbackActionSchema,
  reportModerationActionSchema,
} from "@/lib/validations/admin.schema";
import { getAdminContext } from "@/services/admin/admin-session.service";
import { deleteFeedback, moderateReport } from "@/services/admin/admin-reports.service";
import { REPORT_MODERATION_LABELS } from "@/lib/constants/report-status";
import type { ApiResponse } from "@/types/api.types";

export async function moderateReportAction(input: {
  reportId: string;
  nextModeration: "pending" | "approved" | "flagged" | "hidden";
  note?: string;
}): Promise<ApiResponse<{ nextModeration: string }>> {
  const admin = await getAdminContext();
  if (!admin) {
    return {
      success: false,
      message: "Sesi Super Admin tidak valid. Silakan masuk kembali.",
      error: { code: "UNAUTHORIZED" },
    };
  }

  const parsed = reportModerationActionSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Input tidak valid.";
    return {
      success: false,
      message: firstIssue,
      error: { code: "VALIDATION_ERROR" },
    };
  }

  try {
    const result = await moderateReport(
      parsed.data.reportId,
      parsed.data.nextModeration,
      parsed.data.note
    );

    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/reports");
    revalidatePath(`/admin/reports/${parsed.data.reportId}`);
    revalidatePath("/government/reports");

    return {
      success: true,
      message: `Status moderasi laporan diubah menjadi ${REPORT_MODERATION_LABELS[result.nextModeration]}.`,
      data: { nextModeration: result.nextModeration },
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal memoderasi laporan.",
      error: { code: "UPDATE_FAILED" },
    };
  }
}

export async function deleteFeedbackAction(input: {
  feedbackId: string;
  reason: string;
}): Promise<ApiResponse<{ deleted: boolean }>> {
  const admin = await getAdminContext();
  if (!admin) {
    return {
      success: false,
      message: "Sesi Super Admin tidak valid. Silakan masuk kembali.",
      error: { code: "UNAUTHORIZED" },
    };
  }

  const parsed = deleteFeedbackActionSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Alasan penghapusan wajib diisi.";
    return {
      success: false,
      message: firstIssue,
      error: { code: "VALIDATION_ERROR" },
    };
  }

  try {
    await deleteFeedback(parsed.data.feedbackId, parsed.data.reason);

    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/reports");
    revalidatePath("/government/feedbacks");
    revalidatePath("/projects");

    return {
      success: true,
      message: "Masukan warga berhasil dihapus dan dicatat ke log aktivitas.",
      data: { deleted: true },
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Gagal menghapus masukan warga.",
      error: { code: "DELETE_FAILED" },
    };
  }
}
