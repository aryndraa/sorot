"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrencyCompact, formatPercentage } from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import type { ActivityLogItem } from "@/services/admin/admin-activity.service";
import type { AdminDashboardData } from "@/services/admin/admin-dashboard.service";

function getActivityHref(log: ActivityLogItem): string | null {
  const meta = log.metadata as Record<string, unknown> | null;
  const metaProjectId =
    typeof meta?.project_id === "string"
      ? meta.project_id
      : typeof meta?.projectId === "string"
        ? meta.projectId
        : null;

  if (log.entityType === "project" && log.entityId) {
    return `/admin/projects/${log.entityId}`;
  }
  if (metaProjectId) {
    return `/admin/projects/${metaProjectId}`;
  }
  if (log.entityType === "report" && log.entityId) {
    return `/admin/reports/${log.entityId}`;
  }
  if (log.entityType === "agency" && log.entityId) {
    return `/admin/agencies/${log.entityId}`;
  }
  if (log.entityType === "user" && log.entityId) {
    return `/admin/users/${log.entityId}`;
  }
  if (log.entityType === "news" && log.entityId) {
    return `/admin/news/${log.entityId}/edit`;
  }
  return null;
}

export function AdminDashboardView({ data }: { data: AdminDashboardData }) {
  const [regionGroupPage, setRegionGroupPage] = useState(0);
  const [regionGroupSize, setRegionGroupSize] = useState(5);

  useEffect(() => {
    const updateSize = () => {
      if (window.innerWidth < 640) setRegionGroupSize(3);
      else if (window.innerWidth < 1024) setRegionGroupSize(4);
      else setRegionGroupSize(5);
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const totalRegionGroups = Math.max(
    1,
    Math.ceil(data.budgetByRegionChart.length / regionGroupSize)
  );
  const safeRegionGroup = Math.min(regionGroupPage, totalRegionGroups - 1);
  const regionStartIdx = safeRegionGroup * regionGroupSize;
  const visibleBudgetByRegion = data.budgetByRegionChart.slice(
    regionStartIdx,
    regionStartIdx + regionGroupSize
  );
  const regionRangeLabel =
    data.budgetByRegionChart.length > 0
      ? `${regionStartIdx + 1}–${Math.min(regionStartIdx + regionGroupSize, data.budgetByRegionChart.length)} dari ${data.budgetByRegionChart.length} wilayah`
      : "0 wilayah";
  const actionItems = [
    {
      title: "Instansi Menunggu Verifikasi",
      description: `${data.agenciesByStatus.pending} pengajuan instansi pemerintah perlu ditinjau dokumen SK-nya.`,
      count: data.agenciesByStatus.pending,
      href: "/admin/agencies/verification",
      cta: "Tinjau Instansi",
    },
    {
      title: "Proyek Berisiko Tinggi",
      description: `${data.projectsSummary.riskCounts.high} proyek terdeteksi mengalami anomali jadwal atau anggaran.`,
      count: data.projectsSummary.riskCounts.high,
      href: "/admin/oversight",
      cta: "Buka Pengawasan",
    },
    {
      title: "Laporan Menunggu Moderasi",
      description: `${data.reportsSummary.moderation.pending} laporan warga menunggu persetujuan moderasi admin.`,
      count: data.reportsSummary.moderation.pending,
      href: "/admin/reports?moderation=pending",
      cta: "Moderasi Laporan",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Dashboard Pengawasan Bali
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          Ringkasan verifikasi instansi, pengawasan proyek lintas kabupaten/kota, dan moderasi laporan warga.
        </p>
      </div>

      {/* 4 KPI Cards */}
      <div
        data-tutorial-target="admin-kpi-grid"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <Card className="border-border bg-card">
          <CardContent className="p-5 md:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-600">Instansi Menunggu Verifikasi</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-secondary text-foreground">
                <Building2 className="h-4 w-4" strokeWidth={1.75} />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-foreground">
              {data.agenciesByStatus.pending}
            </p>
            <p className="mt-1 text-xs font-medium text-zinc-600">
              {data.agenciesByStatus.verified} terverifikasi · {data.agenciesByStatus.suspended} ditangguhkan
            </p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-5 md:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-600">Proyek Berisiko Tinggi</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-primary">
                <ShieldAlert className="h-4 w-4" strokeWidth={1.75} />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-primary">
              {data.projectsSummary.riskCounts.high}
            </p>
            <p className="mt-1 text-xs font-medium text-zinc-600">
              Dari {data.projectsSummary.total} proyek aktif · rata-rata progres{" "}
              <span className="tabular-nums">{formatPercentage(data.projectsSummary.averageProgress)}</span>
            </p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-5 md:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-600">Laporan Menunggu Moderasi</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-secondary text-foreground">
                <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-foreground">
              {data.reportsSummary.moderation.pending}
            </p>
            <p className="mt-1 text-xs font-medium text-zinc-600">
              Total {data.reportsSummary.total} laporan · {data.reportsSummary.moderation.flagged} ditandai
            </p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardContent className="p-5 md:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-600">Total Pagu & Serapan Bali</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-secondary text-foreground">
                <Wallet className="h-4 w-4" strokeWidth={1.75} />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums text-foreground">
              {formatCurrencyCompact(data.projectsSummary.totalBudgetCeiling)}
            </p>
            <p className="mt-1 text-xs font-medium text-zinc-600">
              Realisasi {formatCurrencyCompact(data.projectsSummary.totalRealization)} (
              <span className="font-bold text-foreground tabular-nums">
                {formatPercentage(data.projectsSummary.absorptionRate)}
              </span>
              )
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div
        data-tutorial-target="admin-charts"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        <Card data-tutorial-target="admin-action-queue" className="border-border bg-card lg:col-span-5">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold text-foreground">
              Proyek per Status
            </CardTitle>
            <p className="text-xs font-medium text-zinc-600">
              Distribusi {data.projectsSummary.total} proyek pembangunan di Provinsi Bali.
            </p>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.projectsByStatusChart} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: "#3F3F46", fontWeight: 500 }}
                    axisLine={{ stroke: "#E4E4E7" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: "#3F3F46", fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#F4F4F6" }}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E4E4E7",
                      backgroundColor: "#FFFFFF",
                      fontSize: "12px",
                      fontWeight: 500,
                    }}
                    formatter={(value) => [`${value} proyek`, "Jumlah"]}
                  />
                  <Bar dataKey="count" fill="#0D0D0F" radius={[8, 8, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card data-tutorial-target="admin-recent-activity" className="border-border bg-card lg:col-span-7">
          <CardHeader className="flex flex-col justify-between gap-3 pb-2 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="text-base font-bold text-foreground">
                Pagu & Realisasi per Kabupaten/Kota (Miliar Rp)
              </CardTitle>
              <p className="text-xs font-medium text-zinc-600">
                Perbandingan pagu anggaran (hitam) dan realisasi (abu-abu) lintas wilayah Bali.
              </p>
            </div>

            {data.budgetByRegionChart.length > 0 && (
              <div className="flex items-center gap-2 self-start sm:self-center">
                <span className="text-xs font-medium text-zinc-600 tabular-nums">
                  {regionRangeLabel}
                </span>
                <div className="inline-flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={safeRegionGroup <= 0}
                    onClick={() => setRegionGroupPage((prev) => Math.max(0, prev - 1))}
                    aria-label="Kelompok wilayah sebelumnya"
                    className="h-8 w-8"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={safeRegionGroup >= totalRegionGroups - 1}
                    onClick={() =>
                      setRegionGroupPage((prev) =>
                        Math.min(totalRegionGroups - 1, prev + 1)
                      )
                    }
                    aria-label="Kelompok wilayah berikutnya"
                    className="h-8 w-8"
                  >
                    <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
                  </Button>
                </div>
              </div>
            )}
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={visibleBudgetByRegion} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                  <XAxis
                    dataKey="regionName"
                    interval={0}
                    tick={{ fontSize: 12, fill: "#3F3F46", fontWeight: 500 }}
                    axisLine={{ stroke: "#E4E4E7" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "#3F3F46", fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#F4F4F6" }}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E4E4E7",
                      backgroundColor: "#FFFFFF",
                      fontSize: "12px",
                      fontWeight: 500,
                    }}
                    formatter={(value, name) => [
                      `Rp ${value} M`,
                      name === "budgetMiliar" ? "Pagu" : "Realisasi",
                    ]}
                  />
                  <Bar dataKey="budgetMiliar" fill="#0D0D0F" radius={[6, 6, 0, 0]} maxBarSize={24} />
                  <Bar dataKey="realizationMiliar" fill="#A1A1AA" radius={[6, 6, 0, 0]} maxBarSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Queue + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card data-tutorial-target="admin-action-queue" className="border-border bg-card lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold text-foreground">Perlu Tindakan</CardTitle>
            <p className="text-xs font-medium text-zinc-600">
              Prioritas verifikasi, pengawasan, dan moderasi saat ini.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {actionItems.map((item) => (
              <div
                key={item.href}
                className="rounded-2xl border border-border bg-secondary/50 p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-foreground">{item.title}</p>
                    <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full border border-red-200 bg-red-50 px-1.5 text-[11px] font-bold tabular-nums text-primary">
                      {item.count}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium leading-relaxed text-zinc-600">
                    {item.description}
                  </p>
                  <Link
                    href={item.href}
                    className={cn(
                      buttonVariants({ variant: "dark", size: "sm" }),
                      "mt-3 w-full justify-center"
                    )}
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card data-tutorial-target="admin-recent-activity" className="border-border bg-card lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base font-bold text-foreground">Aktivitas Terbaru</CardTitle>
              <p className="text-xs font-medium text-zinc-600">
                8 catatan audit terakhir dari sistem, instansi, dan admin.
              </p>
            </div>
            <Link
              href="/admin/activity-logs"
              className="inline-flex items-center gap-1 text-xs font-bold text-foreground hover:text-primary"
            >
              Lihat Semua
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </CardHeader>
          <CardContent>
            {data.recentActivities.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-sm font-medium text-zinc-600">
                Belum ada catatan aktivitas di sistem.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {data.recentActivities.map((log) => {
                  const targetHref = getActivityHref(log);
                  const rowContent = (
                    <>
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-secondary text-foreground">
                          <Activity className="h-4 w-4" strokeWidth={1.75} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-foreground">{log.actionLabel}</p>
                          <p className="mt-0.5 truncate text-xs font-medium text-zinc-600 tabular-nums">
                            {log.actorName} · {log.entityType} · {formatDateId(log.createdAt)}
                          </p>
                        </div>
                      </div>
                      {targetHref && (
                        <span
                          aria-hidden="true"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors duration-150 group-hover:border-foreground group-hover:bg-foreground group-hover:text-background"
                        >
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </span>
                      )}
                    </>
                  );

                  if (targetHref) {
                    return (
                      <Link
                        key={log.id}
                        href={targetHref}
                        className="group -mx-2 flex items-start justify-between gap-3 rounded-xl px-2 py-3 transition-colors duration-150 hover:bg-secondary/60 first:pt-2 last:pb-2"
                      >
                        {rowContent}
                      </Link>
                    );
                  }

                  return (
                    <div
                      key={log.id}
                      className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      {rowContent}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
