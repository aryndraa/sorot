import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { invalidateSorotCache } from "@/lib/cache/cache-tags";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const revalidateSchema = z.discriminatedUnion("event", [
  z.object({
    event: z.literal("project_mutation"),
    projectCode: z.string().trim().min(1).max(120).optional(),
  }),
  z.object({
    event: z.literal("news_mutation"),
    slug: z.string().trim().min(1).max(200).optional(),
  }),
  z.object({ event: z.literal("category_mutation") }),
  z.object({ event: z.literal("region_mutation") }),
  z.object({
    event: z.literal("agency_mutation"),
    agencyId: z.string().trim().min(1).max(120).optional(),
  }),
  z.object({
    event: z.literal("feedback_mutation"),
    projectCode: z.string().trim().min(1).max(120).optional(),
  }),
  z.object({
    event: z.literal("report_mutation"),
    projectCode: z.string().trim().min(1).max(120).optional(),
  }),
]);

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Payload JSON tidak valid.",
        error: { code: "INVALID_JSON" },
      },
      { status: 400 }
    );
  }

  const parsed = revalidateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Parameter invalidasi cache tidak valid.",
        error: { code: "VALIDATION_ERROR" },
      },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data: userData, error: authError } = await supabase.auth.getUser();
  if (authError || !userData.user) {
    return NextResponse.json(
      {
        success: false,
        message: "Autentikasi diperlukan untuk memperbarui cache.",
        error: { code: "UNAUTHORIZED" },
      },
      { status: 401 }
    );
  }

  const { data: profile, error: profileErr } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .single();

  if (profileErr || !profile) {
    return NextResponse.json(
      {
        success: false,
        message: "Profil pengguna tidak ditemukan.",
        error: { code: "FORBIDDEN" },
      },
      { status: 403 }
    );
  }

  const role = profile.role;
  const event = parsed.data.event;

  const isAllowed =
    role === "admin" ||
    (role === "government" &&
      (event === "project_mutation" ||
        event === "agency_mutation" ||
        event === "feedback_mutation" ||
        event === "report_mutation")) ||
    (role === "citizen" &&
      (event === "feedback_mutation" || event === "report_mutation"));

  if (!isAllowed) {
    return NextResponse.json(
      {
        success: false,
        message: "Anda tidak memiliki izin untuk menginvalidasi cache ini.",
        error: { code: "FORBIDDEN" },
      },
      { status: 403 }
    );
  }

  invalidateSorotCache(parsed.data);

  return NextResponse.json({
    success: true,
    message: "Cache berhasil diperbarui.",
    data: { invalidated: true, event },
  });
}
