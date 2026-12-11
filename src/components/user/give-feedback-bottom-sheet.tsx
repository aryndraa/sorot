"use client";

import * as React from "react";
import { Building2, ChevronDown, Loader2, MessageSquare, Send, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import type { FeedbackProjectOption } from "@/services/user/feedbacks.service";
import { Button } from "@/components/ui/button";

const MIN_FEEDBACK_LENGTH = 10;
const MAX_FEEDBACK_LENGTH = 500;

interface GiveFeedbackBottomSheetProps {
  isOpen: boolean;
  projectOptions: FeedbackProjectOption[];
  onClose: () => void;
  onSimulatedSubmit: (projectLabel: string) => void;
}

export function GiveFeedbackBottomSheet({
  isOpen,
  projectOptions,
  onClose,
  onSimulatedSubmit,
}: GiveFeedbackBottomSheetProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedProjectId, setSelectedProjectId] = React.useState("");
  const [content, setContent] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const trimmedLength = content.trim().length;
  const isFormValid =
    selectedProjectId !== "" &&
    trimmedLength >= MIN_FEEDBACK_LENGTH &&
    content.length <= MAX_FEEDBACK_LENGTH;

  // Lock background scroll & handle Escape key while open
  React.useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isSubmitting, onClose]);

  const handleClose = () => {
    if (isSubmitting) return;
    setSelectedProjectId("");
    setContent("");
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isFormValid || isSubmitting) return;

    const chosenProject = projectOptions.find((item) => item.id === selectedProjectId);
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 400));
    setIsSubmitting(false);
    setSelectedProjectId("");
    setContent("");
    onSimulatedSubmit(chosenProject?.label ?? "Proyek Terpilih");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="give-feedback-sheet-title"
        >
          {/* Dark Transparent Overlay */}
          <motion.div
            initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: prefersReducedMotion ? 1 : 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
            onClick={handleClose}
            className="fixed inset-0 bg-surface-dark/60 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Bottom Sheet Panel */}
          <motion.div
            initial={{ y: prefersReducedMotion ? 0 : "100%" }}
            animate={{ y: 0 }}
            exit={{ y: prefersReducedMotion ? 0 : "100%" }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }
            }
            onClick={(event) => event.stopPropagation()}
            className="relative z-10 flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border-t border-x border-border bg-card shadow-2xl"
          >
            {/* Top Drag Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <span className="h-1 w-10 rounded-full bg-border" aria-hidden="true" />
            </div>

            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border px-5 pt-2 pb-4 sm:px-7">
              <div className="space-y-1">
                <h2
                  id="give-feedback-sheet-title"
                  className="font-heading text-lg font-bold tracking-tight text-foreground sm:text-xl"
                >
                  Give Feedback
                </h2>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  Bagikan pertanyaan, saran, atau pendapat Anda mengenai proyek pembangunan.
                </p>
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                aria-label="Tutup panel Give Feedback"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7">
                {/* A. Proyek Terkait */}
                <div className="space-y-2">
                  <label
                    htmlFor="feedback-project-select"
                    className="block text-xs font-bold text-foreground"
                  >
                    Proyek Terkait <span className="text-primary">*</span>
                  </label>

                  <div className="relative">
                    <Building2
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <select
                      id="feedback-project-select"
                      value={selectedProjectId}
                      onChange={(event) => setSelectedProjectId(event.target.value)}
                      className={cn(
                        "h-11 w-full appearance-none rounded-xl border border-border bg-background pr-10 pl-10 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        selectedProjectId ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      <option value="">Pilih proyek...</option>
                      {projectOptions.map((project) => (
                        <option key={project.id} value={project.id} className="text-foreground">
                          {project.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* B. Isi Masukan */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="feedback-content-textarea"
                      className="block text-xs font-bold text-foreground"
                    >
                      Isi Masukan <span className="text-primary">*</span>
                    </label>
                    <span
                      className={cn(
                        "font-mono text-[11px] tabular-nums",
                        content.length > MAX_FEEDBACK_LENGTH
                          ? "font-semibold text-destructive"
                          : "text-muted-foreground"
                      )}
                    >
                      {content.length} / {MAX_FEEDBACK_LENGTH} karakter
                    </span>
                  </div>

                  <div className="relative">
                    <MessageSquare
                      className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-muted-foreground"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <textarea
                      id="feedback-content-textarea"
                      rows={4}
                      maxLength={MAX_FEEDBACK_LENGTH}
                      value={content}
                      onChange={(event) => setContent(event.target.value)}
                      placeholder="Tuliskan masukan Anda di sini..."
                      className="w-full rounded-xl border border-border bg-background py-3 pr-3.5 pl-10 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>

                  <p className="text-[11px] text-muted-foreground">
                    Minimal {MIN_FEEDBACK_LENGTH} karakter agar masukan dapat dikirimkan.
                  </p>
                </div>
              </div>

              {/* Sticky Bottom Action Footer */}
              <div className="border-t border-border bg-card px-5 py-4 sm:px-7">
                <Button
                  type="submit"
                  variant="default"
                  size="lg"
                  disabled={!isFormValid || isSubmitting}
                  className="w-full"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Mengirim Masukan...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>Kirim Masukan</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
