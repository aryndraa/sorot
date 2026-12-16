"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu } from "lucide-react";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import {
  ADMIN_ALL_PAGE_KEYS,
  getAdminTutorialConfig,
} from "@/components/admin/admin-tutorial-steps";
import {
  clearAllPanelTutorials,
  clearTutorialPageCompleted,
  isTutorialPageCompleted,
  markTutorialPageCompleted,
  OnboardingTutorial,
} from "@/components/shared/onboarding-tutorial";
import { PanelToaster } from "@/components/shared/panel-toaster";
import { TutorialHelpMenu } from "@/components/shared/tutorial-help-menu";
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
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  const tutorialConfig = getAdminTutorialConfig(pathname);

  useEffect(() => {
    if (!tutorialConfig) {
      return;
    }
    const timer = window.setTimeout(() => {
      if (!isTutorialPageCompleted("admin", tutorialConfig.pageKey, profile.id)) {
        setIsTutorialOpen(true);
      } else {
        setIsTutorialOpen(false);
      }
    }, 260);
    return () => window.clearTimeout(timer);
  }, [pathname, tutorialConfig, profile.id]);

  const handleCompleteTutorial = () => {
    if (tutorialConfig) {
      markTutorialPageCompleted("admin", tutorialConfig.pageKey, profile.id);
    }
    setIsTutorialOpen(false);
  };

  const handleReplayCurrentPage = () => {
    if (!tutorialConfig) return;
    clearTutorialPageCompleted("admin", tutorialConfig.pageKey, profile.id);
    setIsTutorialOpen(true);
  };

  const handleResetAllPages = () => {
    clearAllPanelTutorials("admin", ADMIN_ALL_PAGE_KEYS, profile.id);
    if (tutorialConfig) {
      setIsTutorialOpen(true);
    }
  };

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
        counts={counts}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              data-tutorial-target="admin-mobile-menu"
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

          <div className="flex shrink-0 items-center gap-2">
            <TutorialHelpMenu
              hasCurrentPageTutorial={Boolean(tutorialConfig)}
              onReplayCurrentPage={handleReplayCurrentPage}
              onResetAllPages={handleResetAllPages}
            />
          </div>
        </header>

        <main
          data-tutorial-target="admin-main-content"
          className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8"
        >
          {children}
        </main>
      </div>

      <OnboardingTutorial
        key={tutorialConfig?.pageKey ?? "none"}
        isOpen={isTutorialOpen && Boolean(tutorialConfig)}
        steps={tutorialConfig?.steps ?? []}
        onComplete={handleCompleteTutorial}
      />

      <PanelToaster ariaLabel="Notifikasi aksi panel admin" />
    </div>
  );
}
