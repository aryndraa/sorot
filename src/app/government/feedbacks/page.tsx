import type { Metadata } from "next";
import { FeedbacksView } from "@/components/government/feedbacks-view";

export const metadata: Metadata = {
  title: "Masukan Warga | SOROT Bali",
};

export default function GovernmentFeedbacksPage() {
  return <FeedbacksView />;
}
