import type { Metadata } from "next";
import { AgencyProfileView } from "@/components/government/agency-profile-view";

export const metadata: Metadata = {
  title: "Profil Instansi",
};

export default function GovernmentProfilePage() {
  return <AgencyProfileView />;
}
