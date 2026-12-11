"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Calendar,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Mail,
  Monitor,
  Moon,
  Pencil,
  Sun,
  User as UserIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDateId } from "@/lib/helpers/format-date";
import {
  changePasswordSchema,
  updateProfileSchema,
  type ChangePasswordInput,
  type UpdateProfileInput,
} from "@/lib/validations/profile.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { UserProfileSummary } from "@/types/report.types";

type AppearancePreference = "light" | "dark" | "system";

const APPEARANCE_STORAGE_KEY = "sorot-appearance-preference";
const APPEARANCE_CHANGE_EVENT = "sorot-appearance-change";

function subscribeAppearance(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(APPEARANCE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(APPEARANCE_CHANGE_EVENT, callback);
  };
}

function getAppearanceSnapshot(): AppearancePreference {
  try {
    const saved = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (saved === "light" || saved === "dark" || saved === "system") {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return "light";
}

function getAppearanceServerSnapshot(): AppearancePreference {
  return "light";
}

const APPEARANCE_OPTIONS: {
  value: AppearancePreference;
  label: string;
  description: string;
  icon: typeof Sun;
}[] = [
  {
    value: "light",
    label: "Terang (Light)",
    description: "Tema terang kontras tinggi bawaan SOROT",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Gelap (Dark)",
    description: "Simpan preferensi tampilan gelap",
    icon: Moon,
  },
  {
    value: "system",
    label: "Default Sistem",
    description: "Ikuti pengaturan tema perangkat",
    icon: Monitor,
  },
];

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "W";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

interface UserProfileViewProps {
  initialProfile: UserProfileSummary;
}

export function UserProfileView({ initialProfile }: UserProfileViewProps) {
  const [profile, setProfile] = React.useState<UserProfileSummary>(initialProfile);
  const [isEditingProfile, setIsEditingProfile] = React.useState(false);
  const [profileFeedback, setProfileFeedback] = React.useState<string | null>(null);
  const [passwordFeedback, setPasswordFeedback] = React.useState<string | null>(null);
  const [logoutFeedback, setLogoutFeedback] = React.useState<string | null>(null);

  const appearance = React.useSyncExternalStore(
    subscribeAppearance,
    getAppearanceSnapshot,
    getAppearanceServerSnapshot
  );

  const [showCurrentPassword, setShowCurrentPassword] = React.useState(false);
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const handleSelectAppearance = (next: AppearancePreference) => {
    try {
      window.localStorage.setItem(APPEARANCE_STORAGE_KEY, next);
      window.dispatchEvent(new Event(APPEARANCE_CHANGE_EVENT));
    } catch {
      // Ignore storage access errors
    }
  };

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
    setIsEditingProfile(true);
  };

  const handleCancelEdit = () => {
    profileForm.reset({
      name: profile.name,
      email: profile.email,
    });
    setIsEditingProfile(false);
  };

  const onSaveProfile = (values: UpdateProfileInput) => {
    setProfile((prev) => ({
      ...prev,
      name: values.name,
      email: values.email,
      initials: computeInitials(values.name),
    }));
    setIsEditingProfile(false);
    setProfileFeedback(
      "Perubahan informasi profil diterapkan pada tampilan lokal (simulasi sebelum integrasi backend Auth)."
    );
  };

  const onChangePassword = () => {
    passwordForm.reset();
    setPasswordFeedback(
      "Validasi formulir password berhasil (simulasi antarmuka; perubahan password permanen akan aktif setelah integrasi Auth)."
    );
  };

  const handleLogoutClick = () => {
    setLogoutFeedback(
      "Simulasi keluar akun: sistem autentikasi backend belum terhubung, sehingga belum ada sesi server yang diakhiri."
    );
  };

  const joinedLabel = profile.joinedAt ? formatDateId(profile.joinedAt) : "14 Agu 2026";

  return (
    <div className="space-y-8">
      {/* 1. Profile Header */}
      <header className="space-y-5">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Profil &amp; Pengaturan
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola informasi pribadi, keamanan akun, dan preferensi tampilan Anda pada platform
            SOROT.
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

      {/* 2. Personal Information & Account Security */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* A. Informasi Pribadi */}
        <section
          aria-label="Informasi pribadi"
          className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:col-span-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border pb-3.5">
            <div className="flex items-center gap-2">
              <UserIcon className="h-4 w-4 text-foreground" strokeWidth={1.75} aria-hidden="true" />
              <h2 className="font-heading text-base font-bold text-foreground">
                Informasi Pribadi
              </h2>
            </div>

            {!isEditingProfile && (
              <Button type="button" variant="outline" size="sm" onClick={handleStartEdit}>
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Edit Profil</span>
              </Button>
            )}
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

          {!isEditingProfile ? (
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Nama Lengkap</dt>
                <dd className="mt-0.5 font-semibold text-foreground">{profile.name}</dd>
              </div>

              <div>
                <dt className="text-xs text-muted-foreground">Email</dt>
                <dd className="mt-0.5 font-semibold text-foreground">{profile.email}</dd>
              </div>

              <div>
                <dt className="text-xs text-muted-foreground">Tanggal Bergabung</dt>
                <dd className="mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
                  {joinedLabel}
                </dd>
              </div>
            </dl>
          ) : (
            <form
              onSubmit={profileForm.handleSubmit(onSaveProfile)}
              noValidate
              className="space-y-4"
            >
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
                  Perubahan email pada tahap ini hanya memperbarui tampilan lokal tanpa mengubah
                  email autentikasi.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <Button type="submit" variant="default" size="sm">
                  Simpan
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={handleCancelEdit}>
                  Batal
                </Button>
              </div>
            </form>
          )}
        </section>

        {/* B. Keamanan Akun (Ubah Password) */}
        <section
          aria-label="Keamanan akun"
          className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:col-span-6"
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

          <form
            onSubmit={passwordForm.handleSubmit(onChangePassword)}
            noValidate
            className="space-y-4"
          >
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

            <div className="pt-1">
              <Button type="submit" variant="dark" size="sm">
                Ubah Password
              </Button>
            </div>
          </form>
        </section>
      </div>

      {/* C. Tampilan (Appearance) */}
      <section
        aria-label="Pengaturan tampilan"
        className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6"
      >
        <div className="border-b border-border pb-3.5">
          <h2 className="font-heading text-base font-bold text-foreground">Tampilan</h2>
          <p className="text-xs text-muted-foreground">
            Pilih preferensi tema tampilan antarmuka yang Anda inginkan.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Pilihan tema tampilan"
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {APPEARANCE_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = appearance === option.value;

            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSelectAppearance(option.value)}
                className={cn(
                  "flex items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "border-foreground bg-muted/60"
                    : "border-border bg-background hover:bg-muted/35"
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                      isSelected
                        ? "bg-foreground text-background"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-foreground">{option.label}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {option.description}
                    </p>
                  </div>
                </div>

                {isSelected && (
                  <Check
                    className="h-4 w-4 shrink-0 text-foreground"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {appearance !== "light" && (
          <p className="rounded-xl bg-muted px-3.5 py-2 text-[11px] text-muted-foreground">
            Preferensi tampilan disimpan secara lokal. Saat ini antarmuka SOROT menggunakan Single
            Light Theme sesuai panduan desain sistem.
          </p>
        )}
      </section>

      {/* D. Aksi Akun (Logout) */}
      <section
        aria-label="Aksi akun"
        className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6"
      >
        <div className="space-y-1">
          <h2 className="font-heading text-base font-bold text-foreground">Aksi Akun</h2>
          <p className="text-xs text-muted-foreground">
            Keluar dari sesi Panel Warga pada perangkat ini.
          </p>
          {logoutFeedback && (
            <p className="pt-1 text-xs font-medium text-foreground">{logoutFeedback}</p>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="default"
          onClick={handleLogoutClick}
          className="shrink-0 self-start text-destructive hover:border-destructive/40 hover:bg-red-50 hover:text-destructive sm:self-auto"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Keluar</span>
        </Button>
      </section>
    </div>
  );
}
