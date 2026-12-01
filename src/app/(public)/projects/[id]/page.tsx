import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPublicProjectDetail,
  getRelatedPublicProjects,
} from "@/services/public/project-detail.service";
import { ProjectDetailView } from "@/components/public/projects/project-detail-view";

interface ProjectDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const detail = getPublicProjectDetail(id);

  if (!detail) {
    return {
      title: "Proyek Tidak Ditemukan — SOROT",
    };
  }

  return {
    title: `${detail.project.name} — SOROT`,
    description: detail.project.description,
  };
}

export default async function PublicProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { id } = await params;
  const detail = getPublicProjectDetail(id);

  if (!detail) {
    notFound();
  }

  const relatedProjects = getRelatedPublicProjects(detail.project, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12 lg:px-8">
      <ProjectDetailView detail={detail} relatedProjects={relatedProjects} />
    </div>
  );
}
