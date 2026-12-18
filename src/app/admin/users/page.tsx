import type { Metadata } from "next";
import { AdminUsersListView } from "@/components/admin/users/admin-users-list-view";
import { AdminErrorState } from "@/components/admin/admin-error-state";
import { listUsers } from "@/services/admin/admin-users.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kelola Pengguna",
};

export default async function AdminUsersPage() {
  let data: Awaited<ReturnType<typeof listUsers>> | null = null;
  let errorMessage: string | null = null;

  try {
    data = await listUsers();
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan saat membaca data.";
  }

  if (errorMessage || !data) {
    return (
      <AdminErrorState
        title="Gagal memuat daftar pengguna"
        message={errorMessage ?? "Data tidak tersedia."}
      />
    );
  }

  return (
    <AdminUsersListView users={data.users} verifiedAgencies={data.verifiedAgencies} />
  );
}
