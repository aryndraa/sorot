import type { Metadata } from "next";
import { PlannedProjectsView } from "@/components/government/planned-projects-view";

export const metadata: Metadata = {
  title: "Rencana Proyek | SOROT Bali",
};

export default function GovernmentPlannedPage() {
  return <PlannedProjectsView />;
}
