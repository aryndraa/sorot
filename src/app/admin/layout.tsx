import type { Metadata } from "next";
import { AdminAccessGate } from "@/components/admin/admin-access-gate";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminGateState } from "@/services/admin/admin-session.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel Admin",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { adminContext, currentUser } = await getAdminGateState();

  if (!adminContext) {
    return <AdminAccessGate currentUser={currentUser} />;
  }

  return (
    <AdminShell profile={adminContext.profile} counts={adminContext.counts}>
      {children}
    </AdminShell>
  );
}
