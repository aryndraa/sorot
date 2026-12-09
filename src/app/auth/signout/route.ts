import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getClaims();

    if (data?.claims) {
      await supabase.auth.signOut();
    }
  } catch {
    // Keep signout resilient if Supabase config is unavailable.
  }

  revalidatePath("/", "layout");
  return NextResponse.redirect(new URL("/", request.url), {
    status: 302,
  });
}
