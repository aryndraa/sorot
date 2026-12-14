import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { fetchPublicProjectDetailFromSupabase } from "@/services/public/project-detail-supabase.service";
import { ProjectDetailView } from "@/components/public/projects/project-detail-view";
import { ProjectsErrorState } from "@/components/public/projects/projects-error-state";

export const dynamic = "force-dynamic";

interface ProjectDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    feedback?: string | string[];
    report?: string | string[];
  }>;
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const outcome = await fetchPublicProjectDetailFromSupabase(id);

  if (outcome.status !== "ok") {
    return {
      title:
        outcome.status === "not_found"
          ? "Proyek Tidak Ditemukan — SOROT"
          : "Detail Proyek — SOROT",
    };
  }

  return {
    title: `${outcome.data.project.name} — SOROT`,
    description:
      outcome.data.project.description ||
      `Detail proyek ${outcome.data.project.code} di ${outcome.data.project.region}.`,
  };
}

export default async function PublicProjectDetailPage({
  params,
  searchParams,
}: ProjectDetailPageProps) {
  const [{ id }, resolvedSearchParams] = await Promise.all([params, searchParams]);
  const outcome = await fetchPublicProjectDetailFromSupabase(id);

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

  const rawFeedbackParam = resolvedSearchParams.feedback;
  const feedbackParam = Array.isArray(rawFeedbackParam)
    ? (rawFeedbackParam[0] ?? null)
    : (rawFeedbackParam ?? null);
  const initialOpenFeedback = feedbackParam === "open";

  const rawReportParam = resolvedSearchParams.report;
  const reportParam = Array.isArray(rawReportParam)
    ? (rawReportParam[0] ?? null)
    : (rawReportParam ?? null);
  const initialOpenReport = reportParam === "open";

  if (outcome.status === "not_found") {
    notFound();
  }

  if (outcome.status === "error") {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 md:py-12 lg:px-8">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Kembali ke Daftar Proyek</span>
        </Link>
        <ProjectsErrorState message={outcome.errorMessage} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12 lg:px-8">
      <ProjectDetailView
        detail={outcome.data}
        isAuthenticated={isAuthenticated}
        initialOpenFeedback={initialOpenFeedback}
        initialOpenReport={initialOpenReport}
      />
    </div>
  );
}
