import type { Metadata } from "next";
import { MOCK_PROJECTS } from "@/lib/constants/mock-projects";
import { normalizePlannedSortOption } from "@/services/public/planned.service";
import { PlannedProjectsExplorer } from "@/components/public/planned/planned-projects-explorer";

export const metadata: Metadata = {
  title: "Planned Projects — SOROT",
  description:
    "Daftar rencana proyek pembangunan infrastruktur publik di Provinsi Bali untuk tahun anggaran mendatang.",
};

interface PlannedProjectsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getSingleParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function PlannedProjectsPage({ searchParams }: PlannedProjectsPageProps) {
  const params = await searchParams;

  const initialFilter = {
    q: getSingleParam(params.q),
    region: getSingleParam(params.region) || "all",
    category: getSingleParam(params.category) || "all",
    sort: normalizePlannedSortOption(getSingleParam(params.sort)),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-12 lg:px-8">
      <PlannedProjectsExplorer projects={MOCK_PROJECTS} initialFilter={initialFilter} />
    </div>
  );
}
