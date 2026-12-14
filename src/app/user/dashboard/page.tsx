import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { fetchUserDashboardFromSupabase } from "@/services/user/dashboard-supabase.service";
import { UserDashboardView } from "@/components/user/user-dashboard-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard Warga — SOROT",
  description:
    "Pantau ringkasan statistik laporan, status penanganan, dan aktivitas pelaporan warga di SOROT.",
};

export default async function UserDashboardPage() {
  const outcome = await fetchUserDashboardFromSupabase();

  if (outcome.status === "unauthenticated") {
    redirect("/login?next=/user/dashboard");
  }

  if (outcome.status === "error") {
    return (
      <UserDashboardView
        data={{
          user: {
            name: "Warga Bali",
            email: "",
            region: "Provinsi Bali",
            initials: "WB",
          },
          stats: { total: 0, received: 0, inProgress: 0, resolved: 0 },
          recentReports: [],
          recentActivities: [],
        }}
        errorMessage={outcome.errorMessage}
      />
    );
  }

  return <UserDashboardView data={outcome.data} />;
}
