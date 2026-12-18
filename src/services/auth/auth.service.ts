import {
  createSupabaseBrowserClient,
  getSupabasePublicConfig,
} from "@/lib/supabase/client";
import type { Database } from "@/types/database.types";

export type UserRole = Database["public"]["Tables"]["profiles"]["Row"]["role"];
export type UserStatus = Database["public"]["Tables"]["profiles"]["Row"]["status"];

export interface CitizenProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  agencyId: string | null;
}

export interface AuthActionResult<T = undefined> {
  success: boolean;
  message: string;
  data?: T;
  errorCode?: string;
}

export function hasSupabasePublicConfig(): boolean {
  try {
    getSupabasePublicConfig();
    return true;
  } catch {
    return false;
  }
}

export function sanitizeRedirectPath(rawPath?: string | null, fallback = "/"): string {
  if (!rawPath) return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  return trimmed;
}

export function translateAuthError(rawMessage?: string): string {
  if (!rawMessage) {
    return "Terjadi kendala saat memproses autentikasi. Silakan coba kembali.";
  }

  const normalized = rawMessage.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "Email atau kata sandi tidak sesuai. Periksa kembali kredensial Anda.";
  }
  if (normalized.includes("user already registered") || normalized.includes("already been registered")) {
    return "Alamat email ini sudah terdaftar. Silakan masuk atau gunakan fitur lupa kata sandi.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Alamat email Anda belum dikonfirmasi. Silakan periksa kotak masuk atau folder spam email Anda.";
  }
  if (
    normalized.includes("rate limit") ||
    normalized.includes("too many requests") ||
    normalized.includes("over_email_send_rate_limit")
  ) {
    return "Terlalu banyak permintaan dalam waktu singkat. Mohon tunggu beberapa saat lalu coba kembali.";
  }
  if (normalized.includes("provider is not enabled") || normalized.includes("unsupported provider")) {
    return "Masuk dengan Google belum diaktifkan pada konfigurasi Supabase. Silakan masuk menggunakan email dan kata sandi.";
  }
  if (normalized.includes("new password should be different") || normalized.includes("same_password")) {
    return "Kata sandi baru harus berbeda dari kata sandi sebelumnya.";
  }
  if (normalized.includes("auth session missing")) {
    return "Tautan pemulihan tidak valid atau sudah kedaluwarsa. Silakan ajukan tautan pemulihan baru.";
  }
  if (normalized.includes("password")) {
    return "Kata sandi belum memenuhi syarat keamanan. Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.";
  }

  return "Autentikasi gagal diproses. Pastikan koneksi stabil lalu coba beberapa saat lagi.";
}

export async function signUpCitizen(params: {
  fullName: string;
  email: string;
  password: string;
}): Promise<AuthActionResult<{ needsEmailConfirmation: boolean }>> {
  if (!hasSupabasePublicConfig()) {
    return {
      success: false,
      message: "Konfigurasi autentikasi Supabase belum tersedia pada lingkungan ini.",
      errorCode: "SUPABASE_NOT_CONFIGURED",
    };
  }

  try {
    const supabase = createSupabaseBrowserClient();
    const emailRedirectTo =
      typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : undefined;

    const { data, error } = await supabase.auth.signUp({
      email: params.email.trim(),
      password: params.password,
      options: {
        data: {
          full_name: params.fullName.trim(),
        },
        emailRedirectTo,
      },
    });

    if (error) {
      return {
        success: false,
        message: translateAuthError(error.message),
        errorCode: error.code,
      };
    }

    // Supabase returns empty identities array when email already exists (with confirmation enabled)
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return {
        success: false,
        message:
          "Alamat email ini sudah terdaftar. Silakan masuk atau pulihkan kata sandi Anda.",
        errorCode: "USER_ALREADY_REGISTERED",
      };
    }

    const needsEmailConfirmation = !data.session;

    return {
      success: true,
      message: needsEmailConfirmation
        ? "Pendaftaran berhasil. Silakan periksa kotak masuk atau folder spam email Anda untuk mengonfirmasi akun."
        : "Akun warga berhasil dibuat dan langsung aktif. Mengarahkan ke beranda...",
      data: { needsEmailConfirmation },
    };
  } catch {
    return {
      success: false,
      message: "Gagal terhubung ke layanan autentikasi. Silakan coba kembali.",
      errorCode: "NETWORK_ERROR",
    };
  }
}

