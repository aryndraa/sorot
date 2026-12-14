"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  FilePlus2,
  FileText,
  LayoutDashboard,
  Menu,
  MessageSquare,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getCurrentCitizenProfile,
  subscribeToAuthChanges,
} from "@/services/auth/auth.service";
import { MOCK_USER_PROFILE } from "@/lib/constants/mock-user-dashboard";

const USER_NAV_ITEMS = [
  { label: "Dashboard", href: "/user/dashboard", icon: LayoutDashboard },
  { label: "Laporan Saya", href: "/user/reports", icon: FileText },
  { label: "Buat Laporan", href: "/user/reports/create", icon: FilePlus2 },
  { label: "Masukan Warga", href: "/user/feedbacks", icon: MessageSquare },
  { label: "Profil & Pengaturan", href: "/user/profile", icon: User },
] as const;

function getBreadcrumbLabel(pathname: string): string {
  const exact = USER_NAV_ITEMS.find((item) => item.href === pathname);
  if (exact) return exact.label;
  if (pathname.startsWith("/user/reports/")) return "Detail Laporan";
  return "Dashboard";
}

function SidebarNavContent({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand */}
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-full px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
            <span className="font-heading text-base font-bold tracking-tight text-foreground">
              SOROT
            </span>
            <span className="text-xs font-medium text-muted-foreground">Warga</span>
          </span>
        </Link>

        {/* Primary Navigation */}
        <nav aria-label="Navigasi Panel Warga" className="space-y-1">
          {USER_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/user/reports"
                ? pathname === "/user/reports" ||
                  (pathname.startsWith("/user/reports/") && pathname !== "/user/reports/create")
                : pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-3 rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Back to Public */}
      <div className="border-t border-border pt-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-full px-3.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Kembali ke Website Publik</span>
        </Link>
      </div>
    </div>
  );
}

export function UserShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);

  React.useEffect(() => {
    let isMounted = true;
    const checkSession = async () => {
      const profile = await getCurrentCitizenProfile();
      if (!isMounted) return;
      if (!profile) {
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      }
    };

    const unsubscribe = subscribeToAuthChanges(() => {
      void checkSession();
    });
    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [pathname, router]);

  React.useEffect(() => {
    if (!isMobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen]);

  const currentPageLabel = getBreadcrumbLabel(pathname);

  return (
    <div className="flex min-h-screen bg-muted/40 text-foreground">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarNavContent pathname={pathname} />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi warga"
        >
          <div
            className="fixed inset-0 bg-surface-dark/50 backdrop-blur-xs"
            onClick={() => setIsMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-border bg-card shadow-xl">
            <button
              type="button"
              onClick={() => setIsMobileOpen(false)}
              aria-label="Tutup menu"
              className="absolute top-3.5 right-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-foreground hover:bg-muted"
            >
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <SidebarNavContent
              pathname={pathname}
              onNavigate={() => setIsMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Topbar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-card/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              aria-label="Buka menu navigasi"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground hover:bg-muted lg:hidden"
            >
              <Menu className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">Panel Warga</span>
              <span className="text-muted-foreground">/</span>
              <span className="font-semibold text-foreground">{currentPageLabel}</span>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground">
              Warga
            </span>
            <Link
              href="/user/profile"
              className="flex items-center gap-2 rounded-full border border-border bg-background py-1 pr-3 pl-1 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-foreground font-mono text-[10px] font-bold text-background">
                {MOCK_USER_PROFILE.initials}
              </span>
              <span className="hidden sm:inline">{MOCK_USER_PROFILE.name}</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 md:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
