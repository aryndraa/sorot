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
import { EDITORIAL_EASE, Reveal } from "@/components/public/motion-primitives";
import { buttonVariants } from "@/components/ui/button";

interface ClosingCtaSectionProps {
  photos: HomepageCompletedPhoto[];
  initialAuthenticated?: boolean;
}

function pickPhotos(
  photos: HomepageCompletedPhoto[],
  count: number
): HomepageCompletedPhoto[] {
  if (photos.length === 0) return [];
  return Array.from({ length: count }, (_, idx) => photos[idx % photos.length]!);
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

  const hasPhotos = photos.length > 0;
  const bentoPhotos = React.useMemo(() => pickPhotos(photos, 4), [photos]);

  const reportHref = isAuth
    ? "/user/reports/create"
    : "/login?next=/user/reports/create";
  const secondaryHref = isAuth ? "/user/dashboard" : "/login";
  const secondaryLabel = isAuth ? "Dashboard Warga" : "Masuk";

  return (
    <section
      aria-label="Ajakan partisipasi warga"
      className="relative overflow-hidden border-t border-border/60 bg-background py-20 md:py-28"
    >
      {/* Left Side: 2 Simple Tilted Bento Photo Cards (large square bottom, fade-in on load) */}
      {hasPhotos && (
        <motion.div
          aria-hidden="true"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.7, ease: EDITORIAL_EASE }}
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-[28%] overflow-hidden md:block lg:w-[30%]"
        >
          <div className="absolute top-[42%] -left-16 flex -translate-y-1/2 rotate-[28deg] flex-col items-start gap-5">
            <div className="h-48 w-64 rounded-2xl bg-muted p-1.5 shadow-sm lg:h-52 lg:w-72">
              <div className="relative h-full w-full overflow-hidden rounded-xl bg-card">
                <Image
                  src={bentoPhotos[0]!.url}
                  alt=""
                  fill
                  sizes="288px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="h-80 w-80 rounded-2xl bg-muted p-1.5 shadow-sm lg:h-96 lg:w-96">
              <div className="relative h-full w-full overflow-hidden rounded-xl bg-card">
                <Image
                  src={bentoPhotos[1]!.url}
                  alt=""
                  fill
                  sizes="384px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          {/* Soft gradient fade toward center */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-background/45 to-background" />
        </motion.div>
      )}

      {/* Right Side: 2 Mirrored Tilted Bento Photo Cards (large square bottom, fade-in on load) */}
      {hasPhotos && (
        <motion.div
          aria-hidden="true"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.7, ease: EDITORIAL_EASE }}
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[28%] overflow-hidden md:block lg:w-[30%]"
        >
          <div className="absolute top-[42%] -right-16 flex -translate-y-1/2 -rotate-[28deg] flex-col items-end gap-5">
            <div className="h-48 w-64 rounded-2xl bg-muted p-1.5 shadow-sm lg:h-52 lg:w-72">
              <div className="relative h-full w-full overflow-hidden rounded-xl bg-card">
                <Image
                  src={bentoPhotos[2]!.url}
                  alt=""
                  fill
                  sizes="288px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="h-80 w-80 rounded-2xl bg-muted p-1.5 shadow-sm lg:h-96 lg:w-96">
              <div className="relative h-full w-full overflow-hidden rounded-xl bg-card">
                <Image
                  src={bentoPhotos[3]!.url}
                  alt=""
                  fill
                  sizes="384px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          {/* Soft gradient fade toward center */}
          <div className="absolute inset-0 bg-gradient-to-l from-transparent via-background/45 to-background" />
        </motion.div>
      )}

      {/* Center Content (Headline, Description, and 2 Buttons) */}
      <Reveal className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-4 text-center sm:px-6">
        <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl md:text-[2.5rem]">
          Jadilah Bagian dari Transparansi Pembangunan
        </h2>

        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Laporkan proyek yang bermasalah atau mengalami keterlambatan serta ikut awasi setiap
          pembangunan infrastruktur publik di seluruh Bali secara transparan.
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
            href={secondaryHref}
            className={buttonVariants({
              variant: "outline",
              size: "lg",
            })}
          >
            <span>{secondaryLabel}</span>
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
