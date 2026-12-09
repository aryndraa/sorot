import type { Metadata } from "next";
import { DashboardOverview } from "@/components/government/dashboard/dashboard-overview";

export const metadata: Metadata = {
  title: "Dashboard Instansi | SOROT Bali",
};

export default function GovernmentDashboardPage() {
  return <DashboardOverview />;
}
