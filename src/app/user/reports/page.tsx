import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  getUserReportPeriodOptions,
  normalizeReportPeriodFilter,
  normalizeReportStatusFilter,
} from "@/services/user/reports.service";
import { fetchUserReportsFromSupabase } from "@/services/user/reports-supabase.service";
import { UserReportsList } from "@/components/user/user-reports-list";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Laporan Saya — SOROT",
  description:
    "Daftar riwayat laporan kendala pembangunan warga beserta ringkasan status, pencarian, filter periode, dan pagination.",
};

interface UserReportsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getSingleParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function UserReportsPage({ searchParams }: UserReportsPageProps) {
  const [params, outcome] = await Promise.all([
    searchParams,
    fetchUserReportsFromSupabase(),
  ]);

  if (outcome.status === "unauthenticated") {
    redirect("/login?next=/user/reports");
  }

  const reports = outcome.status === "ok" ? outcome.reports : [];
  const rawPage = Number.parseInt(getSingleParam(params.page), 10);
  const initialPage = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const periodOptions = getUserReportPeriodOptions(reports);

  const initialFilter = {
    q: getSingleParam(params.q),
    status: normalizeReportStatusFilter(getSingleParam(params.status)),
    period: normalizeReportPeriodFilter(getSingleParam(params.period), reports),
    page: initialPage,
  };

  return (
    <UserReportsList
      reports={reports}
      periodOptions={periodOptions}
      initialFilter={initialFilter}
      errorMessage={outcome.status === "error" ? outcome.errorMessage : null}
    />
  );
}
