import type { Metadata } from "next";
import { getGovernmentGateState } from "@/lib/auth/require-role";
import { GovernmentAccessGate } from "@/components/government/government-access-gate";
import { GovernmentShell } from "@/components/government/government-shell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel Instansi | SOROT Bali",
  description:
    "Panel manajemen proyek pembangunan daerah, serapan anggaran, dan tindak lanjut laporan masyarakat untuk instansi pemerintah Provinsi Bali.",
};

export default async function GovernmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthorized, userId, currentUser } = await getGovernmentGateState();

  if (!isAuthorized) {
    return <GovernmentAccessGate currentUser={currentUser} />;
  }

  return <GovernmentShell userId={userId}>{children}</GovernmentShell>;
}
