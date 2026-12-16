import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  FeedbackProjectOption,
  UserFeedbackItem,
} from "@/services/user/feedbacks.service";
import { UserFeedbacksView } from "@/components/user/user-feedbacks-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masukan Saya — SOROT",
  description:
    "Daftar masukan dan pertanyaan yang telah Anda kirim terkait proyek pembangunan Bali.",
};

interface UserFeedbacksPageProps {
  searchParams: Promise<{ focus?: string | string[] }>;
}

interface LoadedFeedbacksResult {
  feedbacks: UserFeedbackItem[];
  projectOptions: FeedbackProjectOption[];
  errorMessage: string | null;
}

async function loadUserFeedbacksAndProjects(): Promise<LoadedFeedbacksResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login?next=/user/feedbacks");
  }

  const [feedbacksRes, projectsRes] = await Promise.all([
    supabase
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
      .order("created_at", { ascending: false }),
    supabase
      .from("projects")
      .select("id, code, name, regions!projects_region_id_fkey ( name )")
      .order("name", { ascending: true }),
  ]);

  if (feedbacksRes.error) {
    console.error("[UserFeedbacksPage] Failed to query feedbacks:", feedbacksRes.error.message);
    return {
      feedbacks: [],
      projectOptions: [],
      errorMessage: "Gagal memuat daftar masukan Anda dari database.",
    };
  }

  const feedbacks: UserFeedbackItem[] = (feedbacksRes.data ?? []).map((row) => {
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

  const projectOptions: FeedbackProjectOption[] = (projectsRes.data ?? []).map((proj) => {
    const regRel = Array.isArray(proj.regions) ? proj.regions[0] : proj.regions;
    const regName = regRel?.name;
    return {
      id: proj.id,
      label: regName ? `${proj.name} (${regName})` : proj.name,
    };
  });

  return {
    feedbacks,
    projectOptions,
    errorMessage: null,
  };
}

export default async function UserFeedbacksPage({ searchParams }: UserFeedbacksPageProps) {
  const [params, loaded] = await Promise.all([
    searchParams,
    loadUserFeedbacksAndProjects(),
  ]);
  const focusedId = Array.isArray(params.focus)
    ? (params.focus[0] ?? null)
    : (params.focus ?? null);

  return (
    <UserFeedbacksView
      feedbacks={loaded.feedbacks}
      projectOptions={loaded.projectOptions}
      focusedFeedbackId={focusedId}
      errorMessage={loaded.errorMessage}
    />
  );
}
