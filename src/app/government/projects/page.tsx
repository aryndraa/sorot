import type { Metadata } from "next";
import { ProjectsListView } from "@/components/government/projects/projects-list-view";

export const metadata: Metadata = {
  title: "Daftar Proyek Instansi",
};

export default function GovernmentProjectsPage() {
  return <ProjectsListView />;
}
