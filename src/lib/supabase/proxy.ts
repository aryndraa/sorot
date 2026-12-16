import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicConfig } from "@/lib/supabase/client";
import { USER_ROLES } from "@/lib/constants/roles";
import type { Database } from "@/types/database.types";

function isUserPanelPath(pathname: string): boolean {
  return pathname === "/user" || pathname.startsWith("/user/");
}

function createRedirectWithCookies(
  request: NextRequest,
  supabaseResponse: NextResponse,
  pathname: string,
  search = ""
): NextResponse {
  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = pathname;
  redirectUrl.search = search;

  const redirectResponse = NextResponse.redirect(redirectUrl);
  supabaseResponse.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });
  return redirectResponse;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const { pathname, search } = request.nextUrl;
  const requiresCitizen = isUserPanelPath(pathname);

  let config: { url: string; publishableKey: string };
  try {
    config = getSupabasePublicConfig();
  } catch {
    if (requiresCitizen) {
      const nextTarget = `${pathname}${search}`;
      return createRedirectWithCookies(
        request,
        supabaseResponse,
        "/login",
        `?next=${encodeURIComponent(nextTarget)}`
      );
    }
    // Graceful guard: keep public & demo routes working when Supabase env vars are absent.
    return supabaseResponse;
  }

  const supabase = createServerClient<Database>(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        supabaseResponse = NextResponse.next({
          request,
        });

        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });

        if (headers) {
          Object.entries(headers).forEach(([key, value]) => {
            supabaseResponse.headers.set(key, value);
          });
        }
      },
    },
  });

  if (requiresCitizen) {
    // Verify authenticated user & role from profiles before allowing access to `/user/*`.
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      const nextTarget = `${pathname}${search}`;
      return createRedirectWithCookies(
        request,
        supabaseResponse,
        "/login",
        `?next=${encodeURIComponent(nextTarget)}`
      );
    }

    const { data: profileRow, error: profileError } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profileRow) {
      return createRedirectWithCookies(request, supabaseResponse, "/");
    }

    if (profileRow.status === "suspended") {
      return createRedirectWithCookies(request, supabaseResponse, "/login");
    }

    if (profileRow.role !== USER_ROLES.CITIZEN) {
      const destination =
        profileRow.role === USER_ROLES.GOVERNMENT
          ? "/government/dashboard"
          : profileRow.role === USER_ROLES.ADMIN
            ? "/admin/dashboard"
            : "/";
      return createRedirectWithCookies(request, supabaseResponse, destination);
    }

    return supabaseResponse;
  }

  // Refresh & validate JWT claims securely on every matched request (never use getSession on server).
  await supabase.auth.getClaims();

  return supabaseResponse;
}
