"use client";

import * as React from "react";
import { AlertCircle, Loader2, MessageSquare, Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { ProjectChatTurn } from "@/types/ai.types";

interface ProjectChatbotProps {
  projectCode: string;
  projectName: string;
}

const SUGGESTED_QUESTIONS = [
  "Ringkas informasi proyek ini.",
  "Bagaimana perkembangan proyek saat ini?",
  "Bagaimana penggunaan anggarannya?",
  "Apa saja perkembangan terakhir proyek ini?",
] as const;

export function ProjectChatbot({ projectCode, projectName }: ProjectChatbotProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<ProjectChatTurn[]>([]);
  const [input, setInput] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const listEndRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, messages, isLoading]);

  const sendMessage = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isLoading) return;

    const historyToSend = messages.slice(-6);
    const nextMessages: ProjectChatTurn[] = [...messages, { role: "user", text: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const response = await fetch(
        `/api/public/projects/${encodeURIComponent(projectCode)}/chat`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            history: historyToSend,
          }),
        }
      );

      const payload = (await response.json()) as {
        success: boolean;
        message: string;
        data?: { reply: string };
      };

      if (!response.ok || !payload.success || !payload.data?.reply) {
        setErrorMessage(
          payload.message || "Gagal mendapatkan jawaban dari Asisten AI proyek."
        );
        return;
      }

      setMessages((prev) => [...prev, { role: "model", text: payload.data!.reply }]);
    } catch {
      setErrorMessage("Gangguan koneksi saat menghubungi Asisten AI. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
      {!isOpen ? (
        <Button
          type="button"
          variant="dark"
          size="default"
          onClick={() => setIsOpen(true)}
          aria-label={`Tanya AI tentang proyek ${projectName}`}
          className="rounded-full shadow-lg"
        >
          <Sparkles className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />
          <span>Tanya AI Proyek</span>
        </Button>
      ) : (
        <section
          aria-label={`Asisten AI untuk proyek ${projectName}`}
          className="flex h-[460px] max-h-[78vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl sm:w-[380px]"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-border bg-surface-dark px-4 py-3.5 text-white">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} />
                <span className="text-xs font-bold tracking-tight">Asisten AI Proyek</span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-zinc-300">
                {projectCode} · {projectName}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup asisten AI"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5 text-xs">
            {messages.length === 0 ? (
              <div className="space-y-3">
                <div className="rounded-2xl border border-border bg-muted/40 p-3.5 text-muted-foreground">
                  <div className="flex items-center gap-1.5 font-semibold text-foreground">
                    <MessageSquare className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} />
                    <span>Tanyakan seputar proyek ini</span>
                  </div>
                  <p className="mt-1 leading-relaxed">
                    Jawaban dibuat berdasarkan data resmi proyek yang sedang Anda buka dan tidak
                    disimpan ke database.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-muted-foreground">
                    Pertanyaan cepat:
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {SUGGESTED_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendMessage(q)}
                        className="rounded-xl border border-border bg-background px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-muted"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "flex",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap",
                      msg.role === "user"
                        ? "bg-foreground text-background"
                        : "border border-border bg-muted/50 text-foreground"
                    )}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}

            {isLoading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-border bg-muted/50 px-3.5 py-2.5 text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Menyiapkan jawaban...</span>
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-red-900"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <p className="leading-relaxed">{errorMessage}</p>
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-border bg-card px-3 py-2.5"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tulis pertanyaan tentang proyek ini..."
              disabled={isLoading}
              maxLength={500}
              className="h-9 text-xs"
            />
            <Button
              type="submit"
              variant="default"
              size="icon"
              disabled={isLoading || input.trim().length < 2}
              aria-label="Kirim pertanyaan"
            >
              <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Button>
          </form>
        </section>
      )}
    </div>
  );
}
