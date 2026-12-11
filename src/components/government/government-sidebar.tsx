"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgeCheck,
  Building2,
  CalendarClock,
  Database,
  FolderKanban,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageSquareText,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { resetGovernmentDemoData } from "@/services/government/government-demo.service";
import { signOutGovernmentSession } from "@/services/government/government.service";
import { notifyGovernment } from "@/services/government/government-toast";
import { useGovernmentData } from "@/services/government/use-government-demo";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  badgeCount?: number;
}

interface GovernmentSidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export function GovernmentSidebar({
  isMobileOpen,
  onCloseMobile,
}: GovernmentSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    store,
    isLiveSupabase,
    isRefreshing,
    refresh,
    activateDemoSession,
  } = useGovernmentData();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const pendingReportsCount = store
    ? store.reports.filter(
        (report) => report.status === "received" || report.status === "verified"
      ).length
    : 0;

  const unansweredFeedbacksCount = store
    ? store.feedbacks.filter((fb) => !fb.response).length
    : 0;

  const navItems: NavItem[] = [
    {
      label: "Dashboard",
      href: "/government/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Proyek",
      href: "/government/projects",
      icon: FolderKanban,
    },
    {
      label: "Laporan Masyarakat",
      href: "/government/reports",
      icon: ShieldAlert,
      badgeCount: pendingReportsCount,
    },
    {
      label: "Masukan Warga",
      href: "/government/feedbacks",
      icon: MessageSquareText,
      badgeCount: unansweredFeedbacksCount,
    },
    {
      label: "Rencana Proyek",
      href: "/government/planned",
      icon: CalendarClock,
    },
    {
      label: "Profil Instansi",
      href: "/government/profile",
      icon: Building2,
    },
  ];

  const handleResetDemo = () => {
    resetGovernmentDemoData();
    notifyGovernment({
      type: "info",
      title: "Data lokal direset",
      description: "Seluruh proyek, progres, dan laporan cadangan lokal dikembalikan ke kondisi awal.",
    });
    onCloseMobile();
  };

  const handleRefresh = async () => {
    await refresh();
    notifyGovernment({
      type: "info",
      title: "Data instansi diperbarui",
      description: "Data terbaru berhasil disinkronkan dari database.",
    });
  };

  const handleActivateDemo = async () => {
    const ok = await activateDemoSession();
    notifyGovernment(
      ok
        ? {
            type: "success",
            title: "Sesi demo instansi aktif",
            description: "Panel instansi kini terhubung langsung ke Supabase.",
          }
        : {
            type: "error",
            title: "Gagal mengaktifkan sesi demo",
            description: "Periksa koneksi internet atau konfigurasi Supabase.",
          }
    );
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOutGovernmentSession();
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
          href="/government/dashboard"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 text-foreground"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-foreground text-xs font-bold tracking-tight text-background">
            S
          </span>
          <span className="text-base font-bold tracking-tight">SOROT</span>
          <span className="rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-zinc-700">
            Instansi
          </span>
        </Link>

        <button
          type="button"
          onClick={onCloseMobile}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-600 transition-colors duration-150 hover:bg-secondary hover:text-foreground lg:hidden"
          aria-label="Tutup menu navigasi"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Agency Identity Card */}
      <div className="border-b border-border p-4">
        <div className="rounded-2xl border border-border bg-secondary/70 p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-foreground">
                {store?.agency.name ?? "Memuat instansi..."}
              </p>
              <p className="mt-0.5 truncate text-xs font-medium text-zinc-600">
                {store?.agency.officerName ?? "Petugas Instansi"}
              </p>
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
              <BadgeCheck className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Terverifikasi</span>
            </span>
            {isLiveSupabase && (
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-zinc-700">
                <Database className="h-3 w-3 text-emerald-600" strokeWidth={1.75} aria-hidden="true" />
                <span>Database</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Menu Panel Instansi" className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/government/dashboard" && pathname.startsWith(`${item.href}/`));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={cn(
                "flex items-center justify-between gap-2.5 rounded-full px-3.5 py-2.5 text-sm font-medium transition-colors duration-150",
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
      </nav>

      {/* Footer Actions */}
      <div className="border-t border-border p-4">
        <div className="rounded-2xl border border-border bg-secondary/50 p-3">
          {isLiveSupabase ? (
            <>
              <p className="text-xs font-medium leading-relaxed text-zinc-700">
                Terhubung langsung ke Supabase PostgreSQL. Seluruh pembaruan tersimpan otomatis.
              </p>
              <div className="mt-2.5 flex flex-col gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isRefreshing}
                  onClick={() => void handleRefresh()}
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
            </>
          ) : (
            <>
              <p className="text-xs font-medium leading-relaxed text-zinc-700">
                Sedang menggunakan cadangan data lokal. Aktifkan sesi instansi untuk menyimpan ke database.
              </p>
              <div className="mt-2.5 flex flex-col gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={isRefreshing}
                  onClick={() => void handleActivateDemo()}
                  className="w-full justify-center text-xs"
                >
                  {isRefreshing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                  ) : (
                    <Database className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                  Aktifkan Sesi Demo
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleResetDemo}
                  className="w-full justify-center text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Reset Data Lokal
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigasi Panel Instansi"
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
