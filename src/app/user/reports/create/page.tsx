import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { fetchPublicProjectsFromSupabase } from "@/services/public/project-supabase.service";
import { CreateReportForm } from "@/components/user/create-report-form";
import { ProjectsErrorState } from "@/components/public/projects/projects-error-state";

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

  let isAuthenticated = false;
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isAuthenticated = Boolean(user);
  } catch {
    isAuthenticated = false;
  }

  if (!isAuthenticated) {
    const nextPath = projectParam
      ? `/user/reports/create?project=${encodeURIComponent(projectParam)}`
      : "/user/reports/create";
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const outcome = await fetchPublicProjectsFromSupabase();

  if (!outcome.ok) {
    return (
      <div className="space-y-4">
        <ProjectsErrorState message={outcome.errorMessage} />
      </div>
    );
  }

  const normalizedParam = projectParam.toLowerCase();
  const lockedProject = normalizedParam
    ? (outcome.projects.find(
        (item) =>
          item.code.toLowerCase() === normalizedParam ||
          item.id.toLowerCase() === normalizedParam
      ) ?? null)
    : null;

  return (
    <CreateReportForm
      projects={outcome.projects}
      lockedProject={lockedProject}
    />
  );
}
