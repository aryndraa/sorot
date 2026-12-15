import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { UserProfileView } from "@/components/user/user-profile-view";
import type { UserProfileSummary } from "@/types/report.types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil Saya — SOROT",
  description: "Kelola informasi pribadi dan keamanan akun warga Anda di platform SOROT.",
};

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "W";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export default async function UserProfilePage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login?next=/user/profile");
  }

  const { data: profileRow, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("[UserProfilePage] Failed to query profiles:", profileError.message);
  }

  const displayName =
    profileRow?.full_name?.trim() ||
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "") ||
    user.email?.split("@")[0] ||
    "Warga Bali";

  const initialProfile: UserProfileSummary = {
    name: displayName,
    email: profileRow?.email ?? user.email ?? "",
    region: "Provinsi Bali",
    initials: computeInitials(displayName),
    joinedAt: profileRow?.created_at ?? user.created_at,
  };

  return (
    <UserProfileView
      initialProfile={initialProfile}
      role={profileRow?.role ?? null}
      loadError={profileError ? "Gagal memuat data profil Anda dari database." : null}
    />
  );
}
