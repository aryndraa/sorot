"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BadgeCheck,
  Building2,
  Database,
  FileCheck2,
  FolderKanban,
  LayoutDashboard,
  Loader2,
  LogOut,
  MapPin,
  Newspaper,
  RefreshCw,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Tags,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { notifyAdmin } from "@/lib/toast/panel-toast";
import { signOutUser } from "@/services/auth/auth.service";
import type { AdminProfile, AdminSidebarCounts } from "@/services/admin/admin-session.service";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  badgeCount?: number;
}

interface AdminSidebarProps {
  profile: AdminProfile;
  counts: AdminSidebarCounts;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

export function AdminSidebar({
  profile,
  counts,
  isMobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const navGroups: NavGroup[] = [
    {
      label: "Ikhtisar",
      items: [
        { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
      ],
    },
    {
      label: "Instansi & Proyek",
      items: [
        {
          label: "Verifikasi Instansi",
          href: "/admin/agencies/verification",
          icon: FileCheck2,
          badgeCount: counts.pendingAgencies,
        },
        {
          label: "Pemantauan Instansi",
          href: "/admin/agencies",
          icon: Building2,
        },
        {
          label: "Pengawasan Proyek",
          href: "/admin/oversight",
          icon: ShieldAlert,
          badgeCount: counts.highRiskProjects,
        },
        {
          label: "Semua Proyek",
          href: "/admin/projects",
          icon: FolderKanban,
        },
      ],
    },
    {
      label: "Partisipasi & Publikasi",
      items: [
        {
          label: "Moderasi Laporan",
          href: "/admin/reports",
          icon: ShieldCheck,
          badgeCount: counts.pendingModerationReports,
        },
        {
          label: "Kelola Berita",
          href: "/admin/news",
          icon: Newspaper,
        },
        {
          label: "Pengguna",
          href: "/admin/users",
          icon: Users,
        },
      ],
    },
    {
      label: "Data Master & Sistem",
      items: [
        { label: "Wilayah", href: "/admin/regions", icon: MapPin },
        { label: "Kategori Proyek", href: "/admin/categories", icon: Tags },
        { label: "Log Aktivitas", href: "/admin/activity-logs", icon: Activity },
        { label: "Pengaturan Sistem", href: "/admin/settings", icon: Settings },
      ],
    },
  ];

  const handleRefresh = () => {
    setIsRefreshing(true);
    router.refresh();
    notifyAdmin({
      type: "info",
      title: "Data admin diperbarui",
      description: "Data terbaru berhasil disinkronkan dari database.",
    });
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOutUser();
      onCloseMobile();
      router.push("/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-card">
      {/* Brand & Mobile Close */}
      <div className="flex h-14 items-center justify-between border-b border-border px-5">
        <Link
          href="/admin/dashboard"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 text-foreground"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-foreground text-xs font-bold tracking-tight text-background">
            S
          </span>
          <span className="text-base font-bold tracking-tight">SOROT</span>
          <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-primary">
            Admin
          </span>
        </Link>

        <button
          type="button"
          onClick={onCloseMobile}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-600 transition-colors duration-150 hover:bg-secondary hover:text-foreground lg:hidden"
          aria-label="Tutup menu navigasi admin"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Admin Identity Card */}
      <div className="border-b border-border p-4">
        <div className="rounded-2xl border border-border bg-secondary/70 p-3.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-foreground">{profile.fullName}</p>
            <p className="mt-0.5 truncate text-xs font-medium text-zinc-600">{profile.email}</p>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-medium text-primary">
              <Shield className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Super Admin</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-zinc-700">
              <Database className="h-3 w-3 text-emerald-600" strokeWidth={1.75} aria-hidden="true" />
              <span>Database</span>
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Links (4 Grouped Sections) */}
      <nav aria-label="Menu Panel Admin" className="flex-1 space-y-4 overflow-y-auto p-3">
        {navGroups.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="px-3.5 pb-0.5 text-[11px] font-semibold text-zinc-400">
              {group.label}
            </p>
            {group.items.map((item) => {
              const isActive =
                item.href === "/admin/agencies"
                  ? pathname === "/admin/agencies" ||
                    (pathname.startsWith("/admin/agencies/") &&
                      !pathname.startsWith("/admin/agencies/verification"))
                  : pathname === item.href ||
                    (item.href !== "/admin/dashboard" && pathname.startsWith(`${item.href}/`));
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onCloseMobile}
                  className={cn(
                    "flex items-center justify-between gap-2.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-150",
                    isActive
                      ? "bg-foreground text-background"
                      : "text-zinc-700 hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isActive ? "text-background" : "text-zinc-600"
                      )}
                      strokeWidth={1.75}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {typeof item.badgeCount === "number" && item.badgeCount > 0 && (
                    <span
                      className={cn(
                        "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "border border-red-200 bg-red-50 text-primary"
                      )}
                    >
                      {item.badgeCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer Actions */}
      <div className="border-t border-border p-4">
        <div className="rounded-2xl border border-border bg-secondary/50 p-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-700">
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" strokeWidth={1.75} />
            <span>Terhubung ke Supabase Live</span>
          </div>
          <div className="mt-2.5 flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isRefreshing}
              onClick={handleRefresh}
              className="w-full justify-center text-xs"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
                strokeWidth={1.75}
              />
              {isRefreshing ? "Menyegarkan..." : "Segarkan Data"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isSigningOut}
              onClick={() => void handleSignOut()}
              className="w-full justify-center text-xs text-zinc-700 hover:bg-red-50 hover:text-primary"
            >
              {isSigningOut ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
              ) : (
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              {isSigningOut ? "Keluar..." : "Keluar Akun"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-border lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block">
        {sidebarContent}
      </aside>

      {isMobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigasi Panel Admin"
        >
          <button
            type="button"
            className="fixed inset-0 bg-foreground/35 backdrop-blur-[1px] transition-opacity duration-150"
            onClick={onCloseMobile}
            aria-label="Tutup latar belakang menu"
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-border bg-card shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
