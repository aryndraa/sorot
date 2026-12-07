"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

const PUBLIC_NAV_ITEMS = [
  { label: "Beranda", href: "/" },
  { label: "Proyek", href: "/projects" },
  { label: "Planned", href: "/planned" },
  { label: "Alokasi Dana", href: "/#alokasi-dana" },
  { label: "Peta Bali", href: "/map" },
  { label: "Berita", href: "/news" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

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

  return (
    <header className="sticky top-0 z-50 h-16 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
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

        {/* Clean borderless desktop links */}
        <nav aria-label="Navigasi publik utama" className="hidden items-center gap-7 md:flex">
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

        {/* Right actions: Masuk + Signal Red Pill CTA (Single Light Theme) */}
        <div className="hidden items-center gap-2 md:flex">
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
            href="/user/reports/create"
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
            <Link
              href="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className={buttonVariants({ variant: "outline", className: "w-full" })}
            >
              Masuk
            </Link>
            <Link
              href="/user/reports/create"
              onClick={() => setIsMobileMenuOpen(false)}
              className={buttonVariants({ variant: "default", className: "w-full" })}
            >
              <span>Sampaikan Laporan</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
