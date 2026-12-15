import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminGateState } from "@/services/admin/admin-session.service";
import {
  getAdminAiRiskOverview,
  processAdminProjectRiskBatch,
} from "@/services/admin/admin-ai-risk.service";

const postBodySchema = z.object({
  mode: z.enum(["queue", "initial", "single"]).default("queue"),
  projectId: z.string().uuid().optional(),
  limit: z.number().int().min(1).max(3).optional(),
});

export async function GET() {
  const { adminContext, currentUser } = await getAdminGateState();
  if (!adminContext) {
    if (!currentUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Sesi Anda telah berakhir atau belum login. Silakan masuk kembali sebagai Super Admin.",
          error: { code: "UNAUTHORIZED" },
        },
        { status: 401 }
      );
    }
    return NextResponse.json(
      {
        success: false,
        message: "Akses ditolak. Hanya Super Admin aktif yang dapat melihat analisis risiko AI.",
        error: { code: "FORBIDDEN" },
      },
      { status: 403 }
    );
  }

  try {
    const result = await getAdminAiRiskOverview();
    return NextResponse.json({
      success: true,
      message: "Data analisis risiko AI berhasil dimuat.",
      data: result.data,
      migrationMissing: result.migrationMissing ?? false,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal memuat data analisis risiko.";
    return NextResponse.json(
      {
        success: false,
        message: msg,
        error: { code: "AI_OVERVIEW_ERROR" },
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const { adminContext, currentUser } = await getAdminGateState();
  if (!adminContext) {
    if (!currentUser) {
      console.warn("[AI-Risk-API] Unauthenticated or expired session attempted POST");
      return NextResponse.json(
        {
          success: false,
          message: "Sesi Anda telah berakhir atau belum login. Silakan masuk kembali sebagai Super Admin.",
          error: { code: "UNAUTHORIZED" },
        },
        { status: 401 }
      );
    }
    console.warn("[AI-Risk-API] Non-admin user attempted POST:", currentUser.id, currentUser.role);
    return NextResponse.json(
      {
        success: false,
        message: "Akses ditolak. Hanya Super Admin aktif yang dapat menjalankan analisis AI.",
        error: { code: "FORBIDDEN" },
      },
      { status: 403 }
    );
  }

  let parsedBody: z.infer<typeof postBodySchema>;
  try {
    const raw = await request.json();
    parsedBody = postBodySchema.parse(raw);
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Payload permintaan analisis tidak valid.",
        error: { code: "VALIDATION_ERROR" },
      },
      { status: 400 }
    );
  }

  if (parsedBody.mode === "single" && !parsedBody.projectId) {
    return NextResponse.json(
      {
        success: false,
        message: "projectId wajib disertakan untuk mode single.",
        error: { code: "VALIDATION_ERROR" },
      },
      { status: 400 }
    );
  }

  console.info("[AI-Risk-API] Admin triggered risk analysis:", {
    adminId: adminContext.profile.id,
    mode: parsedBody.mode,
    projectId: parsedBody.projectId ?? null,
    limit: parsedBody.limit ?? null,
  });

  const batchOutcome = await processAdminProjectRiskBatch(parsedBody);
  const overview = await getAdminAiRiskOverview().catch(() => null);

  if (!batchOutcome.ok) {
    const statusCode = batchOutcome.rateLimited
      ? 429
      : batchOutcome.errorCode === "UNAUTHORIZED"
        ? 401
        : batchOutcome.errorCode === "FORBIDDEN"
          ? 403
          : batchOutcome.errorCode === "ALREADY_PROCESSING"
            ? 409
            : batchOutcome.errorCode === "MIGRATION_MISSING"
              ? 503
              : 400;

    return NextResponse.json(
      {
        success: false,
        message: batchOutcome.message,
        data: overview?.data ?? null,
        error: { code: batchOutcome.errorCode ?? "AI_PROCESS_FAILED" },
      },
      { status: statusCode }
    );
  }

  return NextResponse.json({
    success: true,
    message: batchOutcome.message,
    data: {
      processedCount: batchOutcome.processedCount,
      failedCount: batchOutcome.failedCount,
      overview: overview?.data ?? null,
    },
  });
}
