import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BALI_REGIONS } from "@/lib/constants/project-status";

const QUICK_PILL_LINKS = [
  { label: "Beranda", href: "/" },
  { label: "Proyek", href: "/projects" },
  { label: "Alokasi Dana", href: "/#alokasi-dana" },
  { label: "Peta Bali", href: "/map" },
  { label: "Berita", href: "/#berita" },
  { label: "Sampaikan Laporan", href: "/user/reports/create" },
  { label: "Portal Instansi", href: "/login?role=government" },
] as const;

export function Footer() {
  return (
    <footer className="mt-8 rounded-t-3xl bg-surface-dark text-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Brand, description & quick pill navigation */}
          <div className="space-y-5 lg:col-span-6">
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

            {/* Bordered quick pill links */}
            <div className="flex flex-wrap gap-2">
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
            </div>
          </div>

          {/* Right: 9 Bali regions + official disclaimer */}
          <div className="space-y-6 lg:col-span-6">
            <div className="space-y-3">
              <h3 className="text-xs font-medium text-zinc-200">
                Cakupan 9 Kabupaten &amp; Kota Provinsi Bali
              </h3>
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

            <p className="rounded-2xl border border-white/10 bg-surface-dark-elevated p-4 text-xs leading-relaxed text-zinc-200">
              Disclaimer: Laporan masyarakat merupakan masukan untuk proses verifikasi instansi
              berwenang, bukan bukti otomatis terjadinya pelanggaran.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-6 text-xs text-zinc-300 sm:flex-row sm:items-center">
          <p>&copy; 2026 SOROT — Platform Transparansi Pembangunan Provinsi Bali.</p>
          <p>Techomfest 2026 · Data Publik Terbuka</p>
        </div>
      </div>
    </footer>
  );
}
