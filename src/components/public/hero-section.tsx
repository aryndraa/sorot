"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { buttonVariants } from "@/components/ui/button";
import { CountUpNumber, EDITORIAL_EASE } from "@/components/public/motion-primitives";

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="py-12 md:py-16">
      {/* Top Editorial Split: Line-Masked Headline (Left) + Intro & Key Figure (Right) */}
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[56px] lg:leading-[1.12]">
            {/* Line 1 Masked Glide */}
            <span className="block overflow-hidden py-0.5">
              <motion.span
                initial={prefersReducedMotion ? false : { y: "105%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.95, delay: 0.05, ease: EDITORIAL_EASE }}
                className="inline-flex flex-wrap items-center gap-x-3 gap-y-2 will-change-transform"
              >
                <span>Pantau</span>
                <motion.span
                  animate={prefersReducedMotion ? undefined : { y: [0, -3, 0] }}
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : { duration: 6, repeat: Infinity, ease: "easeInOut" }
                  }
                  className="relative hidden h-9 w-20 overflow-hidden rounded-full bg-muted align-middle will-change-transform sm:inline-block lg:h-11 lg:w-24"
                >
                  <motion.span
                    initial={prefersReducedMotion ? false : { scale: 1.16 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.5, delay: 0.1, ease: EDITORIAL_EASE }}
                    className="relative block h-full w-full"
                  >
                    <Image
                      src="/assets/images/project-road-bali.jpg"
                      alt="Infrastruktur jalan di Bali"
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </motion.span>
                </motion.span>
                <span>Proyek</span>
              </motion.span>
            </span>

            {/* Line 2 Masked Glide */}
            <span className="block overflow-hidden py-0.5">
              <motion.span
                initial={prefersReducedMotion ? false : { y: "105%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.95, delay: 0.18, ease: EDITORIAL_EASE }}
                className="inline-flex flex-wrap items-center gap-x-3 gap-y-2 will-change-transform"
              >
                <span>Publik Bali.</span>
                <motion.span
                  animate={prefersReducedMotion ? undefined : { y: [0, 3, 0] }}
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : { duration: 6.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }
                  }
                  className="relative hidden h-9 w-20 overflow-hidden rounded-full bg-muted align-middle will-change-transform sm:inline-block lg:h-11 lg:w-24"
                >
                  <motion.span
                    initial={prefersReducedMotion ? false : { scale: 1.16 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.5, delay: 0.22, ease: EDITORIAL_EASE }}
                    className="relative block h-full w-full"
                  >
                    <Image
                      src="/assets/images/project-facility-bali.jpg"
                      alt="Fasilitas publik di Bali"
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </motion.span>
                </motion.span>
              </motion.span>
            </span>
          </h1>
        </div>

        <div className="space-y-5 lg:col-span-4">
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.22, ease: EDITORIAL_EASE }}
            className="text-sm leading-relaxed text-muted-foreground will-change-transform"
          >
            SOROT membuka data progres fisik, jadwal pengerjaan, dan alokasi dana proyek publik di 9
            kabupaten dan kota di Bali agar dapat diawasi langsung oleh warga tanpa wajib login.
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.34, ease: EDITORIAL_EASE }}
            className="flex flex-wrap items-center justify-between gap-4 will-change-transform"
          >
            <div className="flex items-center gap-2.5">
              <CountUpNumber
                value={128}
                suffix="+"
                className="text-3xl font-bold tracking-tight text-foreground"
              />
              <span className="text-xs leading-tight text-muted-foreground">
                Proyek publik
                <br />
                terdata di Bali
              </span>
            </div>

            <Link
              href="/projects"
              className={buttonVariants({ variant: "default", size: "sm", className: "group" })}
            >
              <span>Telusuri Proyek</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Bottom Asymmetric 2-Image Showcase: Outer Frame Glides Up + Inner Image Slow Settle */}
      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-12">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.05, delay: 0.22, ease: EDITORIAL_EASE }}
          className="relative h-[260px] overflow-hidden rounded-2xl bg-muted will-change-transform sm:h-[320px] md:col-span-4 md:h-[380px]"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.65, delay: 0.22, ease: EDITORIAL_EASE }}
            className="relative h-full w-full will-change-transform"
          >
            <Image
              src="/assets/images/project-drainage-bali.jpg"
              alt="Pengerjaan revitalisasi drainase publik di Bali"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover"
            />
          </motion.div>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.05, delay: 0.34, ease: EDITORIAL_EASE }}
          className="relative h-[260px] overflow-hidden rounded-2xl bg-muted will-change-transform sm:h-[320px] md:col-span-8 md:h-[380px]"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.7, delay: 0.34, ease: EDITORIAL_EASE }}
            className="relative h-full w-full will-change-transform"
          >
            <Image
              src="/assets/images/hero-bali-infra.jpg"
              alt="Koridor pedestrian dan jalan publik Provinsi Bali"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 67vw"
              className="object-cover"
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
