"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertTriangle, ChevronRight, Database, Menu, RefreshCw } from "lucide-react";
import { GovernmentSidebar } from "@/components/government/government-sidebar";
import {
  GOVERNMENT_ALL_PAGE_KEYS,
  getGovernmentTutorialConfig,
} from "@/components/government/government-tutorial-steps";
import { GovernmentToastViewport } from "@/components/government/government-toast";
import {
  clearAllPanelTutorials,
  clearTutorialPageCompleted,
  isTutorialPageCompleted,
  markTutorialPageCompleted,
  OnboardingTutorial,
} from "@/components/shared/onboarding-tutorial";
import { TutorialHelpMenu } from "@/components/shared/tutorial-help-menu";
import { notifyGovernment } from "@/services/government/government-toast";
import { useGovernmentData } from "@/services/government/use-government-demo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BreadcrumbSegment {
  label: string;
  href?: string;
}

function buildBreadcrumbs(pathname: string): BreadcrumbSegment[] {
  const segments: BreadcrumbSegment[] = [
    { label: "Panel Instansi", href: "/government/dashboard" },
  ];

  if (pathname === "/government/dashboard") {
    segments.push({ label: "Dashboard" });
    return segments;
  }

  if (pathname === "/government/projects") {
    segments.push({ label: "Proyek" });
    return segments;
  }

  if (pathname === "/government/projects/create") {
    segments.push({ label: "Proyek", href: "/government/projects" });
    segments.push({ label: "Tambah Proyek" });
    return segments;
  }

  if (pathname.startsWith("/government/projects/")) {
    const parts = pathname.split("/").filter(Boolean);
    const projectId = parts[2];
    const subAction = parts[3];

    segments.push({ label: "Proyek", href: "/government/projects" });

    if (subAction === "edit") {
      segments.push({ label: "Detail Proyek", href: `/government/projects/${projectId}` });
      segments.push({ label: "Edit Proyek" });
    } else if (subAction === "progress") {
      segments.push({ label: "Detail Proyek", href: `/government/projects/${projectId}` });
      segments.push({ label: "Perbarui Progres" });
    } else if (subAction === "budget") {
      segments.push({ label: "Detail Proyek", href: `/government/projects/${projectId}` });
      segments.push({ label: "Perbarui Anggaran" });
    } else {
      segments.push({ label: "Detail Proyek" });
    }
    return segments;
  }

  if (pathname === "/government/reports") {
    segments.push({ label: "Laporan Masyarakat" });
    return segments;
  }

  if (pathname.startsWith("/government/reports/")) {
    segments.push({ label: "Laporan Masyarakat", href: "/government/reports" });
    segments.push({ label: "Detail & Tindak Lanjut" });
    return segments;
  }

  if (pathname === "/government/feedbacks") {
    segments.push({ label: "Masukan Warga" });
    return segments;
  }

  if (pathname === "/government/planned") {
    segments.push({ label: "Rencana Proyek" });
    return segments;
  }

  if (pathname === "/government/profile") {
    segments.push({ label: "Profil Instansi" });
    return segments;
  }

  return segments;
}

export function GovernmentShell({
  userId,
  children,
}: {
  userId?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const {
    store,
    isLoading,
    isRefreshing,
    isLiveSupabase,
    error,
    notice,
    refresh,
    activateDemoSession,
  } = useGovernmentData();

  const resolvedUserId = userId || store?.agency.email || "government-user";
  const tutorialConfig = getGovernmentTutorialConfig(pathname);

  useEffect(() => {
    if (!tutorialConfig || isLoading) {
      return;
    }
    const timer = window.setTimeout(() => {
      if (!isTutorialPageCompleted("government", tutorialConfig.pageKey, resolvedUserId)) {
        setIsTutorialOpen(true);
      } else {
        setIsTutorialOpen(false);
      }
    }, 280);
    return () => window.clearTimeout(timer);
  }, [pathname, tutorialConfig, isLoading, resolvedUserId]);

  const handleCompleteTutorial = () => {
    if (tutorialConfig) {
      markTutorialPageCompleted("government", tutorialConfig.pageKey, resolvedUserId);
    }
    setIsTutorialOpen(false);
  };

  const handleReplayCurrentPage = () => {
    if (!tutorialConfig) return;
    clearTutorialPageCompleted("government", tutorialConfig.pageKey, resolvedUserId);
    setIsTutorialOpen(true);
  };

  const handleResetAllPages = () => {
    clearAllPanelTutorials("government", GOVERNMENT_ALL_PAGE_KEYS, resolvedUserId);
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

  const breadcrumbs = buildBreadcrumbs(pathname);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <GovernmentSidebar
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">
        {/* Compact Topbar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              data-tutorial-target="gov-mobile-menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors duration-150 hover:bg-secondary lg:hidden"
              aria-label="Buka menu navigasi instansi"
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

        {/* Agency Suspended / Unverified Banner */}
        {store && store.agency.status !== "verified" && (
          <div className="border-b border-red-200 bg-red-50 px-4 py-2.5 sm:px-6">
            <div className="mx-auto flex max-w-[1280px] items-center gap-2 text-xs font-medium text-red-800">
              <AlertTriangle className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
              <span>
                Instansi Anda sedang ditangguhkan / belum terverifikasi. Perubahan data dinonaktifkan sementara.
              </span>
            </div>
          </div>
        )}

        {/* Connection / Error Notice Banner */}
        {(error || (!isLoading && !isLiveSupabase && notice)) && (
          <div className="border-b border-amber-200 bg-amber-50/90 px-4 py-2.5 sm:px-6">
            <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 text-xs font-medium text-amber-900">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" strokeWidth={1.75} />
                <span>{error || notice}</span>
              </div>
              <div className="flex items-center gap-2">
                {!isLiveSupabase && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isRefreshing}
                    onClick={async () => {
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
                    }}
                    className="h-7 border-amber-300 bg-white px-2.5 text-xs text-amber-900 hover:bg-amber-100"
                  >
                    <Database className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Aktifkan Sesi Demo Instansi
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={isRefreshing}
                  onClick={() => void refresh()}
                  className="h-7 px-2 text-xs text-amber-900 hover:bg-amber-100"
                >
                  <RefreshCw
                    className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
                    strokeWidth={1.75}
                  />
                  Coba Lagi
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main
          data-tutorial-target="gov-main-content"
          className="mx-auto w-full min-w-0 max-w-[1280px] flex-1 px-4 py-6 sm:px-6 lg:py-8"
        >
          {children}
        </main>
      </div>

      <OnboardingTutorial
        key={tutorialConfig?.pageKey ?? "none"}
        isOpen={isTutorialOpen && Boolean(tutorialConfig) && !isLoading}
        steps={tutorialConfig?.steps ?? []}
        onComplete={handleCompleteTutorial}
      />

      <GovernmentToastViewport />
    </div>
  );
}