export async function signInWithEmail(params: {
  email: string;
  password: string;
}): Promise<AuthActionResult<{ profile: CitizenProfile }>> {
  if (!hasSupabasePublicConfig()) {
    return {
      success: false,
      message: "Konfigurasi autentikasi Supabase belum tersedia pada lingkungan ini.",
      errorCode: "SUPABASE_NOT_CONFIGURED",
    };
  }

  try {
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: params.email.trim(),
      password: params.password,
    });

    if (error || !data.user) {
      return {
        success: false,
        message: translateAuthError(error?.message),
        errorCode: error?.code ?? "INVALID_CREDENTIALS",
      };
    }

    const { data: profileRow } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, status, agency_id")
      .eq("id", data.user.id)
      .maybeSingle();

    const profile: CitizenProfile = {
      id: profileRow?.id ?? data.user.id,
      fullName:
        profileRow?.full_name ??
        (typeof data.user.user_metadata?.full_name === "string"
          ? data.user.user_metadata.full_name
          : data.user.email?.split("@")[0] ?? "Warga Bali"),
      email: profileRow?.email ?? data.user.email ?? params.email.trim(),
      role: profileRow?.role ?? "citizen",
      status: profileRow?.status ?? "active",
      agencyId: profileRow?.agency_id ?? null,
    };

    if (profile.status === "suspended") {
      await supabase.auth.signOut();
      return {
        success: false,
        message:
          "Akun Anda saat ini ditangguhkan oleh pengelola platform. Silakan hubungi administrator SOROT.",
        errorCode: "ACCOUNT_SUSPENDED",
      };
    }

    return {
      success: true,
      message: `Selamat datang kembali, ${profile.fullName}.`,
      data: { profile },
    };
  } catch {
    return {
      success: false,
      message: "Gagal terhubung ke layanan autentikasi. Silakan coba kembali.",
      errorCode: "NETWORK_ERROR",
    };
  }
}

export async function signInWithGoogle(nextPath?: string): Promise<AuthActionResult> {
  if (!hasSupabasePublicConfig()) {
    return {
      success: false,
      message: "Konfigurasi autentikasi Supabase belum tersedia pada lingkungan ini.",
      errorCode: "SUPABASE_NOT_CONFIGURED",
    };
  }

  try {
    const { url, publishableKey } = getSupabasePublicConfig();

    // Pre-check public auth settings so users never land on a raw JSON 400 page if Google OAuth is disabled.
    try {
      const settingsRes = await fetch(`${url}/auth/v1/settings`, {
        headers: { apikey: publishableKey },
        cache: "no-store",
      });
      if (settingsRes.ok) {
        const settings = (await settingsRes.json()) as {
          external?: { google?: boolean };
        };
        if (settings.external && settings.external.google === false) {
          return {
            success: false,
            message:
              "Masuk dengan Google belum diaktifkan di Supabase Dashboard. Aktifkan provider Google terlebih dahulu atau masuk menggunakan email dan kata sandi.",
            errorCode: "PROVIDER_NOT_ENABLED",
          };
        }
      }
    } catch {
      // If pre-check fails due to network/CORS, continue to standard OAuth flow.
    }

    const supabase = createSupabaseBrowserClient();
    const safeNext = sanitizeRedirectPath(nextPath, "/user/dashboard");
    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`
        : undefined;

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
      },
    });

    if (error) {
      return {
        success: false,
        message: translateAuthError(error.message),
        errorCode: error.code,
      };
    }

    return {
      success: true,
      message: "Mengarahkan ke halaman autentikasi Google...",
    };
  } catch {
    return {
      success: false,
      message: "Gagal memulai autentikasi Google. Silakan coba kembali.",
      errorCode: "NETWORK_ERROR",
    };
  }
}

export async function requestPasswordReset(email: string): Promise<AuthActionResult> {
  if (!hasSupabasePublicConfig()) {
    return {
      success: false,
      message: "Konfigurasi autentikasi Supabase belum tersedia pada lingkungan ini.",
      errorCode: "SUPABASE_NOT_CONFIGURED",
    };
  }

  try {
    const supabase = createSupabaseBrowserClient();
    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/auth/callback?next=/reset-password`
        : undefined;

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    });

    if (error) {
      return {
        success: false,
        message: translateAuthError(error.message),
        errorCode: error.code,
      };
    }

    return {
      success: true,
      message:
        "Tautan pengaturan ulang kata sandi telah dikirim. Silakan periksa kotak masuk atau folder spam email Anda.",
    };
  } catch {
    return {
      success: false,
      message: "Gagal mengirim tautan pemulihan kata sandi. Silakan coba kembali.",
      errorCode: "NETWORK_ERROR",
    };
  }
}

