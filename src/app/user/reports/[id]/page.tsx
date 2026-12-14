import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { fetchUserReportDetailFromSupabase } from "@/services/user/reports-supabase.service";
import { UserReportDetailView } from "@/components/user/user-report-detail-view";
import { buttonVariants } from "@/components/ui/button";

export const dynamic = "force-dynamic";

interface UserReportDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ submitted?: string | string[] }>;
}

export async function generateMetadata({
  params,
}: UserReportDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const outcome = await fetchUserReportDetailFromSupabase(id);

  if (outcome.status !== "ok") {
    return {
      title:
        outcome.status === "not_found"
          ? "Laporan Tidak Ditemukan — SOROT"
          : "Detail Laporan — SOROT",
    };
  }

  return {
    title: `${outcome.report.code}: ${outcome.report.title} — SOROT`,
    description: `Detail status penanganan dan tanggapan instansi untuk laporan ${outcome.report.code}.`,
  };
}

export default async function UserReportDetailPage({
  params,
  searchParams,
}: UserReportDetailPageProps) {
  const [{ id }, resolvedSearch] = await Promise.all([params, searchParams]);
  const outcome = await fetchUserReportDetailFromSupabase(id);

  if (outcome.status === "unauthenticated") {
    redirect(`/login?next=${encodeURIComponent(`/user/reports/${id}`)}`);
  }

  if (outcome.status === "not_found") {
    notFound();
  }

  if (outcome.status === "error") {
    return (
      <div className="space-y-4">
        <Link
          href="/user/reports"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Kembali ke Laporan Saya</span>
        </Link>

        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-200 bg-red-50/70 p-6 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-primary"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="text-sm font-bold text-red-900">Gagal memuat detail laporan</p>
              <p className="text-xs text-red-800">{outcome.errorMessage}</p>
            </div>
          </div>
          <Link
            href="/user/reports"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Kembali ke Daftar
          </Link>
        </div>
      </div>
    );
  }

  const rawSubmitted = resolvedSearch.submitted;
  const submittedParam = Array.isArray(rawSubmitted)
    ? (rawSubmitted[0] ?? "")
    : (rawSubmitted ?? "");

  return (
    <UserReportDetailView
      report={outcome.report}
      justSubmitted={submittedParam === "1"}
    />
  );
}
