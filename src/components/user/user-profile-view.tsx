"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  Pencil,
  RotateCcw,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatDateId } from "@/lib/helpers/format-date";
import {
  changePasswordSchema,
  updateProfileSchema,
  type ChangePasswordInput,
  type UpdateProfileInput,
} from "@/lib/validations/profile.schema";
import {
  signOutUser,
  translateAuthError,
  updatePassword,
  type UserRole,
} from "@/services/auth/auth.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { UserProfileSummary } from "@/types/report.types";

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "W";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

function formatRoleLabel(role: UserRole | null): string {
  switch (role) {
    case "citizen":
      return "Warga";
    case "government":
      return "Bukan Warga (Petugas Instansi)";
    case "admin":
      return "Bukan Warga (Super Admin)";
    default:
      return "Belum tersedia";
  }
}

interface UserProfileViewProps {
  initialProfile: UserProfileSummary;
  role?: UserRole | null;
  loadError?: string | null;
}

export function UserProfileView({
  initialProfile,
  role = null,
  loadError = null,
}: UserProfileViewProps) {
  const router = useRouter();
  const [profile, setProfile] = React.useState<UserProfileSummary>(initialProfile);
  const [isEditingProfile, setIsEditingProfile] = React.useState(false);
  const [isSavingProfile, setIsSavingProfile] = React.useState(false);
  const [isChangingPassword, setIsChangingPassword] = React.useState(false);
  const [isSigningOut, setIsSigningOut] = React.useState(false);

  const [profileFeedback, setProfileFeedback] = React.useState<string | null>(null);
  const [profileError, setProfileError] = React.useState<string | null>(null);
  const [passwordFeedback, setPasswordFeedback] = React.useState<string | null>(null);
  const [passwordError, setPasswordError] = React.useState<string | null>(null);
  const [logoutError, setLogoutError] = React.useState<string | null>(null);

  const [showCurrentPassword, setShowCurrentPassword] = React.useState(false);
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const profileForm = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: initialProfile.name,
      email: initialProfile.email,
    },
  });

  const passwordForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const handleStartEdit = () => {
    profileForm.reset({
      name: profile.name,
      email: profile.email,
    });
    setProfileFeedback(null);
    setProfileError(null);
    setIsEditingProfile(true);
  };

  const handleCancelEdit = () => {
    profileForm.reset({
      name: profile.name,
      email: profile.email,
    });
    setProfileError(null);
    setIsEditingProfile(false);
  };

  const onSaveProfile = async (values: UpdateProfileInput) => {
    if (isSavingProfile) return;
    setProfileFeedback(null);
    setProfileError(null);
    setIsSavingProfile(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        router.replace("/login?next=/user/profile");
        return;
      }

      const trimmedName = values.name.trim();
      const trimmedEmail = values.email.trim();
      const isEmailChanged =
        trimmedEmail.toLowerCase() !== profile.email.trim().toLowerCase();

      const { error: dbError } = await supabase
        .from("profiles")
        .update({ full_name: trimmedName })
        .eq("id", user.id);

      if (dbError) {
        console.error("[UserProfile] Failed to update profiles:", dbError.message);
        setProfileError("Gagal menyimpan perubahan nama profil ke database.");
        return;
      }

      const { error: metaError } = await supabase.auth.updateUser({
        data: { full_name: trimmedName },
      });

      if (metaError) {
        console.error("[UserProfile] Failed to update auth metadata:", metaError.message);
      }

      let emailNotice = "";
      if (isEmailChanged) {
        const { error: emailError } = await supabase.auth.updateUser({
          email: trimmedEmail,
        });
        if (emailError) {
          setProfileError(translateAuthError(emailError.message));
          return;
        }
        emailNotice =
          " Tautan konfirmasi perubahan email telah dikirim ke alamat email baru Anda.";
      }

      setProfile((prev) => ({
        ...prev,
        name: trimmedName,
        initials: computeInitials(trimmedName),
      }));
      setIsEditingProfile(false);
      setProfileFeedback(`Informasi profil berhasil diperbarui.${emailNotice}`);
      router.refresh();
    } catch (err) {
      console.error("[UserProfile] Unexpected save error:", err);
      setProfileError("Terjadi gangguan koneksi saat menyimpan profil.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const onChangePassword = async (values: ChangePasswordInput) => {
    if (isChangingPassword) return;
    setPasswordFeedback(null);
    setPasswordError(null);
    setIsChangingPassword(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: profile.email,
        password: values.currentPassword,
      });

      if (verifyError) {
        setPasswordError("Password saat ini tidak sesuai.");
        return;
      }

      const updateResult = await updatePassword(values.newPassword);
      if (!updateResult.success) {
        setPasswordError(updateResult.message);
        return;
      }

      passwordForm.reset();
      setPasswordFeedback("Password akun Anda berhasil diperbarui.");
    } catch (err) {
      console.error("[UserProfile] Unexpected password change error:", err);
      setPasswordError("Terjadi gangguan koneksi saat mengubah password.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleLogoutClick = async () => {
    if (isSigningOut) return;
    setLogoutError(null);
    setIsSigningOut(true);

    const result = await signOutUser();
    if (!result.success) {
      setLogoutError(result.message);
      setIsSigningOut(false);
      return;
    }

    router.replace("/");
    router.refresh();
  };

  const joinedLabel = profile.joinedAt ? formatDateId(profile.joinedAt) : "Belum tersedia";

  return (
    <div className="space-y-8">
      {/* 1. Profile Header */}
      {loadError && (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/70 px-4 py-3.5 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-2.5 text-xs text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
            <span className="font-medium">{loadError}</span>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => router.refresh()}>
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Coba Muat Ulang</span>
          </Button>
        </div>
      )}

      <header className="space-y-5">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Profil &amp; Pengaturan
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola informasi pribadi dan keamanan akun Anda pada platform SOROT.
          </p>
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-foreground font-mono text-xl font-bold text-background"
            aria-label={`Avatar inisial ${profile.name}`}
          >
            {profile.initials}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="font-heading text-lg font-bold text-foreground sm:text-xl">
              {profile.name}
            </h2>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                {profile.email}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                Bergabung {joinedLabel}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Personal Information & Account Security (Equal-height 2-column grid) */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* A. Informasi Pribadi */}
        <section
          aria-label="Informasi pribadi"
          className="flex h-full flex-col space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:col-span-6"
        >
          <div className="flex items-center gap-2 border-b border-border pb-3.5">
            <UserIcon className="h-4 w-4 text-foreground" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="font-heading text-base font-bold text-foreground">
              Informasi Pribadi
            </h2>
          </div>

          {profileFeedback && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <p className="leading-relaxed">{profileFeedback}</p>
            </div>
          )}

          {profileError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <p className="leading-relaxed">{profileError}</p>
            </div>
          )}

          {!isEditingProfile ? (
            <div className="flex flex-1 flex-col justify-between gap-4">
              <dl className="space-y-3 text-sm">
                <div className="rounded-xl bg-muted/50 px-3.5 py-2.5">
                  <dt className="text-[11px] font-medium text-muted-foreground">Nama Lengkap</dt>
                  <dd className="mt-0.5 font-semibold text-foreground">{profile.name}</dd>
                </div>

                <div className="rounded-xl bg-muted/50 px-3.5 py-2.5">
                  <dt className="text-[11px] font-medium text-muted-foreground">Email</dt>
                  <dd className="mt-0.5 font-semibold text-foreground">{profile.email}</dd>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-muted/50 px-3.5 py-2.5">
                    <dt className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                      <ShieldCheck className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                      <span>Peran</span>
                    </dt>
                    <dd className="mt-0.5 text-xs font-semibold text-foreground">
                      {formatRoleLabel(role)}
                    </dd>
                  </div>

                  <div className="rounded-xl bg-muted/50 px-3.5 py-2.5">
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      Tanggal Bergabung
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
                      {joinedLabel}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="flex justify-end pt-1">
                <Button type="button" variant="dark" size="sm" onClick={handleStartEdit}>
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Edit Profil</span>
                </Button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={profileForm.handleSubmit(onSaveProfile)}
              noValidate
              className="flex flex-1 flex-col justify-between gap-4"
            >
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="profile-name" className="block text-xs font-bold text-foreground">
                    Nama Lengkap
                  </label>
                  <Input
                    id="profile-name"
                    aria-invalid={Boolean(profileForm.formState.errors.name)}
                    className={cn(
                      profileForm.formState.errors.name &&
                        "border-destructive focus-visible:ring-destructive"
                    )}
                    {...profileForm.register("name")}
                  />
                  {profileForm.formState.errors.name && (
                    <p className="text-xs font-medium text-destructive">
                      {profileForm.formState.errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="profile-email" className="block text-xs font-bold text-foreground">
                    Email
                  </label>
                  <Input
                    id="profile-email"
                    type="email"
                    aria-invalid={Boolean(profileForm.formState.errors.email)}
                    className={cn(
                      profileForm.formState.errors.email &&
                        "border-destructive focus-visible:ring-destructive"
                    )}
                    {...profileForm.register("email")}
                  />
                  {profileForm.formState.errors.email && (
                    <p className="text-xs font-medium text-destructive">
                      {profileForm.formState.errors.email.message}
                    </p>
                  )}
                  <p className="text-[11px] text-muted-foreground">
                    Jika email diubah, Supabase Auth akan mengirimkan tautan konfirmasi ke alamat
                    email baru Anda.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Button type="submit" variant="default" size="sm" disabled={isSavingProfile}>
                  {isSavingProfile ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>Simpan</span>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isSavingProfile}
                  onClick={handleCancelEdit}
                >
                  Batal
                </Button>
              </div>
            </form>
          )}
        </section>

        {/* B. Keamanan Akun (Ubah Password) */}
        <section
          aria-label="Keamanan akun"
          className="flex h-full flex-col space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:col-span-6"
        >
          <div className="flex items-center gap-2 border-b border-border pb-3.5">
            <KeyRound className="h-4 w-4 text-foreground" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="font-heading text-base font-bold text-foreground">Keamanan Akun</h2>
          </div>

          {passwordFeedback && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <p className="leading-relaxed">{passwordFeedback}</p>
            </div>
          )}

          {passwordError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <p className="leading-relaxed">{passwordError}</p>
            </div>
          )}

          <form
            onSubmit={passwordForm.handleSubmit(onChangePassword)}
            noValidate
            className="flex flex-1 flex-col justify-between gap-4"
          >
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="current-password"
                  className="block text-xs font-bold text-foreground"
                >
                  Password Saat Ini
                </label>
              <div className="relative">
                <Input
                  id="current-password"
                  type={showCurrentPassword ? "text" : "password"}
                  aria-invalid={Boolean(passwordForm.formState.errors.currentPassword)}
                  className={cn(
                    "pr-10",
                    passwordForm.formState.errors.currentPassword &&
                      "border-destructive focus-visible:ring-destructive"
                  )}
                  {...passwordForm.register("currentPassword")}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  aria-label={showCurrentPassword ? "Sembunyikan password" : "Lihat password"}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground"
                >
                  {showCurrentPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </button>
              </div>
              {passwordForm.formState.errors.currentPassword && (
                <p className="text-xs font-medium text-destructive">
                  {passwordForm.formState.errors.currentPassword.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="new-password" className="block text-xs font-bold text-foreground">
                Password Baru
              </label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showNewPassword ? "text" : "password"}
                  aria-invalid={Boolean(passwordForm.formState.errors.newPassword)}
                  className={cn(
                    "pr-10",
                    passwordForm.formState.errors.newPassword &&
                      "border-destructive focus-visible:ring-destructive"
                  )}
                  {...passwordForm.register("newPassword")}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? "Sembunyikan password baru" : "Lihat password baru"}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground"
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </button>
              </div>
              {passwordForm.formState.errors.newPassword && (
                <p className="text-xs font-medium text-destructive">
                  {passwordForm.formState.errors.newPassword.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="confirm-password"
                className="block text-xs font-bold text-foreground"
              >
                Konfirmasi Password Baru
              </label>
              <div className="relative">
                <Input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  aria-invalid={Boolean(passwordForm.formState.errors.confirmPassword)}
                  className={cn(
                    "pr-10",
                    passwordForm.formState.errors.confirmPassword &&
                      "border-destructive focus-visible:ring-destructive"
                  )}
                  {...passwordForm.register("confirmPassword")}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? "Sembunyikan konfirmasi password"
                      : "Lihat konfirmasi password"
                  }
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </button>
              </div>
              {passwordForm.formState.errors.confirmPassword && (
                <p className="text-xs font-medium text-destructive">
                  {passwordForm.formState.errors.confirmPassword.message}
                </p>
              )}
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <Button type="submit" variant="dark" size="sm" disabled={isChangingPassword}>
                {isChangingPassword ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Memperbarui...</span>
                  </>
                ) : (
                  <span>Ubah Password</span>
                )}
              </Button>
            </div>
          </form>
        </section>
      </div>

      {/* C. Aksi Akun (Logout) */}
      <section
        aria-label="Aksi akun"
        className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6"
      >
        <div className="space-y-1">
          <h2 className="font-heading text-base font-bold text-foreground">Aksi Akun</h2>
          <p className="text-xs text-muted-foreground">
            Keluar dari sesi Panel Warga pada perangkat ini.
          </p>
          {logoutError && (
            <p role="alert" className="pt-1 text-xs font-medium text-destructive">
              {logoutError}
            </p>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="default"
          disabled={isSigningOut}
          onClick={handleLogoutClick}
          className="shrink-0 self-start text-destructive hover:border-destructive/40 hover:bg-red-50 hover:text-destructive sm:self-auto"
        >
          {isSigningOut ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Keluar...</span>
            </>
          ) : (
            <>
              <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Keluar</span>
            </>
          )}
        </Button>
      </section>
    </div>
  );
}
