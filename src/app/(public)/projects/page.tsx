import type { Metadata } from "next";
import {
  normalizeBudgetParam,
  normalizeSortOption,
  normalizeStatusFilter,
} from "@/services/public/project.service";
import { fetchPublicProjectsFromSupabase } from "@/services/public/project-supabase.service";
import { ProjectsErrorState } from "@/components/public/projects/projects-error-state";
import { ProjectsExplorer } from "@/components/public/projects/projects-explorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Proyek Publik — SOROT",
  description:
    "Telusuri dan pantau proyek pembangunan publik di Provinsi Bali lengkap dengan progres fisik, pagu anggaran, status, dan lokasi.",
};

interface PublicProjectsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getSingleParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function PublicProjectsPage({ searchParams }: PublicProjectsPageProps) {
  const [params, outcome] = await Promise.all([
    searchParams,
    fetchPublicProjectsFromSupabase(),
  ]);

  if (!outcome.ok) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 md:py-12 lg:px-8">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Proyek Publik
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Telusuri dan pantau proyek pembangunan publik di Provinsi Bali lengkap dengan progres
            fisik, pagu anggaran, dan status pelaksanaan.
          </p>
        </div>
        <ProjectsErrorState message={outcome.errorMessage} />
      </div>
    );
  }

  const initialFilter = {
    q: getSingleParam(params.q),
    region: getSingleParam(params.region) || "all",
    category: getSingleParam(params.category) || "all",
    status: normalizeStatusFilter(getSingleParam(params.status)),
    minBudget: normalizeBudgetParam(getSingleParam(params.minBudget)),
    maxBudget: normalizeBudgetParam(getSingleParam(params.maxBudget)),
    sort: normalizeSortOption(getSingleParam(params.sort)),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-12 lg:px-8">
      <ProjectsExplorer
        projects={outcome.projects}
        regionOptions={outcome.regionOptions}
        categoryOptions={outcome.categoryOptions}
        initialFilter={initialFilter}
      />
    </div>
  );
}
