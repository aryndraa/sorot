import type { Metadata } from "next";
import { MOCK_USER_FEEDBACKS } from "@/services/user/feedbacks.service";
import { UserFeedbacksView } from "@/components/user/user-feedbacks-view";

export const metadata: Metadata = {
  title: "My Feedbacks — SOROT",
  description: "Daftar masukan dan pertanyaan yang telah Anda kirim terkait proyek pembangunan Bali.",
};

interface UserFeedbacksPageProps {
  searchParams: Promise<{ focus?: string | string[] }>;
}

export default async function UserFeedbacksPage({ searchParams }: UserFeedbacksPageProps) {
  const params = await searchParams;
  const focusedId = Array.isArray(params.focus) ? (params.focus[0] ?? null) : (params.focus ?? null);

  return <UserFeedbacksView feedbacks={MOCK_USER_FEEDBACKS} focusedFeedbackId={focusedId} />;
}
