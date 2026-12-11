import type { Metadata } from "next";
import { getUserDashboardData } from "@/services/user/dashboard.service";
import { UserDashboardView } from "@/components/user/user-dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard Warga — SOROT",
  description:
    "Pantau ringkasan statistik laporan, status penanganan, dan aktivitas pelaporan warga di SOROT.",
};

export default function UserDashboardPage() {
  const dashboardData = getUserDashboardData();

  return <UserDashboardView data={dashboardData} />;
}
