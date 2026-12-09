import type { Metadata } from "next";
import { normalizePlannedSortOption } from "@/services/public/planned.service";
import { normalizeBudgetParam } from "@/services/public/project.service";
import { fetchPlannedProjectsFromSupabase } from "@/services/public/planned-supabase.service";
import { PlannedProjectsExplorer } from "@/components/public/planned/planned-projects-explorer";
import { ProjectsErrorState } from "@/components/public/projects/projects-error-state";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rencana Proyek — SOROT",
  description:
    "Daftar rencana proyek pembangunan infrastruktur publik di Provinsi Bali yang berada dalam tahap perencanaan.",
};

interface PlannedProjectsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getSingleParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function PlannedProjectsPage({ searchParams }: PlannedProjectsPageProps) {
  const [params, outcome] = await Promise.all([
    searchParams,
    fetchPlannedProjectsFromSupabase(),
  ]);

  if (!outcome.ok) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 md:py-12 lg:px-8">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Rencana Proyek
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Daftar proyek pembangunan publik di Provinsi Bali yang masih berada pada tahap
            perencanaan dan belum memasuki pelaksanaan konstruksi.
          </p>
        </div>
        <ProjectsErrorState message={outcome.errorMessage} />
      </div>
    );
  }

  const initialFilter = {
    q: getSingleParam(params.q),
    year: getSingleParam(params.year) || "all",
    region: getSingleParam(params.region) || "all",
    category: getSingleParam(params.category) || "all",
    minBudget: normalizeBudgetParam(getSingleParam(params.minBudget)),
    maxBudget: normalizeBudgetParam(getSingleParam(params.maxBudget)),
    sort: normalizePlannedSortOption(getSingleParam(params.sort)),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-12 lg:px-8">
      <PlannedProjectsExplorer projects={outcome.projects} initialFilter={initialFilter} />
    </div>
  );
}