export async function updatePassword(newPassword: string): Promise<AuthActionResult> {
  if (!hasSupabasePublicConfig()) {
    return {
      success: false,
      message: "Konfigurasi autentikasi Supabase belum tersedia pada lingkungan ini.",
      errorCode: "SUPABASE_NOT_CONFIGURED",
    };
  }

  try {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      return {
        success: false,
        message: translateAuthError(error.message),
        errorCode: error.code,
      };
    }

    return {
      success: true,
      message: "Kata sandi baru Anda berhasil disimpan. Mengarahkan ke beranda...",
    };
  } catch {
    return {
      success: false,
      message: "Gagal memperbarui kata sandi. Silakan coba kembali.",
      errorCode: "NETWORK_ERROR",
    };
  }
}

export async function signOutUser(): Promise<AuthActionResult> {
  if (!hasSupabasePublicConfig()) {
    return { success: true, message: "Anda telah keluar." };
  }

  try {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      return {
        success: false,
        message: translateAuthError(error.message),
        errorCode: error.code,
      };
    }

    return {
      success: true,
      message: "Anda telah keluar dari akun SOROT.",
    };
  } catch {
    return {
      success: false,
      message: "Gagal keluar dari akun. Silakan muat ulang halaman.",
      errorCode: "NETWORK_ERROR",
    };
  }
}

export async function getCurrentCitizenProfile(): Promise<CitizenProfile | null> {
  if (!hasSupabasePublicConfig()) {
    return null;
  }

  try {
    const supabase = createSupabaseBrowserClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return null;
    }

    const readProfileRow = () =>
      supabase
        .from("profiles")
        .select("id, full_name, email, role, status, agency_id")
        .eq("id", user.id)
        .maybeSingle();

    let { data: profileRow, error: profileError } = await readProfileRow();

    if (!profileError && !profileRow) {
      const { data: ensured } = await supabase.rpc("ensure_my_profile");
      if (ensured) {
        ({ data: profileRow, error: profileError } = await readProfileRow());
      }
    }

    if (profileError || !profileRow) {
      return null;
    }

    if (profileRow.status === "suspended") {
      await supabase.auth.signOut();
      return null;
    }

    const resolvedFullName =
      profileRow.full_name?.trim() ||
      (typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name.trim()
        : "") ||
      user.email?.split("@")[0] ||
      "Pengguna";

    return {
      id: profileRow.id,
      fullName: resolvedFullName,
      email: profileRow.email?.trim() || user.email || "",
      role: profileRow.role,
      status: profileRow.status,
      agencyId: profileRow.agency_id ?? null,
    };
  } catch {
    return null;
  }
}

export function subscribeToAuthChanges(onAuthChange: () => void): () => void {
  if (!hasSupabasePublicConfig()) {
    return () => {};
  }

  try {
    const supabase = createSupabaseBrowserClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      onAuthChange();
    });

    return () => {
      subscription.unsubscribe();
    };
  } catch {
    return () => {};
  }
}
