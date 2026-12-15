import type { Metadata } from "next";
import { fetchMapProjectsFromSupabase } from "@/services/public/map-supabase.service";
import { fetchBudgetMapProjectsFromSupabase } from "@/services/public/budget-map-supabase.service";
import { PublicMapExplorer, type MapViewMode } from "@/components/public/map/public-map-explorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Peta Proyek Bali — SOROT",
  description:
    "Peta interaktif persebaran lokasi proyek dan sebaran pagu anggaran pembangunan di seluruh Provinsi Bali.",
};

interface PublicMapPageProps {
  searchParams: Promise<{
    project?: string | string[];
    mode?: string | string[];
  }>;
}

export default async function PublicMapPage({ searchParams }: PublicMapPageProps) {
  const [outcome, budgetProjects, resolvedSearchParams] = await Promise.all([
    fetchMapProjectsFromSupabase(),
    fetchBudgetMapProjectsFromSupabase(),
    searchParams,
  ]);

  const rawProjectParam = resolvedSearchParams.project;
  const initialProjectQuery = Array.isArray(rawProjectParam)
    ? (rawProjectParam[0] ?? null)
    : (rawProjectParam ?? null);

  const rawModeParam = Array.isArray(resolvedSearchParams.mode)
    ? resolvedSearchParams.mode[0]
    : resolvedSearchParams.mode;
  const initialMode: MapViewMode =
    rawModeParam === "budget" && !initialProjectQuery ? "budget" : "projects";

  if (!outcome.ok) {
    return (
      <PublicMapExplorer
        key={`${initialMode}-${initialProjectQuery ?? "all"}`}
        collection={{ type: "FeatureCollection", features: [] }}
        totalProjectsCount={0}
        unmappedProjectsCount={0}
        initialProjectQuery={initialProjectQuery}
        initialMode={initialMode}
        budgetProjects={budgetProjects}
        projectsErrorMessage={outcome.errorMessage}
      />
    );
  }

  return (
    <PublicMapExplorer
      key={`${initialMode}-${initialProjectQuery ?? "all"}`}
      collection={outcome.collection}
      totalProjectsCount={outcome.totalProjectsCount}
      unmappedProjectsCount={outcome.unmappedProjectsCount}
      initialProjectQuery={initialProjectQuery}
      initialMode={initialMode}
      budgetProjects={budgetProjects}
    />
  );
}
