"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, MessageSquareText, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { GovernmentPagination } from "@/components/government/government-pagination";
import { formatDateId } from "@/lib/helpers/format-date";
import { cn } from "@/lib/utils";
import { replyToGovernmentFeedbackAsync } from "@/services/government/government.service";
import { notifyGovernment } from "@/services/government/government-toast";
import {
  refreshGovernmentStore,
  useGovernmentDemoStore,
} from "@/services/government/use-government-demo";

const FEEDBACKS_PAGE_SIZE = 5;

export function FeedbacksView() {
  const store = useGovernmentDemoStore();
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "replied">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [draftReplies, setDraftReplies] = useState<Record<string, string>>({});
  const [errorById, setErrorById] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const filteredFeedbacks = useMemo(() => {
    if (!store) return [];
    if (statusFilter === "pending") {
      return store.feedbacks.filter((item) => !item.response);
    }
    if (statusFilter === "replied") {
      return store.feedbacks.filter((item) => Boolean(item.response));
    }
    return store.feedbacks;
  }, [store, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredFeedbacks.length / FEEDBACKS_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedFeedbacks = useMemo(
    () =>
      filteredFeedbacks.slice(
        (safePage - 1) * FEEDBACKS_PAGE_SIZE,
        safePage * FEEDBACKS_PAGE_SIZE
      ),
    [filteredFeedbacks, safePage]
  );

  if (!store) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-44 rounded-2xl" />
        <Skeleton className="h-44 rounded-2xl" />
      </div>
    );
  }

  const handleReplySubmit = async (feedbackId: string) => {
    const text = (draftReplies[feedbackId] ?? "").trim();
    if (text.length < 8) {
      setErrorById((prev) => ({
        ...prev,
        [feedbackId]: "Tanggapan resmi minimal 8 karakter.",
      }));
      return;
    }

    setSubmittingId(feedbackId);
    setErrorById((prev) => ({ ...prev, [feedbackId]: "" }));

    try {
      const result = await replyToGovernmentFeedbackAsync(feedbackId, text);
      if (result.error) {
        setErrorById((prev) => ({
          ...prev,
          [feedbackId]: result.error ?? "Gagal mengirim tanggapan.",
        }));
        notifyGovernment({
          type: "error",
          title: "Gagal mengirim tanggapan",
          description: result.error ?? "Terjadi kesalahan saat menyimpan balasan.",
        });
        return;
      }

      await refreshGovernmentStore();
      setDraftReplies((prev) => ({ ...prev, [feedbackId]: "" }));
      notifyGovernment({
        type: "success",
        title: "Tanggapan resmi terkirim",
        description: "Balasan instansi telah disimpan dan dapat dilihat warga.",
      });
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Masukan &amp; Pertanyaan Warga
          </h1>
          <p className="mt-1.5 text-sm font-medium text-zinc-600">
            Berikan tanggapan resmi atas masukan masyarakat terkait proyek {store.agency.shortName}.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-border bg-card p-1">
          {[
            { id: "all", label: `Semua (${store.feedbacks.length})` },
            {
              id: "pending",
              label: `Menunggu (${store.feedbacks.filter((f) => !f.response).length})`,
            },
            {
              id: "replied",
              label: `Ditanggapi (${store.feedbacks.filter((f) => Boolean(f.response)).length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStatusFilter(tab.id as "all" | "pending" | "replied");
                setCurrentPage(1);
              }}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                statusFilter === tab.id
                  ? "bg-foreground text-background"
                  : "text-zinc-600 hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredFeedbacks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <MessageSquareText className="h-7 w-7 text-zinc-500" strokeWidth={1.75} />
          <p className="mt-3 text-base font-bold text-foreground">
            {store.feedbacks.length === 0
              ? "Belum ada masukan warga"
              : "Tidak ada masukan pada filter ini"}
          </p>
          <p className="mt-1 text-sm font-medium text-zinc-600">
            {store.feedbacks.length === 0
              ? "Masukan yang dikirim warga pada halaman publik proyek akan muncul di sini."
              : "Pilih tab lain untuk melihat daftar masukan warga."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {paginatedFeedbacks.map((feedback) => {
            const isSending = submittingId === feedback.id;
            return (
              <article
                key={feedback.id}
                className="rounded-2xl border border-border bg-card p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-foreground">{feedback.citizenName}</p>
                    <Link
                      href={`/government/projects/${feedback.projectId}`}
                      className="text-xs font-medium text-zinc-600 transition-colors duration-150 hover:text-primary"
                    >
                      {feedback.projectName}
                    </Link>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                      {formatDateId(feedback.createdAt)}
                    </span>
                    {feedback.response ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        Ditanggapi
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                        Menunggu Balasan
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-3 text-sm font-medium leading-relaxed text-foreground">
                  {feedback.content}
                </p>

                {feedback.response ? (
                  <div className="mt-4 rounded-xl border border-border bg-secondary/50 p-4">
                    <p className="text-xs font-bold text-foreground">
                      Tanggapan Resmi · {feedback.respondedByName}
                    </p>
                    <p className="mt-1.5 text-sm font-medium leading-relaxed text-zinc-700">
                      {feedback.response}
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 space-y-2.5 border-t border-border pt-4">
                    <label
                      htmlFor={`reply-${feedback.id}`}
                      className="block text-xs font-bold text-foreground"
                    >
                      Tulis Tanggapan Resmi Instansi
                    </label>
                    <textarea
                      id={`reply-${feedback.id}`}
                      rows={3}
                      value={draftReplies[feedback.id] ?? ""}
                      onChange={(event) =>
                        setDraftReplies((prev) => ({
                          ...prev,
                          [feedback.id]: event.target.value,
                        }))
                      }
                      disabled={isSending}
                      placeholder="Tulis penjelasan jadwal atau tindak lanjut instansi..."
                      className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-60"
                    />
                    {errorById[feedback.id] && (
                      <p className="text-xs font-medium text-primary">{errorById[feedback.id]}</p>
                    )}
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="dark"
                        size="sm"
                        disabled={isSending}
                        onClick={() => void handleReplySubmit(feedback.id)}
                      >
                        {isSending ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                        ) : (
                          <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
                        )}
                        <span>{isSending ? "Mengirim..." : "Kirim Tanggapan"}</span>
                      </Button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}

          <GovernmentPagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredFeedbacks.length}
            pageSize={FEEDBACKS_PAGE_SIZE}
            itemLabel="masukan"
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
}
