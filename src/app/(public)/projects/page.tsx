import type { Metadata } from "next";
import { MOCK_PROJECTS } from "@/lib/constants/mock-projects";
import { normalizeSortOption, normalizeStatusFilter } from "@/services/public/project.service";
import { ProjectsExplorer } from "@/components/public/projects/projects-explorer";

export const metadata: Metadata = {
  title: "Public Projects — SOROT",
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
  const params = await searchParams;

  const rawPage = Number.parseInt(getSingleParam(params.page), 10);
  const initialPage = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const initialFilter = {
    q: getSingleParam(params.q),
    region: getSingleParam(params.region) || "all",
    category: getSingleParam(params.category) || "all",
    status: normalizeStatusFilter(getSingleParam(params.status)),
    sort: normalizeSortOption(getSingleParam(params.sort)),
    page: initialPage,
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-12 lg:px-8">
      <ProjectsExplorer projects={MOCK_PROJECTS} initialFilter={initialFilter} />
    </div>
  );
}

