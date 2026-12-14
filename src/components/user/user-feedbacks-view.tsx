"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FolderSearch,
  MapPin,
  MessageSquare,
  MessageSquarePlus,
  RotateCcw,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatDateId } from "@/lib/helpers/format-date";
import {
  computeUserFeedbackStats,
  filterUserFeedbacks,
  type FeedbackProjectOption,
  type UserFeedbackFilter,
  type UserFeedbackItem,
} from "@/services/user/feedbacks.service";
import {
  GiveFeedbackBottomSheet,
  type GiveFeedbackSubmitPayload,
  type GiveFeedbackSubmitResult,
} from "@/components/shared/give-feedback-bottom-sheet";
import { Button } from "@/components/ui/button";

const FEEDBACKS_PAGE_SIZE = 5;

const FILTER_OPTIONS: { value: UserFeedbackFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "pending", label: "Menunggu Tanggapan" },
  { value: "responded", label: "Sudah Ditanggapi" },
];

interface UserFeedbacksViewProps {
  feedbacks: UserFeedbackItem[];
  projectOptions: FeedbackProjectOption[];
  focusedFeedbackId?: string | null;
  errorMessage?: string | null;
}

export function UserFeedbacksView({
  feedbacks,
  projectOptions,
  focusedFeedbackId = null,
  errorMessage = null,
}: UserFeedbacksViewProps) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = React.useState<UserFeedbackFilter>("all");
  const [isGiveFeedbackOpen, setIsGiveFeedbackOpen] = React.useState(false);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const [highlightedId, setHighlightedId] = React.useState<string | null>(focusedFeedbackId);

  React.useEffect(() => {
    const hashTarget =
      typeof window !== "undefined" && window.location.hash
        ? window.location.hash.replace(/^#/, "")
        : null;
    const targetId = focusedFeedbackId || hashTarget;
    if (!targetId) return;

    const timer = setTimeout(() => {
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        setHighlightedId(targetId);
      }
    }, 120);

    const clearTimer = setTimeout(() => {
      setHighlightedId((prev) => (prev === targetId ? null : prev));
    }, 3600);

    return () => {
      clearTimeout(timer);
      clearTimeout(clearTimer);
    };
  }, [focusedFeedbackId]);

  React.useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 5000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleSubmitFeedback = async (
    payload: GiveFeedbackSubmitPayload
  ): Promise<GiveFeedbackSubmitResult> => {
    try {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        router.replace("/login?next=/user/feedbacks");
        return {
          ok: false,
          errorMessage: "Sesi login Anda telah berakhir. Silakan masuk kembali.",
        };
      }

      const { error: insertError } = await supabase.from("feedbacks").insert({
        project_id: payload.projectId,
        user_id: user.id,
        content: payload.content,
      });

      if (insertError) {
        console.error("[UserFeedbacks] Failed to insert feedback:", insertError.message);
        const isRlsDenied = insertError.message.toLowerCase().includes("row-level security");
        return {
          ok: false,
          errorMessage: isRlsDenied
            ? "Masukan hanya dapat dikirim menggunakan akun warga aktif."
            : "Gagal menyimpan masukan ke database. Silakan coba lagi.",
        };
      }

      setIsGiveFeedbackOpen(false);
      setPage(1);
      setStatusFilter("all");
      setToastMessage(
        `Masukan Anda untuk "${payload.projectLabel}" berhasil dikirim dan tersimpan di database.`
      );
      router.refresh();
      return { ok: true };
    } catch (err) {
      console.error("[UserFeedbacks] Unexpected submit error:", err);
      return {
        ok: false,
        errorMessage: "Terjadi gangguan koneksi saat mengirim masukan.",
      };
    }
  };

  const stats = React.useMemo(() => computeUserFeedbackStats(feedbacks), [feedbacks]);
  const filteredFeedbacks = React.useMemo(
    () => filterUserFeedbacks(statusFilter, feedbacks),
    [feedbacks, statusFilter]
  );

  const [page, setPage] = React.useState(() => {
    if (!focusedFeedbackId) return 1;
    const allSorted = filterUserFeedbacks("all", feedbacks);
    const idx = allSorted.findIndex((item) => item.id === focusedFeedbackId);
    return idx >= 0 ? Math.floor(idx / FEEDBACKS_PAGE_SIZE) + 1 : 1;
  });

  const totalPages = Math.max(1, Math.ceil(filteredFeedbacks.length / FEEDBACKS_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedFeedbacks = React.useMemo(() => {
    const start = (currentPage - 1) * FEEDBACKS_PAGE_SIZE;
    return filteredFeedbacks.slice(start, start + FEEDBACKS_PAGE_SIZE);
  }, [currentPage, filteredFeedbacks]);

  const startItem =
    filteredFeedbacks.length === 0 ? 0 : (currentPage - 1) * FEEDBACKS_PAGE_SIZE + 1;
  const endItem = Math.min(currentPage * FEEDBACKS_PAGE_SIZE, filteredFeedbacks.length);

  const handleStatusFilterChange = (nextFilter: UserFeedbackFilter) => {
    setStatusFilter(nextFilter);
    setPage(1);
  };

  const summaryCards = [
    {
      label: "Total Feedback",
      value: stats.total,
      description: "Seluruh masukan yang Anda kirim",
      icon: MessageSquare,
    },
    {
      label: "Menunggu Tanggapan",
      value: stats.pending,
      description: "Belum mendapat respons instansi",
      icon: Clock,
    },
    {
      label: "Sudah Ditanggapi",
      value: stats.responded,
      description: "Telah direspons oleh instansi terkait",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-6">
      {/* A. Page Header */}
      <header className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Feedbacks
          </h1>
          <p className="text-sm text-muted-foreground">
            Daftar masukan dan pertanyaan yang telah Anda kirim.
          </p>
        </div>

        <Button
          type="button"
          variant="default"
          size="default"
          onClick={() => setIsGiveFeedbackOpen(true)}
          className="shrink-0 self-start sm:self-auto"
        >
          <MessageSquarePlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Give Feedback</span>
        </Button>
      </header>

      {/* Simulation Toast Banner */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs text-emerald-900"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="leading-relaxed font-medium">{toastMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Tutup notifikasi"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-emerald-800 transition-colors hover:bg-emerald-100"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* B. Summary Cards */}
      <section aria-label="Ringkasan masukan warga" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {summaryCards.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-muted-foreground">{item.label}</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-foreground">
                  <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
            </div>
          );
        })}
      </section>

      {/* C. Status Filter */}
      <section
        aria-label="Filter status tanggapan"
        className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center"
      >
        <div role="group" aria-label="Pilih status tanggapan" className="flex flex-wrap items-center gap-2">
          {FILTER_OPTIONS.map((option) => {
            const isSelected = statusFilter === option.value;
            const count =
              option.value === "all"
                ? stats.total
                : option.value === "pending"
                  ? stats.pending
                  : stats.responded;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleStatusFilterChange(option.value)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "bg-foreground text-background"
                    : "border border-border bg-background text-muted-foreground hover:text-foreground"
                )}
              >
                <span>{option.label}</span>
                <span
                  className={cn(
                    "font-mono text-[11px] tabular-nums",
                    isSelected ? "text-zinc-300" : "text-muted-foreground"
                  )}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-muted-foreground tabular-nums">
          Menampilkan <strong className="text-foreground">{filteredFeedbacks.length}</strong> masukan
        </p>
      </section>

      {/* D. Feedback List, Error State, or E. Empty State */}
      <section aria-label="Daftar masukan saya">
        {errorMessage ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-red-200 bg-red-50/70 px-6 py-12 text-center"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card text-primary shadow-xs">
              <AlertCircle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="max-w-md space-y-1">
              <h2 className="font-heading text-base font-bold text-red-900">
                Gagal memuat daftar masukan
              </h2>
              <p className="text-xs leading-relaxed text-red-800">{errorMessage}</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => router.refresh()}>
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Coba Muat Ulang</span>
            </Button>
          </div>
        ) : filteredFeedbacks.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-foreground">
              <FolderSearch className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="max-w-md space-y-1">
              <h2 className="font-heading text-lg font-bold text-foreground">
                Tidak ada feedback pada filter ini
              </h2>
              <p className="text-sm text-muted-foreground">
                Belum ditemukan masukan atau pertanyaan dengan status{" "}
                <span className="font-semibold text-foreground">
                  {FILTER_OPTIONS.find((item) => item.value === statusFilter)?.label}
                </span>
                .
              </p>
            </div>
            {statusFilter !== "all" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleStatusFilterChange("all")}
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Tampilkan Semua</span>
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {paginatedFeedbacks.map((item) => {
              const isResponded = item.status === "responded";

              return (
                <article
                  key={item.id}
                  id={item.id}
                  className={cn(
                    "scroll-mt-24 space-y-4 rounded-2xl border bg-card p-5 transition-all duration-300",
                    isResponded ? "border-border" : "border-amber-200/80",
                    highlightedId === item.id &&
                      "border-primary ring-2 ring-primary/30 shadow-md"
                  )}
                >
                  {/* Top Row: Project Info + Status Badge */}
                  <div className="flex flex-col justify-between gap-3 border-b border-border/70 pb-3.5 sm:flex-row sm:items-start">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                        <span className="font-mono font-semibold text-foreground tabular-nums">
                          {item.projectCode}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                          {item.region}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Calendar className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                          {formatDateId(item.submittedAt)}
                        </span>
                      </div>

                      <h2 className="font-heading text-sm font-bold leading-snug text-foreground sm:text-base">
                        <Link
                          href={`/projects/${item.projectCode}`}
                          className="transition-colors hover:text-primary"
                        >
                          {item.projectName}
                        </Link>
                      </h2>
                    </div>

                    <span
                      className={cn(
                        "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
                        isResponded
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-amber-200 bg-amber-50 text-amber-800"
                      )}
                    >
                      {isResponded ? (
                        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      )}
                      <span>{isResponded ? "Sudah Ditanggapi" : "Menunggu Tanggapan"}</span>
                    </span>
                  </div>

                  {/* Citizen Feedback Content */}
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold text-muted-foreground">
                      Masukan / Pertanyaan Anda
                    </p>
                    <p className="text-sm leading-relaxed text-foreground">{item.content}</p>
                  </div>

                  {/* Agency Response or Waiting Notice */}
                  {isResponded && item.response ? (
                    <div className="space-y-2 rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-4 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-bold text-foreground">
                          <Building2
                            className="h-3.5 w-3.5 text-emerald-700"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>Tanggapan {item.agencyName}</span>
                        </span>
                        {item.respondedAt && (
                          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                            {formatDateId(item.respondedAt)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {item.response}
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-amber-700" strokeWidth={1.75} aria-hidden="true" />
                      <span>Belum ada tanggapan dari {item.agencyName}.</span>
                    </div>
                  )}
                </article>
              );
            })}

            {/* Pagination Footer (5 items per page) */}
            <div className="flex flex-col items-center justify-between gap-3 pt-2 sm:flex-row">
              <p className="text-xs text-muted-foreground tabular-nums">
                Menampilkan <span className="font-semibold text-foreground">{startItem}</span>–
                <span className="font-semibold text-foreground">{endItem}</span> dari{" "}
                <span className="font-semibold text-foreground">{filteredFeedbacks.length}</span>{" "}
                masukan
              </p>

              {totalPages > 1 && (
                <nav
                  aria-label="Navigasi halaman masukan saya"
                  className="flex items-center gap-1.5"
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    aria-label="Halaman masukan sebelumnya"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>Sebelumnya</span>
                  </Button>

                  {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                    (pageNumber) => {
                      const isCurrent = pageNumber === currentPage;
                      return (
                        <button
                          key={pageNumber}
                          type="button"
                          onClick={() => setPage(pageNumber)}
                          aria-current={isCurrent ? "page" : undefined}
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-full text-xs font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            isCurrent
                              ? "bg-foreground text-background"
                              : "border border-border bg-card text-foreground hover:bg-muted"
                          )}
                        >
                          {pageNumber}
                        </button>
                      );
                    }
                  )}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                    aria-label="Halaman masukan berikutnya"
                  >
                    <span>Berikutnya</span>
                    <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                </nav>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Give Feedback Slide-Up Bottom Sheet */}
      <GiveFeedbackBottomSheet
        isOpen={isGiveFeedbackOpen}
        projectOptions={projectOptions}
        onClose={() => setIsGiveFeedbackOpen(false)}
        onSubmitFeedback={handleSubmitFeedback}
      />
    </div>
  );
}
