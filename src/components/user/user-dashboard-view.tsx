import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  FilePlus2,
  FileText,
  Inbox,
  MessageSquare,
  Send,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReportPriority } from "@/lib/constants/report-status";
import { formatDateId } from "@/lib/helpers/format-date";
import { ReportStatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import type { UserActivityType, UserDashboardData } from "@/types/report.types";

const PRIORITY_LABELS: Record<ReportPriority, { label: string; className: string }> = {
  low: { label: "Prioritas Rendah", className: "bg-zinc-100 text-zinc-700" },
  medium: { label: "Prioritas Sedang", className: "bg-amber-50 text-amber-800" },
  high: { label: "Prioritas Tinggi", className: "bg-red-50 text-red-700" },
  critical: { label: "Prioritas Kritis", className: "bg-red-100 text-red-800" },
};

const ACTIVITY_ICONS: Record<UserActivityType, typeof Send> = {
  submitted: Send,
  verified: BadgeCheck,
  responded: MessageSquare,
  resolved: CheckCircle2,
};

interface UserDashboardViewProps {
  data: UserDashboardData;
}

export function UserDashboardView({ data }: UserDashboardViewProps) {
  const { user, stats, recentReports, recentActivities } = data;

  const statItems = [
    {
      label: "Total Laporan",
      value: stats.total,
      description: "Seluruh laporan yang pernah dikirim",
      icon: FileText,
    },
    {
      label: "Diterima",
      value: stats.received,
      description: "Menunggu verifikasi instansi",
      icon: Inbox,
    },
    {
      label: "Ditindaklanjuti",
      value: stats.inProgress,
      description: "Sedang ditangani di lapangan",
      icon: Wrench,
    },
    {
      label: "Selesai",
      value: stats.resolved,
      description: "Telah diselesaikan & dikonfirmasi",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-8">
      {/* 1. Dashboard Header */}
      <header className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Selamat datang kembali, {user.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Pantau perkembangan laporan kendala infrastruktur dan tindak lanjut instansi di{" "}
            {user.region}.
          </p>
        </div>

        <Link
          href="/user/reports/create"
          className={buttonVariants({
            variant: "default",
            size: "default",
            className: "shrink-0 self-start sm:self-auto group",
          })}
        >
          <FilePlus2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Buat Laporan</span>
          <ArrowUpRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </Link>
      </header>

      {/* 2. Statistik Laporan (4 Primary Metrics) */}
      <section aria-label="Statistik laporan warga" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-border bg-card p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">{item.label}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-foreground">
                  <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 font-mono text-3xl font-bold tracking-tight text-foreground tabular-nums">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
            </div>
          );
        })}
      </section>

      {/* 3. Main Content: Recent Reports & Recent Activity */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Ringkasan Laporan Terbaru */}
        <section
          aria-label="Ringkasan laporan terbaru"
          className="space-y-4 rounded-2xl border border-border bg-card p-5 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border pb-3.5">
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">
                Laporan Terbaru
              </h2>
              <p className="text-xs text-muted-foreground">
                Status penanganan terkini dari laporan yang Anda kirimkan.
              </p>
            </div>
            <Link
              href="/user/reports"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Lihat Semua
            </Link>
          </div>

          {recentReports.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-muted/40 px-5 py-10 text-center">
              <p className="text-sm font-semibold text-foreground">Belum ada laporan</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Kirim laporan kendala proyek pembangunan untuk mulai memantau tindak lanjutnya.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentReports.map((report) => {
                const priorityMeta = PRIORITY_LABELS[report.priority];
                return (
                  <Link
                    key={report.id}
                    href={`/user/reports/${report.id}`}
                    className="block py-3.5 transition-colors first:pt-1 last:pb-1 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-start">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                          <span className="font-mono font-medium tabular-nums">
                            {report.code}
                          </span>
                          <span>·</span>
                          <span className="tabular-nums">{formatDateId(report.createdAt)}</span>
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-medium",
                              priorityMeta.className
                            )}
                          >
                            {priorityMeta.label}
                          </span>
                        </div>

                        <p className="text-sm font-bold text-foreground">{report.title}</p>
                        <p className="line-clamp-1 text-xs text-muted-foreground">
                          Proyek: {report.projectName}
                        </p>
                      </div>

                      <div className="shrink-0">
                        <ReportStatusBadge status={report.status} />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Aktivitas Terbaru */}
        <section
          aria-label="Aktivitas terbaru"
          className="space-y-4 rounded-2xl border border-border bg-card p-5 lg:col-span-5"
        >
          <div className="border-b border-border pb-3.5">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Aktivitas Terbaru
            </h2>
            <p className="text-xs text-muted-foreground">
              Perkembangan terbaru verifikasi dan tanggapan instansi.
            </p>
          </div>

          <ol className="space-y-4">
            {recentActivities.map((activity, index) => {
              const Icon = ACTIVITY_ICONS[activity.type];
              const isLast = index === recentActivities.length - 1;

              return (
                <li key={activity.id} className="relative flex gap-3">
                  {!isLast && (
                    <span
                      className="absolute top-8 bottom-[-16px] left-3.5 w-px bg-border"
                      aria-hidden="true"
                    />
                  )}

                  <span
                    className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-foreground"
                    aria-hidden="true"
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </span>

                  <div className="min-w-0 flex-1 space-y-1 pb-1">
                    <p className="text-xs leading-relaxed font-medium text-foreground">
                      {activity.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
                      <span className="font-mono tabular-nums">{activity.timestampLabel}</span>
                      {activity.reportId && activity.reportCode && (
                        <>
                          <span>·</span>
                          <Link
                            href={`/user/reports/${activity.reportId}`}
                            className="font-mono font-semibold text-primary hover:underline"
                          >
                            {activity.reportCode}
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
