"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  FilePlus2,
  FileText,
  FolderSearch,
  Inbox,
  MessageSquare,
  RotateCcw,
  Search,
  Send,
  Wrench,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Button } from "@/components/ui/button";
import type {
  UserActivityActionFilter,
  UserActivityEntityType,
  UserActivityItem,
  UserActivityType,
  UserDashboardData,
} from "@/types/report.types";

const ACTIVITY_ICONS: Record<UserActivityType, typeof Send> = {
  submitted: Send,
  verified: BadgeCheck,
  responded: MessageSquare,
  resolved: CheckCircle2,
};

type EntityFilterOption = "all" | UserActivityEntityType;
type ActionFilterOption = "all" | UserActivityActionFilter;

const ENTITY_FILTER_OPTIONS: { value: EntityFilterOption; label: string }[] = [
  { value: "all", label: "Semua Aktivitas" },
  { value: "report", label: "Laporan" },
  { value: "feedback", label: "Feedback" },
];

function getActivityHref(activity: UserActivityItem): string {
  if (activity.entityType === "feedback") {
    return `/user/feedbacks?focus=${encodeURIComponent(activity.targetId)}#${activity.targetId}`;
  }
  return `/user/reports/${activity.targetId}`;
}

interface UserDashboardViewProps {
  data: UserDashboardData;
}

export function UserDashboardView({ data }: UserDashboardViewProps) {
  const { user, stats, recentActivities } = data;

  const [query, setQuery] = React.useState("");
  const [entityFilter, setEntityFilter] = React.useState<EntityFilterOption>("all");
  const [actionFilter, setActionFilter] = React.useState<ActionFilterOption>("all");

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

  const filteredActivities = React.useMemo(() => {
    const q = query.trim().toLowerCase();

    return recentActivities.filter((item) => {
      if (entityFilter !== "all" && item.entityType !== entityFilter) return false;
      if (actionFilter !== "all" && item.actionCategory !== actionFilter) return false;

      if (q) {
        const haystacks = [
          item.description,
          item.targetTitle,
          item.targetCode,
          item.agencyName ?? "",
        ];
        if (!haystacks.some((text) => text.toLowerCase().includes(q))) {
          return false;
        }
      }

      return true;
    });
  }, [actionFilter, entityFilter, query, recentActivities]);

  const hasActiveFilters =
    query.trim() !== "" || entityFilter !== "all" || actionFilter !== "all";

  const handleResetFilters = () => {
    setQuery("");
    setEntityFilter("all");
    setActionFilter("all");
  };

  return (
    <div className="space-y-8">
      {/* 1. Dashboard Header */}
      <header className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Selamat datang kembali, {user.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Pantau ringkasan statistik laporan dan seluruh aktivitas interaksi akun Anda di{" "}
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

      {/* 3. Expanded Full-Width Aktivitas Terbaru (Laporan & Feedback Interactions) */}
      <section
        aria-label="Aktivitas terbaru akun"
        className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6"
      >
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <h2 className="font-heading text-lg font-bold text-foreground sm:text-xl">
              Aktivitas Terbaru
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Riwayat interaksi akun untuk laporan dan feedback yang Anda buat maupun ditanggapi
              instansi.
            </p>
          </div>

          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            <strong className="text-foreground">{filteredActivities.length}</strong> aktivitas
            ditampilkan
          </span>
        </div>

        {/* Sticky Search & Filters Bar */}
        <div className="sticky top-14 z-20 -mx-5 border-b border-border/80 bg-card/95 px-5 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
          <div className="space-y-3 rounded-2xl bg-muted/60 p-3.5">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari aktivitas, judul laporan/feedback, kode, atau instansi..."
                aria-label="Cari aktivitas terbaru"
                className="h-9 w-full rounded-xl border border-border bg-card pr-9 pl-10 text-xs font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Hapus pencarian aktivitas"
                  className="absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              )}
            </div>

            <select
              aria-label="Filter jenis aksi aktivitas"
              value={actionFilter}
              onChange={(event) => setActionFilter(event.target.value as ActionFilterOption)}
              className="h-9 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-44"
            >
              <option value="all">Semua Aksi</option>
              <option value="created">Dibuat</option>
              <option value="responded">Ditanggapi</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Filter tipe interaksi"
              className="flex flex-wrap items-center gap-1.5"
            >
              {ENTITY_FILTER_OPTIONS.map((option) => {
                const isSelected = entityFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setEntityFilter(option.value)}
                    className={cn(
                      "rounded-full px-3.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "bg-foreground text-background"
                        : "border border-border bg-card text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="h-7 gap-1 px-2.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Reset Filter</span>
              </Button>
            )}
          </div>
          </div>
        </div>

        {/* Activity Feed or Empty State */}
        {filteredActivities.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-12 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-card text-foreground shadow-xs">
              <FolderSearch className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="max-w-md space-y-1">
              <p className="text-sm font-bold text-foreground">
                Tidak ada aktivitas yang sesuai
              </p>
              <p className="text-xs text-muted-foreground">
                Coba ubah kata kunci pencarian atau pilih filter interaksi lainnya.
              </p>
            </div>
            {hasActiveFilters && (
              <Button type="button" variant="outline" size="sm" onClick={handleResetFilters}>
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Reset Filter</span>
              </Button>
            )}
          </div>
        ) : (
          <ol className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background">
            {filteredActivities.map((activity) => {
              const Icon = ACTIVITY_ICONS[activity.type];
              const isFeedback = activity.entityType === "feedback";
              const isResponded = activity.actionCategory === "responded";

              return (
                <li key={activity.id}>
                  <Link
                    href={getActivityHref(activity)}
                    className="group flex flex-col justify-between gap-3 px-4 py-4 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:px-5"
                  >
                    <div className="flex min-w-0 items-start gap-3.5">
                      <span
                        className={cn(
                          "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border",
                          isFeedback
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-border bg-muted text-foreground"
                        )}
                        aria-hidden="true"
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </span>

                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span
                            className={cn(
                              "rounded-full border px-2 py-0.5 font-semibold",
                              isFeedback
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-zinc-200 bg-zinc-100 text-zinc-800"
                            )}
                          >
                            {isFeedback ? "Feedback" : "Laporan"}
                          </span>

                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 font-medium",
                              isResponded
                                ? "bg-foreground text-background"
                                : "bg-muted text-muted-foreground"
                            )}
                          >
                            {isResponded ? "Ditanggapi" : "Dibuat"}
                          </span>

                          <span className="font-mono font-medium text-muted-foreground tabular-nums">
                            {activity.targetCode}
                          </span>
                        </div>

                        <p className="text-sm font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                          {activity.targetTitle}
                        </p>

                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {activity.description}
                        </p>

                        <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                          {activity.timestampLabel}
                          {activity.agencyName ? ` · ${activity.agencyName}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 self-end text-xs font-semibold text-foreground transition-colors group-hover:text-primary sm:self-center">
                      <span>{isFeedback ? "Lihat di Feedback" : "Detail Laporan"}</span>
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
