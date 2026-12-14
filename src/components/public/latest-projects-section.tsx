"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowUpRight, FolderOpen, RotateCcw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { EDITORIAL_EASE, Reveal, SPRING_PILL_TRANSITION } from "@/components/public/motion-primitives";
import { ProjectCard } from "@/components/public/project-card";
import type { PublicProjectSummary } from "@/types/project.types";

const FILTER_TABS = [
  "Semua",
  "Jalan & Jembatan",
  "Drainase & Air Bersih",
  "Sekolah & Kesehatan",
  "Fasilitas Umum",
] as const;

type FilterTab = (typeof FILTER_TABS)[number];

function matchesFilterTab(category: string, tab: FilterTab): boolean {
  if (tab === "Semua") return true;
  if (tab === "Drainase & Air Bersih") {
    return category === "Drainase" || category === "Air Bersih & Sanitasi";
  }
  if (tab === "Sekolah & Kesehatan") {
    return category === "Pendidikan & Kesehatan";
  }
  return category === tab;
}

interface LatestProjectsSectionProps {
  projects: PublicProjectSummary[];
  errorMessage?: string | null;
}

export function LatestProjectsSection({
  projects,
  errorMessage = null,
}: LatestProjectsSectionProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = React.useState<FilterTab>("Semua");

  const filteredProjects = React.useMemo(() => {
    return projects
      .filter((project) => matchesFilterTab(project.category, selectedCategory))
      .slice(0, 6);
  }, [projects, selectedCategory]);

  return (
    <section className="space-y-8 py-14 md:py-20">
      {/* Split Header + Sliding Monochrome Pill Filter Tabs */}
      <Reveal className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="space-y-1.5">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Pembangunan Terbaru
          </h2>
          <p className="text-sm text-muted-foreground">
            Proyek infrastruktur &amp; fasilitas umum terkini di Provinsi Bali.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter kategori proyek"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {FILTER_TABS.map((category) => {
            const isSelected = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "relative whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "text-background"
                    : "bg-muted text-foreground/80 hover:text-foreground"
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : "latest-projects-filter-pill"}
                    transition={SPRING_PILL_TRANSITION}
                    className="absolute inset-0 rounded-full bg-foreground"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>
      </Reveal>

      {errorMessage ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-red-200 bg-red-50/70 px-6 py-12 text-center"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-card text-primary shadow-xs">
            <AlertCircle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="text-sm font-bold text-red-900">Gagal memuat proyek terbaru</p>
            <p className="text-xs text-red-800">{errorMessage}</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => router.refresh()}>
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Coba Muat Ulang</span>
          </Button>
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl bg-muted px-6 py-12 text-center">
          <FolderOpen
            className="h-7 w-7 text-muted-foreground"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              Belum ada proyek pembangunan terdaftar
            </p>
            <p className="text-xs text-muted-foreground">
              Saat ini belum terdapat proyek pembangunan publik yang tercatat di database.
            </p>
          </div>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl bg-muted px-6 py-12 text-center">
          <FolderOpen
            className="h-7 w-7 text-muted-foreground"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              Belum ada proyek pada kategori ini
            </p>
            <p className="text-xs text-muted-foreground">
              Pilih kategori lain untuk melihat pembaruan proyek terbaru di Bali.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSelectedCategory("Semua")}
          >
            Tampilkan Semua
          </Button>
        </div>
      ) : (
        <motion.div
          key={selectedCategory}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
          className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredProjects.map((project, index) => (
            <Reveal key={project.id} delay={index * 0.07} y={24} duration={0.95} className="h-full">
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </motion.div>
      )}

      <div className="flex justify-center pt-2">
        <Link
          href="/projects"
          className={buttonVariants({ variant: "dark", size: "lg", className: "group" })}
        >
          <span>Jelajahi Seluruh Proyek di Bali</span>
          <ArrowUpRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </Link>
      </div>
    </section>
  );
}
