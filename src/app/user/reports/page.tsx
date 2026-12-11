import type { Metadata } from "next";
import { MOCK_USER_REPORTS } from "@/lib/constants/mock-user-dashboard";
import {
  getUserReportPeriodOptions,
  normalizeReportPeriodFilter,
  normalizeReportStatusFilter,
} from "@/services/user/reports.service";
import { UserReportsList } from "@/components/user/user-reports-list";

export const metadata: Metadata = {
  title: "Laporan Saya — SOROT",
  description:
    "Daftar riwayat laporan kendala proyek pembangunan warga beserta ringkasan status, pencarian, filter periode, dan pagination.",
};

interface UserReportsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getSingleParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function UserReportsPage({ searchParams }: UserReportsPageProps) {
  const params = await searchParams;
  const rawPage = Number.parseInt(getSingleParam(params.page), 10);
  const initialPage = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const periodOptions = getUserReportPeriodOptions(MOCK_USER_REPORTS);

  const initialFilter = {
    q: getSingleParam(params.q),
    status: normalizeReportStatusFilter(getSingleParam(params.status)),
    period: normalizeReportPeriodFilter(getSingleParam(params.period), MOCK_USER_REPORTS),
    page: initialPage,
  };

  return (
    <UserReportsList
      reports={MOCK_USER_REPORTS}
      periodOptions={periodOptions}
      initialFilter={initialFilter}
    />
  );
}
