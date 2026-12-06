import type { Metadata } from "next";
import { fetchMapProjectsFromSupabase } from "@/services/public/map-supabase.service";
import { PublicMapExplorer } from "@/components/public/map/public-map-explorer";
import { ProjectsErrorState } from "@/components/public/projects/projects-error-state";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Project Map — SOROT",
  description:
    "Peta interaktif persebaran proyek pembangunan infrastruktur publik di seluruh Provinsi Bali.",
};

interface PublicMapPageProps {
  searchParams: Promise<{ project?: string | string[] }>;
}

export default async function PublicMapPage({ searchParams }: PublicMapPageProps) {
  const [outcome, resolvedSearchParams] = await Promise.all([
    fetchMapProjectsFromSupabase(),
    searchParams,
  ]);

  const rawProjectParam = resolvedSearchParams.project;
  const initialProjectQuery = Array.isArray(rawProjectParam)
    ? (rawProjectParam[0] ?? null)
    : (rawProjectParam ?? null);

  if (!outcome.ok) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 md:py-12 lg:px-8">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Project Map
          </h1>
          <p className="text-sm text-muted-foreground">
            Persebaran lokasi proyek pembangunan publik di Provinsi Bali.
          </p>
        </div>
        <ProjectsErrorState message={outcome.errorMessage} />
      </div>
    );
  }

  return (
    <PublicMapExplorer
      key={initialProjectQuery ?? "all"}
      collection={outcome.collection}
      totalProjectsCount={outcome.totalProjectsCount}
      unmappedProjectsCount={outcome.unmappedProjectsCount}
      initialProjectQuery={initialProjectQuery}
    />
  );
}
