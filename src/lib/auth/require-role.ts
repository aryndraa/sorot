import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { USER_ROLES, type UserRole } from "@/lib/constants/roles";

/**
 * Resolves the safe destination path when an authenticated user does not have
 * the `citizen` role required for `/user/*` routes.
 * Never returns a `/user/*` path and never defaults to `citizen`.
 */
export function getNonCitizenFallbackPath(role: string | null | undefined): string {
  if (role === USER_ROLES.GOVERNMENT) {
    return "/government/dashboard";
  }

  if (role === USER_ROLES.ADMIN) {
    return "/admin/dashboard";
  }

  return "/";
}

export function getNonGovernmentFallbackPath(role: string | null | undefined): string {
  if (role === USER_ROLES.CITIZEN) {
    return "/user/dashboard";
  }

  if (role === USER_ROLES.ADMIN) {
    return "/admin/dashboard";
  }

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

/**
 * Server-side authorization guard for the Government Panel (`/government/*`).
 * Rejects unauthenticated visitors, non-government roles, suspended accounts,
 * and any request where the user's profile/role cannot be verified.
 */
export async function requireGovernmentAccess(
  nextPath = "/government/dashboard"
): Promise<{ userId: string; role: typeof USER_ROLES.GOVERNMENT; agencyId: string | null }> {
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
    .select("id, role, status, agency_id")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profileRow) {
    redirect("/");
  }

  if (profileRow.status === "suspended") {
    redirect("/login");
  }

  if (profileRow.role !== USER_ROLES.GOVERNMENT) {
    redirect(getNonGovernmentFallbackPath(profileRow.role));
  }

  return {
    userId: user.id,
    role: USER_ROLES.GOVERNMENT,
    agencyId: profileRow.agency_id,
  };
}

export interface ActiveNonGovernmentUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: "active" | "suspended";
}

export interface GovernmentGateState {
  isAuthorized: boolean;
  userId?: string;
  currentUser: ActiveNonGovernmentUser | null;
}

export async function getGovernmentGateState(): Promise<GovernmentGateState> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: userData, error: userError } = await supabase.auth.getUser();

    const userId = userData?.user?.id;
    if (userError || !userId) {
      return { isAuthorized: false, currentUser: null };
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, status")
      .eq("id", userId)
      .maybeSingle();

    if (profileError || !profile) {
      return { isAuthorized: false, currentUser: null };
    }

    if (profile.role !== USER_ROLES.GOVERNMENT || profile.status !== "active") {
      return {
        isAuthorized: false,
        currentUser: {
          id: profile.id,
          fullName: profile.full_name,
          email: profile.email,
          role: profile.role as UserRole,
          status: profile.status as "active" | "suspended",
        },
      };
    }

    return { isAuthorized: true, userId: profile.id, currentUser: null };
  } catch {
    return { isAuthorized: false, currentUser: null };
  }
}
