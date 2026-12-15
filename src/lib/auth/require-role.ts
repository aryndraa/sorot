import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { USER_ROLES } from "@/lib/constants/roles";

/**
 * Resolves the safe destination path when an authenticated user does not have
 * the `citizen` role required for `/user/*` routes.
 * Never returns a `/user/*` path and never defaults to `citizen`.
 */
export function getNonCitizenFallbackPath(role: string | null | undefined): string {
  if (role === USER_ROLES.GOVERNMENT) {
    return "/government/dashboard";
  }

  // `/admin/dashboard` is not implemented yet in `src/app/`, so fall back to `/`
  // rather than sending admins to a 404 or back to `/user/dashboard`.
  return "/";
}

/**
 * Server-side authorization guard for the Citizen/User Panel (`/user/*`).
 * Rejects unauthenticated visitors, non-citizen roles, suspended accounts,
 * and any request where the user's profile/role cannot be verified.
 */
export async function requireCitizenAccess(
  nextPath = "/user/dashboard"
): Promise<{ userId: string; role: typeof USER_ROLES.CITIZEN }> {
  let supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
  try {
    supabase = await createSupabaseServerClient();
  } catch {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const { data: profileRow, error: profileError } = await supabase
    .from("profiles")
    .select("id, role, status")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profileRow) {
    redirect("/");
  }

  if (profileRow.status === "suspended") {
    redirect("/login");
  }

  if (profileRow.role !== USER_ROLES.CITIZEN) {
    redirect(getNonCitizenFallbackPath(profileRow.role));
  }

  return {
    userId: user.id,
    role: USER_ROLES.CITIZEN,
  };
}
