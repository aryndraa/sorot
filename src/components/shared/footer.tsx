import Link from "next/link";
import { ArrowUpRight, Globe } from "lucide-react";
import { BALI_REGIONS } from "@/lib/constants/project-status";

const QUICK_PILL_LINKS = [
  { label: "Beranda", href: "/" },
  { label: "Proyek", href: "/projects" },
  { label: "Rencana", href: "/planned" },
  { label: "Peta Bali", href: "/map" },
  { label: "Berita", href: "/news" },
  { label: "Sampaikan Laporan", href: "/user/reports/create" },
] as const;

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4" aria-hidden="true">
      <rect x="2.5" y="5" width="19" height="14" rx="4" />
      <polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none" />
    </svg>
  );
}

function GlobeIcon() {
  return <Globe className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />;
}

const SOCIAL_CHANNELS = [
  { label: "Instagram resmi SOROT", Icon: InstagramIcon },
  { label: "YouTube resmi SOROT", Icon: YoutubeIcon },
  { label: "Portal web resmi SOROT", Icon: GlobeIcon },
] as const;

export function Footer() {
  return (
    <footer className="mt-8 rounded-t-3xl bg-surface-dark text-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Kolom 1: Brand & Social */}
          <div className="space-y-5 md:col-span-2 lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                  <rect x="4" y="13" width="3.5" height="7" rx="1.5" fill="currentColor" />
                  <rect x="10.25" y="8" width="3.5" height="12" rx="1.5" fill="currentColor" />
                  <rect x="16.5" y="4" width="3.5" height="16" rx="1.5" className="fill-primary" />
                </svg>
              </span>
              <span className="font-heading text-base font-semibold tracking-tight text-white">
                SOROT
              </span>
              <span className="text-xs text-zinc-200">Provinsi Bali</span>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-zinc-200">
              Platform transparansi pembangunan publik Provinsi Bali untuk memantau progres fisik,
              serapan anggaran, dan tindak lanjut laporan warga secara terbuka.
            </p>

            {/* Media Sosial (struktur siap tanpa tautan palsu) */}
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {SOCIAL_CHANNELS.map(({ label, Icon }) => (
                  <span
                    key={label}
                    aria-label={`${label} (tautan belum tersedia)`}
                    title="Tautan media sosial resmi belum tersedia"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-zinc-300"
                  >
                    <Icon />
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Kolom 2: Navigasi */}
          <div className="space-y-4 lg:col-span-4">
            <h3 className="text-xs font-medium text-zinc-200">Navigasi</h3>
            <nav aria-label="Navigasi footer" className="flex flex-wrap gap-2">
              {QUICK_PILL_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-3 w-3 opacity-70" strokeWidth={1.75} aria-hidden="true" />
                </Link>
              ))}
            </nav>
          </div>

          {/* Kolom 3: Wilayah Bali */}
          <div className="space-y-4 lg:col-span-3">
            <h3 className="text-xs font-medium text-zinc-200">Wilayah Bali</h3>
            <div className="flex flex-wrap gap-2">
              {BALI_REGIONS.map((region) => (
                <Link
                  key={region}
                  href={`/projects?region=${encodeURIComponent(region)}`}
                  className="rounded-full border border-white/10 bg-surface-dark-elevated px-3 py-1 text-xs text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                  {region.replace("Kabupaten ", "")}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-6 text-xs text-zinc-300 sm:flex-row sm:items-center">
          <p>&copy; 2026 SOROT — Platform Transparansi Pembangunan Provinsi Bali.</p>
          <p>Techomfest 2026</p>
        </div>
      </div>
    </footer>
  );
}
