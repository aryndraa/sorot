import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CreateReportForm } from "@/components/user/create-report-form";
import { ProjectsErrorState } from "@/components/public/projects/projects-error-state";
import type { PublicProjectSummary } from "@/types/project.types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buat Laporan — SOROT",
  description:
    "Kirim laporan kendala proyek pembangunan infrastruktur publik di Bali kepada instansi pelaksana.",
};

interface CreateUserReportPageProps {
  searchParams: Promise<{ project?: string | string[] }>;
}

export default async function CreateUserReportPage({
  searchParams,
}: CreateUserReportPageProps) {
  const resolvedSearchParams = await searchParams;
  const rawProjectParam = resolvedSearchParams.project;
  const projectParam = Array.isArray(rawProjectParam)
    ? (rawProjectParam[0] ?? "").trim()
    : (rawProjectParam ?? "").trim();

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const nextPath = projectParam
      ? `/user/reports/create?project=${encodeURIComponent(projectParam)}`
      : "/user/reports/create";
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const { data: projectRows, error: projectsError } = await supabase
    .from("projects")
    .select(
      `
      id,
      code,
      name,
      description,
      status,
      progress,
      budget_ceiling,
      realization,
      end_date,
      latitude,
      longitude,
      is_planned,
      updated_at,
      agencies!projects_agency_id_fkey ( name ),
      regions!projects_region_id_fkey ( name ),
      project_categories!projects_category_id_fkey ( name )
    `
    )
    .order("updated_at", { ascending: false });

  if (projectsError) {
    return (
      <div className="space-y-4">
        <ProjectsErrorState message="Gagal memuat daftar proyek dan koordinat dari database." />
      </div>
    );
  }

  const allProjects: PublicProjectSummary[] = (projectRows ?? []).map((row) => {
    const agencyRelation = Array.isArray(row.agencies) ? row.agencies[0] : row.agencies;
    const regionRelation = Array.isArray(row.regions) ? row.regions[0] : row.regions;
    const categoryRelation = Array.isArray(row.project_categories)
      ? row.project_categories[0]
      : row.project_categories;

    const rawLat = row.latitude;
    const rawLng = row.longitude;
    const parsedLat = rawLat !== null && rawLat !== undefined ? Number(rawLat) : Number.NaN;
    const parsedLng = rawLng !== null && rawLng !== undefined ? Number(rawLng) : Number.NaN;

    return {
      id: row.id,
      code: row.code,
      name: row.name,
      category: categoryRelation?.name ?? "Lainnya",
      region: regionRelation?.name ?? "Provinsi Bali",
      agency: agencyRelation?.name ?? "Instansi Belum Terverifikasi",
      budgetCeiling: Number(row.budget_ceiling ?? 0),
      realization: Number(row.realization ?? 0),
      progress: Number(row.progress ?? 0),
      status: row.status,
      contractor: "-",
      startDate: "",
      endDate: row.end_date,
      latitude: Number.isFinite(parsedLat) ? parsedLat : Number.NaN,
      longitude: Number.isFinite(parsedLng) ? parsedLng : Number.NaN,
      fundingSource: "-",
      description: row.description ?? "",
      imageUrl: "/assets/images/hero-bali-infra.jpg",
      isPlanned: Boolean(row.is_planned),
      updatedAt: row.updated_at,
    };
  });

  const reportableProjects = allProjects.filter(
    (item) => !item.isPlanned && item.status !== "planned"
  );

  const normalizedParam = projectParam.toLowerCase();
  const matchedProject = normalizedParam
    ? (allProjects.find(
        (item) =>
          item.code.toLowerCase() === normalizedParam ||
          item.id.toLowerCase() === normalizedParam
      ) ?? null)
    : null;

  const isMatchedPlanned = Boolean(
    matchedProject && (matchedProject.isPlanned || matchedProject.status === "planned")
  );
  const lockedProject = isMatchedPlanned ? null : matchedProject;
  const blockedPlannedProject =
    isMatchedPlanned && matchedProject
      ? { code: matchedProject.code, name: matchedProject.name }
      : null;

  return (
    <CreateReportForm
      projects={reportableProjects}
      lockedProject={lockedProject}
      blockedPlannedProject={blockedPlannedProject}
    />
  );
}
