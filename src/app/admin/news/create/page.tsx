import { AdminNewsEditorForm } from "@/components/admin/news/admin-news-editor-form";
import { listNewsProjectOptions } from "@/services/admin/admin-news.service";

export const dynamic = "force-dynamic";

export default async function AdminNewsCreatePage() {
  const projects = await listNewsProjectOptions();
  return <AdminNewsEditorForm projects={projects} />;
}
