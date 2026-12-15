"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  getCurrentCitizenProfile,
  subscribeToAuthChanges,
} from "@/services/auth/auth.service";
import type { HomepageCompletedPhoto } from "@/services/public/homepage-supabase.service";
import { EDITORIAL_EASE } from "@/components/public/motion-primitives";
import { buttonVariants } from "@/components/ui/button";

interface ClosingCtaSectionProps {
  photos: HomepageCompletedPhoto[];
  initialAuthenticated?: boolean;
}

interface BentoSlotConfig {
  id: string;
  className: string;
  sizes: string;
  delay: number;
  initialX: number;
  initialY: number;
}

// Asymmetric left bento pair: wide top-left + tall lower-left offset
const LEFT_BENTO_SLOTS: readonly BentoSlotConfig[] = [
  {
    id: "bento-left-top",
    className:
      "absolute top-6 -left-5 h-32 w-44 rounded-2xl shadow-sm md:h-36 md:w-48 lg:top-8 lg:-left-4 lg:h-40 lg:w-64",
    sizes: "(min-width: 1024px) 256px, 192px",
    delay: 0.06,
    initialX: -48,
    initialY: -10,
  },
  {
    id: "bento-left-bottom",
    className:
      "absolute bottom-6 left-8 h-40 w-36 rounded-2xl shadow-sm md:h-44 md:w-40 lg:bottom-8 lg:left-14 lg:h-52 lg:w-48",
    sizes: "(min-width: 1024px) 192px, 160px",
    delay: 0.16,
    initialX: -36,
    initialY: 14,
  },
];

// Asymmetric right bento pair (not a mirror): tall upper-right offset + wide bottom-right
const RIGHT_BENTO_SLOTS: readonly BentoSlotConfig[] = [
  {
    id: "bento-right-top",
    className:
      "absolute top-6 right-8 h-36 w-36 rounded-2xl shadow-sm md:h-40 md:w-40 lg:top-8 lg:right-14 lg:h-48 lg:w-48",
    sizes: "(min-width: 1024px) 192px, 160px",
    delay: 0.1,
    initialX: 36,
    initialY: -12,
  },
  {
    id: "bento-right-bottom",
    className:
      "absolute bottom-6 -right-5 h-32 w-44 rounded-2xl shadow-sm md:h-36 md:w-52 lg:bottom-8 lg:-right-4 lg:h-36 lg:w-64",
    sizes: "(min-width: 1024px) 256px, 208px",
    delay: 0.2,
    initialX: 48,
    initialY: 10,
  },
];

/**
 * Selects up to `limit` unique photos deduplicated by media id and URL,
 * prioritizing distinct projects first and never repeating photos.
 */
function selectUniquePhotos(
  photos: HomepageCompletedPhoto[],
  limit: number
): HomepageCompletedPhoto[] {
  const seenIds = new Set<string>();
  const seenUrls = new Set<string>();
  const seenProjects = new Set<string>();

  const primaryDistinctProject: HomepageCompletedPhoto[] = [];
  const secondaryUniqueMedia: HomepageCompletedPhoto[] = [];

  for (const photo of photos) {
    const normalizedUrl = photo.url.trim();
    if (!normalizedUrl || seenIds.has(photo.id) || seenUrls.has(normalizedUrl)) {
      continue;
    }

    seenIds.add(photo.id);
    seenUrls.add(normalizedUrl);

    const projectKey = photo.projectName.trim().toLowerCase();
    if (projectKey && !seenProjects.has(projectKey)) {
      seenProjects.add(projectKey);
      primaryDistinctProject.push(photo);
    } else {
      secondaryUniqueMedia.push(photo);
    }
  }

  return [...primaryDistinctProject, ...secondaryUniqueMedia].slice(0, limit);
}

export function ClosingCtaSection({
  photos,
  initialAuthenticated = false,
}: ClosingCtaSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isAuth, setIsAuth] = React.useState(initialAuthenticated);

  React.useEffect(() => {
    let isMounted = true;
    const syncAuth = async () => {
      const profile = await getCurrentCitizenProfile();
      if (isMounted) {
        setIsAuth(Boolean(profile));
      }
    };

    const unsubscribe = subscribeToAuthChanges(() => {
      void syncAuth();
    });
    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const uniquePhotos = React.useMemo(() => selectUniquePhotos(photos, 4), [photos]);
  const leftPhotos = uniquePhotos.slice(0, 2);
  const rightPhotos = uniquePhotos.slice(2, 4);

  const reportHref = isAuth
    ? "/user/reports/create"
    : "/login?next=/user/reports/create";

  return (
    <section
      aria-label="Ajakan partisipasi warga"
      className="relative overflow-hidden border-t border-border/60 bg-background py-16 md:py-28 lg:py-32"
    >
      {/* Left Side: up to 2 unique bento photos */}
      {leftPhotos.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-[26%] overflow-hidden md:block lg:w-[29%]"
        >
          {leftPhotos.map((photo, index) => {
            const slot = LEFT_BENTO_SLOTS[index];
            if (!slot) return null;

            return (
              <motion.div
                key={`${slot.id}-${photo.id}`}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, x: slot.initialX, y: slot.initialY }
                }
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.7,
                  delay: prefersReducedMotion ? 0 : slot.delay,
                  ease: EDITORIAL_EASE,
                }}
                className={`${slot.className} overflow-hidden border border-border/50 bg-muted`}
              >
                <Image
                  src={photo.url}
                  alt=""
                  fill
                  sizes={slot.sizes}
                  className="object-cover"
                />
              </motion.div>
            );
          })}

          {/* Gentle inner-edge fade toward center text */}
          <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-background via-background/60 to-transparent lg:w-32" />
        </div>
      )}

      {/* Right Side: up to 2 unique bento photos (asymmetric from left) */}
      {rightPhotos.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[26%] overflow-hidden md:block lg:w-[29%]"
        >
          {rightPhotos.map((photo, index) => {
            const slot = RIGHT_BENTO_SLOTS[index];
            if (!slot) return null;

            return (
              <motion.div
                key={`${slot.id}-${photo.id}`}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, x: slot.initialX, y: slot.initialY }
                }
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.7,
                  delay: prefersReducedMotion ? 0 : slot.delay,
                  ease: EDITORIAL_EASE,
                }}
                className={`${slot.className} overflow-hidden border border-border/50 bg-muted`}
              >
                <Image
                  src={photo.url}
                  alt=""
                  fill
                  sizes={slot.sizes}
                  className="object-cover"
                />
              </motion.div>
            );
          })}

          {/* Gentle inner-edge fade toward center text */}
          <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background via-background/60 to-transparent lg:w-32" />
        </div>
      )}

      {/* Center Content (Headline, Description, and 2 Buttons) */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{
          duration: prefersReducedMotion ? 0 : 0.65,
          ease: EDITORIAL_EASE,
        }}
        className="relative z-10 mx-auto flex max-w-xl flex-col items-center px-4 text-center sm:px-6"
      >
        <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl md:text-[2.5rem]">
          Jadilah Bagian dari Transparansi Pembangunan
        </h2>

        <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
          Ikut awasi pembangunan Bali, sampaikan laporan kendala di lapangan, dan berpartisipasi
          mewujudkan infrastruktur publik yang lebih transparan dan akuntabel.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={reportHref}
            className={buttonVariants({
              variant: "default",
              size: "lg",
              className: "group",
            })}
          >
            <span>Laporkan Proyek</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>

          <Link
            href="/login"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
            })}
          >
            <span>Masuk</span>
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
