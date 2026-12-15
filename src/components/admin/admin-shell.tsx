"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronRight, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { PanelToaster } from "@/components/shared/panel-toaster";
import type { AdminProfile, AdminSidebarCounts } from "@/services/admin/admin-session.service";

interface BreadcrumbSegment {
  label: string;
  href?: string;
}

function buildAdminBreadcrumbs(pathname: string): BreadcrumbSegment[] {
  const segments: BreadcrumbSegment[] = [
    { label: "Panel Admin", href: "/admin/dashboard" },
  ];

  if (pathname === "/admin/dashboard") {
    segments.push({ label: "Dashboard" });
    return segments;
  }
  if (pathname === "/admin/agencies/verification") {
    segments.push({ label: "Verifikasi Instansi" });
    return segments;
  }
  if (pathname === "/admin/agencies") {
    segments.push({ label: "Pemantauan Instansi" });
    return segments;
  }
  if (pathname.startsWith("/admin/agencies/")) {
    segments.push({ label: "Pemantauan Instansi", href: "/admin/agencies" });
    segments.push({ label: "Detail Instansi" });
    return segments;
  }
  if (pathname === "/admin/oversight") {
    segments.push({ label: "Pengawasan Proyek" });
    return segments;
  }
  if (pathname === "/admin/projects") {
    segments.push({ label: "Semua Proyek" });
    return segments;
  }
  if (pathname.startsWith("/admin/projects/")) {
    segments.push({ label: "Semua Proyek", href: "/admin/projects" });
    segments.push({ label: "Detail Pengawasan" });
    return segments;
  }
  if (pathname === "/admin/reports") {
    segments.push({ label: "Moderasi Laporan" });
    return segments;
  }
  if (pathname === "/admin/news") {
    segments.push({ label: "Kelola Berita" });
    return segments;
  }
  if (pathname === "/admin/news/create") {
    segments.push({ label: "Kelola Berita", href: "/admin/news" });
    segments.push({ label: "Tulis Berita Baru" });
    return segments;
  }
  if (pathname.startsWith("/admin/news/")) {
    segments.push({ label: "Kelola Berita", href: "/admin/news" });
    segments.push({ label: "Edit Berita" });
    return segments;
  }
  if (pathname.startsWith("/admin/reports/")) {
    segments.push({ label: "Moderasi Laporan", href: "/admin/reports" });
    segments.push({ label: "Detail Laporan" });
    return segments;
  }
  if (pathname === "/admin/users") {
    segments.push({ label: "Pengguna" });
    return segments;
  }
  if (pathname.startsWith("/admin/users/")) {
    segments.push({ label: "Pengguna", href: "/admin/users" });
    segments.push({ label: "Detail Pengguna" });
    return segments;
  }
  if (pathname === "/admin/regions") {
    segments.push({ label: "Wilayah" });
    return segments;
  }
  if (pathname === "/admin/categories") {
    segments.push({ label: "Kategori Proyek" });
    return segments;
  }
  if (pathname === "/admin/activity-logs") {
    segments.push({ label: "Log Aktivitas" });
    return segments;
  }
  if (pathname === "/admin/settings") {
    segments.push({ label: "Pengaturan Sistem" });
    return segments;
  }

  return segments;
}

export function AdminShell({
  profile,
  counts,
  children,
}: {
  profile: AdminProfile;
  counts: AdminSidebarCounts;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    if (!isMobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen]);

  const breadcrumbs = buildAdminBreadcrumbs(pathname);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AdminSidebar
        profile={profile}
        counts={counts}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors duration-150 hover:bg-secondary lg:hidden"
              aria-label="Buka menu navigasi admin"
            >
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            </button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <span key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
                    {index > 0 && (
                      <ChevronRight
                        className="h-3.5 w-3.5 shrink-0 text-zinc-400"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                    {crumb.href && !isLast ? (
                      <Link
                        href={crumb.href}
                        className="truncate font-medium text-zinc-600 transition-colors duration-150 hover:text-foreground"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="truncate font-bold text-foreground">{crumb.label}</span>
                    )}
                  </span>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-zinc-700 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-foreground" aria-hidden="true" />
              Super Admin
            </span>

            <Link
              href="/"
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium whitespace-nowrap text-foreground transition-colors duration-150 hover:bg-secondary"
              )}
            >
              <span>Website Publik</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </div>

      <PanelToaster ariaLabel="Notifikasi aksi panel admin" />
    </div>
  );
}
