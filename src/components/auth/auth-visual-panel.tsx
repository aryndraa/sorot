"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { motion, useReducedMotion } from "motion/react";

const AUTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function AuthVisualPanel() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.aside
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: AUTH_EASE }}
      className="relative hidden flex-col justify-between overflow-hidden rounded-3xl bg-surface-dark p-8 text-white lg:col-span-5 lg:flex xl:p-10"
    >
      {/* Background Bali Infrastructure Documentation Photo */}
      <Image
        src="/assets/images/hero-bali-infra.jpg"
        alt="Dokumentasi pembangunan infrastruktur publik Provinsi Bali"
        fill
        priority
        sizes="(max-width: 1024px) 0vw, 42vw"
        className="object-cover object-center"
      />

      {/* Dark Atmospheric Overlay */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/70 to-black/45"
        aria-hidden="true"
      />

      {/* Top Row: Brand SOROT Bali + Back to Home Pill */}
      <div className="relative z-10 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <BrandLogo tone="dark" size="md" />
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>

      {/* Bottom Editorial Statement (Zero Eyebrow Badge) */}
      <div className="relative z-10 space-y-3">
        <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight text-white xl:text-4xl">
          Partisipasi Warga Menjaga Pembangunan Bali Tetap Terbuka.
        </h2>
        <p className="text-sm font-medium leading-relaxed text-zinc-200 xl:text-base">
          Laporkan kendala proyek infrastruktur di wilayah Anda dan pantau tindak lanjut dari
          instansi berwenang secara transparan.
        </p>
      </div>
    </motion.aside>
  );
}
