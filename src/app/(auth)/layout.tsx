import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthVisualPanel } from "@/components/auth/auth-visual-panel";
import { BrandLogo } from "@/components/shared/brand-logo";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="grid min-h-screen grid-cols-1 gap-4 bg-background p-3 md:p-4 lg:grid-cols-12">
      {/* Left Column (Desktop): Inset Dark Editorial Panel */}
      <AuthVisualPanel />

      {/* Right Column: Clean White Form Canvas */}
      <div className="flex flex-col justify-between bg-background px-4 py-6 sm:px-8 md:px-12 lg:col-span-7">
        {/* Compact Mobile Auth Header (< lg) */}
        <header className="flex items-center justify-between border-b border-border pb-6 lg:hidden">
          <Link
            href="/"
            className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <BrandLogo tone="light" size="sm" />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Beranda</span>
          </Link>
        </header>

        {/* Centered Form Wrapper */}
        <main className="mx-auto my-auto w-full max-w-[440px] py-8 lg:py-4">{children}</main>

        {/* Quiet Legal Footer */}
        <p className="text-center w-full  text-xs font-medium text-muted-foreground ">
          &copy; 2026 SOROT Provinsi Bali · Portal Transparansi Pembangunan Publik
        </p>
      </div>
    </div>
  );
}
