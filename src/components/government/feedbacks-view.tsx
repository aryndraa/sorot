"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, MessageSquareText, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateId } from "@/lib/helpers/format-date";
import { replyToGovernmentFeedbackAsync } from "@/services/government/government.service";
import { notifyGovernment } from "@/services/government/government-toast";
import {
  refreshGovernmentStore,
  useGovernmentDemoStore,
} from "@/services/government/use-government-demo";

export function FeedbacksView() {
  const store = useGovernmentDemoStore();
  const [draftReplies, setDraftReplies] = useState<Record<string, string>>({});
  const [errorById, setErrorById] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);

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
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Masukan &amp; Pertanyaan Warga
        </h1>
        <p className="mt-1.5 text-sm font-medium text-zinc-600">
          Berikan tanggapan resmi atas masukan masyarakat terkait proyek pembangunan{" "}
          {store.agency.shortName}.
        </p>
      </div>

      {store.feedbacks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <MessageSquareText className="h-7 w-7 text-zinc-500" strokeWidth={1.75} />
          <p className="mt-3 text-base font-bold text-foreground">Belum ada masukan warga</p>
          <p className="mt-1 text-sm font-medium text-zinc-600">
            Masukan yang dikirim warga pada halaman publik proyek akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {store.feedbacks.map((feedback) => {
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
                        size="sm"
                        disabled={isSending}
                        onClick={() => void handleReplySubmit(feedback.id)}
                      >
                        {isSending ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                        ) : (
                          <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
                        )}
                        {isSending ? "Mengirim..." : "Kirim Tanggapan"}
                      </Button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
