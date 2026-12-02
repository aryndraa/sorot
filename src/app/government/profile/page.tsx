import type { Metadata } from "next";
import { AgencyProfileView } from "@/components/government/agency-profile-view";

export const metadata: Metadata = {
  title: "Profil Instansi | SOROT Bali",
};

export default function GovernmentProfilePage() {
  return <AgencyProfileView />;
}
