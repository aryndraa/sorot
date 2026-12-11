import type { Metadata } from "next";
import { MOCK_USER_FEEDBACKS } from "@/services/user/feedbacks.service";
import { UserFeedbacksView } from "@/components/user/user-feedbacks-view";

export const metadata: Metadata = {
  title: "My Feedbacks — SOROT",
  description: "Daftar masukan dan pertanyaan yang telah Anda kirim terkait proyek pembangunan Bali.",
};

export default function UserFeedbacksPage() {
  return <UserFeedbacksView feedbacks={MOCK_USER_FEEDBACKS} />;
}
