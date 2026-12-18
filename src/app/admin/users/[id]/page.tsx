import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminUserDetailView } from "@/components/admin/users/admin-user-detail-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { getAdminContext } from "@/services/admin/admin-session.service";
import { getUserDetail } from "@/services/admin/admin-users.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Detail Pengguna",
};

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let admin: Awaited<ReturnType<typeof getAdminContext>> = null;
  let detail: Awaited<ReturnType<typeof getUserDetail>> | null = null;
  let errorMessage: string | null = null;

  try {
    [admin, detail] = await Promise.all([getAdminContext(), getUserDetail(id)]);
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage) {
    return <AdminErrorState title="Gagal memuat detail pengguna" message={errorMessage} />;
  }
  if (!detail?.user || !admin) notFound();

  return (
    <AdminUserDetailView
      user={detail.user}
      verifiedAgencies={detail.verifiedAgencies}
      currentAdminId={admin.profile.id}
    />
  );
}
