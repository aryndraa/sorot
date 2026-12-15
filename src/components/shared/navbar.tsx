"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Building2,
  ChevronDown,
  FilePlus2,
  FileText,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import {
  getCurrentCitizenProfile,
  signOutUser,
  subscribeToAuthChanges,
  type CitizenProfile,
  type UserRole,
} from "@/services/auth/auth.service";

const PUBLIC_NAV_ITEMS = [
  { label: "Beranda", href: "/" },
  { label: "Proyek", href: "/projects" },
  { label: "Rencana", href: "/planned" },
  { label: "Peta Bali", href: "/map" },
  { label: "Berita", href: "/news" },
] as const;

interface UserMenuItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

function getUserMenuItems(role: UserRole): UserMenuItem[] {
  if (role === "government") {
    return [
      { label: "Dashboard Instansi", href: "/government/dashboard", icon: Building2 },
      { label: "Proyek Instansi", href: "/government/projects", icon: FileText },
      { label: "Laporan Masyarakat", href: "/government/reports", icon: FilePlus2 },
      { label: "Profil Instansi", href: "/government/profile", icon: User },
    ];
  }

  if (role === "admin") {
    return [
      { label: "Dashboard Super Admin", href: "/admin/dashboard", icon: ShieldCheck },
    ];
  }

  return [
    { label: "Dashboard Warga", href: "/user/dashboard", icon: LayoutDashboard },
    { label: "Sampaikan Laporan", href: "/user/reports/create", icon: FilePlus2 },
    { label: "Laporan Saya", href: "/user/reports", icon: FileText },
    { label: "Profil & Pengaturan", href: "/user/profile", icon: User },
  ];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "W";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getShortDisplayName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 2) return name.trim() || "Warga";
  return `${parts[0]} ${parts[1]}`;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = React.useState(false);
  const [isMobileProfileOpen, setIsMobileProfileOpen] = React.useState(false);
  const [profile, setProfile] = React.useState<CitizenProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = React.useState(true);
  const [isSigningOut, setIsSigningOut] = React.useState(false);

  const profileMenuRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    let isActive = true;

    const loadProfile = async () => {
      const current = await getCurrentCitizenProfile();
      if (isActive) {
        setProfile(current);
        setIsLoadingProfile(false);
      }
    };

    void loadProfile();

    const unsubscribe = subscribeToAuthChanges(() => {
      void loadProfile();
    });

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [pathname]);

  React.useEffect(() => {
    if (!isProfileMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProfileMenuOpen]);

  React.useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    await signOutUser();
    setProfile(null);
    setIsSigningOut(false);
    setIsProfileMenuOpen(false);
    setIsMobileProfileOpen(false);
    setIsMobileMenuOpen(false);
    router.refresh();
  }

  const userMenuItems = profile ? getUserMenuItems(profile.role) : [];

  return (
    <header className="sticky top-0 z-50 h-16 bg-background/85 backdrop-blur-md">
      <div className="relative mx-auto flex h-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Brand mark (monochrome + Signal Vermilion geometric accent) */}
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-dark text-white"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
              <rect x="4" y="13" width="3.5" height="7" rx="1.5" fill="currentColor" />
              <rect x="10.25" y="8" width="3.5" height="12" rx="1.5" fill="currentColor" />
              <rect x="16.5" y="4" width="3.5" height="16" rx="1.5" className="fill-primary" />
            </svg>
          </span>
          <span className="flex items-baseline gap-1.5">
            <span className="font-heading text-base font-semibold tracking-tight text-foreground">
              SOROT
            </span>
            <span className="text-xs font-medium text-muted-foreground">Bali</span>
          </span>
        </Link>

        {/* Clean borderless desktop links (centered in header) */}
        <nav
          aria-label="Navigasi publik utama"
          className="hidden items-center md:absolute md:left-1/2 md:flex md:-translate-x-1/2 md:gap-5 lg:gap-7"
        >
          {PUBLIC_NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right actions: Profile Dropdown / Masuk + Signal Red Pill CTA */}
        <div className="hidden items-center gap-2 md:flex">
          {isLoadingProfile ? (
            <div
              aria-label="Memuat status akun"
              className="h-9 w-28 animate-pulse rounded-full border border-border bg-muted"
            />
          ) : profile ? (
            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                aria-expanded={isProfileMenuOpen}
                aria-haspopup="menu"
                aria-label="Menu akun pengguna"
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-full border bg-card py-1 pr-2.5 pl-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isProfileMenuOpen
                    ? "border-foreground/50 ring-2 ring-ring/20"
                    : "border-border hover:border-foreground/30"
                )}
              >
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-dark text-[11px] font-bold text-white"
                >
                  {getInitials(profile.fullName)}
                </span>
                <span className="max-w-[120px] truncate text-xs font-semibold text-foreground">
                  {getShortDisplayName(profile.fullName)}
                </span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150",
                    isProfileMenuOpen && "rotate-180 text-foreground"
                  )}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>

              {isProfileMenuOpen && (
                <div
                  role="menu"
                  aria-label="Navigasi akun pengguna"
                  className="absolute top-full right-0 z-50 mt-2 w-60 rounded-2xl border border-border bg-card p-2"
                >
                  <div className="border-b border-border px-3 py-2.5">
                    <p className="truncate text-xs font-bold text-foreground">{profile.fullName}</p>
                    <p className="truncate text-[11px] font-medium text-muted-foreground">
                      {profile.email}
                    </p>
                  </div>

                  <div className="py-1.5">
                    {userMenuItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          role="menuitem"
                          onClick={() => setIsProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                        >
                          <Icon
                            className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>

                  <div className="border-t border-border pt-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      disabled={isSigningOut}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-destructive transition-colors hover:bg-red-50 disabled:opacity-60"
                    >
                      {isSigningOut ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                      ) : (
                        <LogOut
                          className="h-3.5 w-3.5 shrink-0"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      )}
                      <span>Keluar</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className={buttonVariants({
                  variant: "ghost",
                  size: "sm",
                  className: "text-muted-foreground hover:text-foreground",
                })}
              >
                Masuk
              </Link>
              <Link
                href="/login?next=/user/reports/create"
                className={buttonVariants({
                  variant: "default",
                  size: "sm",
                  className: "group px-5",
                })}
              >
                <span>Sampaikan Laporan</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            </>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center md:hidden">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className={buttonVariants({ variant: "ghost", size: "icon" })}
            aria-label={isMobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-public-nav"
          >
            {isMobileMenuOpen ? (
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div
          id="mobile-public-nav"
          className="border-b border-border bg-card px-4 py-5 shadow-md md:hidden"
        >
          <nav aria-label="Navigasi mobile" className="flex flex-col space-y-1">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
            {profile ? (
              <div className="rounded-2xl border border-border bg-muted/40 p-2">
                <button
                  type="button"
                  onClick={() => setIsMobileProfileOpen((prev) => !prev)}
                  aria-expanded={isMobileProfileOpen}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-2 py-1.5 text-left"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-dark text-xs font-bold text-white"
                    >
                      {getInitials(profile.fullName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">
                        {profile.fullName}
                      </p>
                      <p className="truncate text-xs font-medium text-muted-foreground">
                        {profile.email}
                      </p>
                    </div>
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150",
                      isMobileProfileOpen && "rotate-180 text-foreground"
                    )}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>

                {isMobileProfileOpen && (
                  <div className="mt-2 space-y-1 border-t border-border pt-2">
                    {userMenuItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => {
                            setIsMobileProfileOpen(false);
                            setIsMobileMenuOpen(false);
                          }}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-card"
                        >
                          <Icon
                            className="h-4 w-4 shrink-0 text-muted-foreground"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}

                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={isSigningOut}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-destructive transition-colors hover:bg-red-50 disabled:opacity-60"
                    >
                      {isSigningOut ? (
                        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                      ) : (
                        <LogOut
                          className="h-4 w-4 shrink-0"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      )}
                      <span>Keluar</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={buttonVariants({ variant: "outline", className: "w-full" })}
                >
                  Masuk
                </Link>
                <Link
                  href="/login?next=/user/reports/create"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={buttonVariants({ variant: "default", className: "w-full" })}
                >
                  <span>Sampaikan Laporan</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
