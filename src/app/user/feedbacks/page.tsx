import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  MOCK_USER_FEEDBACKS,
  type UserFeedbackItem,
} from "@/services/user/feedbacks.service";
import { UserFeedbacksView } from "@/components/user/user-feedbacks-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Feedbacks — SOROT",
  description: "Daftar masukan dan pertanyaan yang telah Anda kirim terkait proyek pembangunan Bali.",
};

interface UserFeedbacksPageProps {
  searchParams: Promise<{ focus?: string | string[] }>;
}

async function loadUserFeedbacks(): Promise<UserFeedbackItem[]> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return MOCK_USER_FEEDBACKS;
    }

    const { data, error } = await supabase
      .from("feedbacks")
      .select(
        `
        id,
        content,
        response,
        created_at,
        updated_at,
        projects!feedbacks_project_id_fkey (
          code,
          name,
          regions!projects_region_id_fkey ( name ),
          agencies!projects_agency_id_fkey ( name )
        )
      `
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[UserFeedbacksPage] Failed to query feedbacks:", error.message);
      return MOCK_USER_FEEDBACKS;
    }

    return (data ?? []).map((row) => {
      const projectRel = Array.isArray(row.projects) ? row.projects[0] : row.projects;
      const regionRel = projectRel?.regions
        ? Array.isArray(projectRel.regions)
          ? projectRel.regions[0]
          : projectRel.regions
        : null;
      const agencyRel = projectRel?.agencies
        ? Array.isArray(projectRel.agencies)
          ? projectRel.agencies[0]
          : projectRel.agencies
        : null;

      const hasResponse = Boolean(row.response && row.response.trim().length > 0);

      return {
        id: row.id,
        projectCode: projectRel?.code ?? "-",
        projectName: projectRel?.name ?? "Proyek Pembangunan Bali",
        region: regionRel?.name ?? "Provinsi Bali",
        agencyName: agencyRel?.name ?? "Instansi Pelaksana",
        content: row.content,
        submittedAt: row.created_at,
        status: hasResponse ? "responded" : "pending",
        response: row.response,
        respondedAt: hasResponse ? row.updated_at : null,
      };
    });
  } catch {
    return MOCK_USER_FEEDBACKS;
  }
}

export default async function UserFeedbacksPage({ searchParams }: UserFeedbacksPageProps) {
  const [params, feedbacks] = await Promise.all([searchParams, loadUserFeedbacks()]);
  const focusedId = Array.isArray(params.focus) ? (params.focus[0] ?? null) : (params.focus ?? null);

  return <UserFeedbacksView feedbacks={feedbacks} focusedFeedbackId={focusedId} />;
}
