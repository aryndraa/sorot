"use client";

import Link from "next/link";
import { CalendarClock, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProjectStatusBadge } from "@/components/shared/status-badge";
import { formatCurrencyFull } from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import { useGovernmentDemoStore } from "@/services/government/use-government-demo";

export function PlannedProjectsView() {
  const store = useGovernmentDemoStore();

  if (!store) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
    );
  }

  const plannedProjects = store.projects.filter(
    (project) => project.isPlanned || project.status === "planned"
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Rencana Proyek Pembangunan
          </h1>
          <p className="mt-1.5 text-sm font-medium text-zinc-600">
            Daftar paket proyek pra-konstruksi dan rencana anggaran mendatang milik{" "}
            {store.agency.shortName}.
          </p>
        </div>

        <Link href="/government/projects/create" className={buttonVariants()}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          Tambah Rencana Proyek
        </Link>
      </div>

      {plannedProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <CalendarClock className="h-7 w-7 text-zinc-500" strokeWidth={1.75} />
          <p className="mt-3 text-base font-bold text-foreground">
            Belum ada proyek berstatus Direncanakan
          </p>
          <p className="mt-1 text-sm font-medium text-zinc-600">
            Tambahkan proyek baru dan centang opsi Rencana Proyek agar muncul di daftar ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {plannedProjects.map((project) => (
            <article
              key={project.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-zinc-600 tabular-nums">
                    {project.code} · {project.region}
                  </span>
                  <ProjectStatusBadge status={project.status} />
                </div>

                <Link
                  href={`/government/projects/${project.id}`}
                  className="mt-2.5 block text-base font-bold text-foreground transition-colors duration-150 hover:text-primary"
                >
                  {project.name}
                </Link>

                <p className="mt-2 text-sm font-medium leading-relaxed text-zinc-600">
                  {project.description}
                </p>
              </div>

              <div className="mt-4 space-y-2 border-t border-border pt-4 text-xs font-medium text-zinc-700">
                <div className="flex justify-between gap-2 tabular-nums">
                  <span className="text-zinc-600">Estimasi Pagu</span>
                  <span className="font-bold text-foreground">
                    {formatCurrencyFull(project.budgetCeiling)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-600">Rencana Jadwal</span>
                  <span className="font-bold text-foreground">
                    {formatDateId(project.startDate)} — {formatDateId(project.endDate)}
                  </span>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Link
                    href={`/government/projects/${project.id}/edit`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Edit Rencana
                  </Link>
                  <Link
                    href={`/government/projects/${project.id}`}
                    className={buttonVariants({ variant: "dark", size: "sm" })}
                  >
                    Lihat Detail
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
