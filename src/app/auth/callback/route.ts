import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "@/lib/supabase/client";
import type { Database } from "@/types/database.types";

function getSafeNextPath(rawNext: string | null): string {
  if (!rawNext) return "/user/dashboard";
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return "/user/dashboard";
  }
  return trimmed;
}

function getPublicOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? "https";
  if (forwardedHost && process.env.NODE_ENV === "production") {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return new URL(request.url).origin;
}

function failureRedirect(origin: string, reason: string): NextResponse {
  return NextResponse.redirect(
    `${origin}/login?error=auth_callback_failed&reason=${encodeURIComponent(reason)}`
  );
}

function resolveDisplayNameFromAuthUser(user: {
  email?: string;
  user_metadata?: Record<string, unknown>;
}): string {
  const metaFullName =
    typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name.trim() : "";
  const metaName =
    typeof user.user_metadata?.name === "string" ? user.user_metadata.name.trim() : "";
  const emailPrefix = user.email?.split("@")[0]?.trim() || "";
  return metaFullName || metaName || emailPrefix || "Pengguna";
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const origin = getPublicOrigin(request);
  const code = searchParams.get("code");
  const requestedNext = getSafeNextPath(searchParams.get("next"));

  const providerError = searchParams.get("error");
  if (providerError) {
    console.warn(
      "[AuthCallback] OAuth provider error:",
      providerError,
      searchParams.get("error_description") ?? ""
    );
    return failureRedirect(origin, providerError === "access_denied" ? "denied" : "provider");
  }

  if (!code) {
    return failureRedirect(origin, "missing_code");
  }

  const pendingCookies: Array<{
    name: string;
    value: string;
    options: Parameters<NextResponse["cookies"]["set"]>[2];
  }> = [];

  try {
    const { url, publishableKey } = getSupabasePublicConfig();
    const supabase = createServerClient<Database>(url, publishableKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            pendingCookies.push({ name, value, options });
          });
        },
      },
    });

    const { data: exchangeData, error: exchangeError } =
      await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      console.warn("[AuthCallback] exchangeCodeForSession failed:", exchangeError.message);
      const lower = exchangeError.message.toLowerCase();
      return failureRedirect(
        origin,
        lower.includes("verifier") || lower.includes("pkce") ? "pkce" : "exchange"
      );
    }

    const authUser = exchangeData.user ?? (await supabase.auth.getUser()).data.user;
    if (!authUser) {
      console.warn("[AuthCallback] No authenticated user after code exchange");
      return failureRedirect(origin, "session");
    }

    const readProfile = () =>
      supabase
        .from("profiles")
        .select("id, role, status")
        .eq("id", authUser.id)
        .maybeSingle();

    let { data: profileRow, error: profileError } = await readProfile();

    // Self-heal when auth user exists without a profile row in `public.profiles`.
    if (!profileError && !profileRow) {
      const { data: ensured, error: ensureError } = await supabase.rpc("ensure_my_profile");
      if (ensured && !ensureError) {
        ({ data: profileRow, error: profileError } = await readProfile());
      } else if (authUser.email) {
        // Fallback direct insert (supported when `profiles_insert_own_citizen` policy is active).
        const { error: insertErr } = await supabase.from("profiles").insert({
          id: authUser.id,
          full_name: resolveDisplayNameFromAuthUser(authUser),
          email: authUser.email,
          role: "citizen",
          status: "active",
        });
        if (!insertErr) {
          ({ data: profileRow, error: profileError } = await readProfile());
        } else {
          console.warn("[AuthCallback] Fallback profile insert failed:", insertErr.message);
        }
      }
    }

    if (profileError || !profileRow) {
      console.warn(
        "[AuthCallback] Profile row unavailable after login:",
        profileError?.message ?? "profile missing"
      );
      return failureRedirect(origin, "profile");
    }

    if (profileRow.status === "suspended") {
      await supabase.auth.signOut();
      return failureRedirect(origin, "suspended");
    }

    let destination = requestedNext;
    if (requestedNext === "/user/dashboard" && profileRow.role !== "citizen") {
      destination =
        profileRow.role === "admin"
          ? "/admin/dashboard"
          : profileRow.role === "government"
            ? "/government/dashboard"
            : "/";
    }

    const response = NextResponse.redirect(`${origin}${destination}`);
    pendingCookies.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, options);
    });

    return response;
  } catch (err) {
    console.warn(
      "[AuthCallback] Unexpected failure:",
      err instanceof Error ? err.message : "unknown"
    );
    return failureRedirect(origin, "unexpected");
  }
}
