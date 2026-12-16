"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  Building2,
  Check,
  ChevronDown,
  Loader2,
  MessageSquare,
  Search,
  Send,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { triggerClientCacheInvalidation } from "@/lib/cache/client-revalidate";
import type { FeedbackProjectOption } from "@/services/user/feedbacks.service";
import { Button } from "@/components/ui/button";

const MIN_FEEDBACK_LENGTH = 10;
const MAX_FEEDBACK_LENGTH = 500;

export interface LockedFeedbackProject {
  id: string;
  name: string;
  code?: string;
}

export interface GiveFeedbackSubmitPayload {
  projectId: string;
  projectLabel: string;
  content: string;
}

export interface GiveFeedbackSubmitResult {
  ok: boolean;
  errorMessage?: string;
}

interface GiveFeedbackBottomSheetProps {
  isOpen: boolean;
  projectOptions: FeedbackProjectOption[];
  lockedProject?: LockedFeedbackProject | null;
  onClose: () => void;
  onSimulatedSubmit?: (projectLabel: string) => void;
  onSubmitFeedback?: (
    payload: GiveFeedbackSubmitPayload
  ) => Promise<GiveFeedbackSubmitResult>;
}

export function GiveFeedbackBottomSheet({
  isOpen,
  projectOptions,
  lockedProject = null,
  onClose,
  onSimulatedSubmit,
  onSubmitFeedback,
}: GiveFeedbackBottomSheetProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedProjectId, setSelectedProjectId] = React.useState("");
  const [projectSearch, setProjectSearch] = React.useState("");
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = React.useState(false);
  const [highlightedProjectIndex, setHighlightedProjectIndex] = React.useState(0);
  const [content, setContent] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const projectComboboxRef = React.useRef<HTMLDivElement | null>(null);
  const projectListboxRef = React.useRef<HTMLDivElement | null>(null);
  const [dropdownRect, setDropdownRect] = React.useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
  } | null>(null);

  const updateDropdownRect = React.useCallback(() => {
    const el = projectComboboxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 16;
    const maxHeight = Math.max(120, Math.min(224, spaceBelow));
    setDropdownRect({
      top: rect.bottom + 8,
      left: rect.left,
      width: rect.width,
      maxHeight,
    });
  }, []);

  const filteredProjectOptions = React.useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    if (!q) return projectOptions;
    return projectOptions.filter((opt) => opt.label.toLowerCase().includes(q));
  }, [projectOptions, projectSearch]);

  React.useEffect(() => {
    if (!isProjectDropdownOpen) return;

    const rafId = window.requestAnimationFrame(updateDropdownRect);

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      const inCombobox = projectComboboxRef.current?.contains(target) ?? false;
      const inListbox = projectListboxRef.current?.contains(target) ?? false;
      if (!inCombobox && !inListbox) {
        setIsProjectDropdownOpen(false);
      }
    };

    const handleReposition = () => updateDropdownRect();

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [isProjectDropdownOpen, updateDropdownRect]);

  const isLockedProject = Boolean(lockedProject);
  const effectiveProjectId = lockedProject ? lockedProject.id : selectedProjectId;

  const trimmedLength = content.trim().length;
  const isFormValid =
    effectiveProjectId !== "" &&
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
    setProjectSearch("");
    setIsProjectDropdownOpen(false);
    setHighlightedProjectIndex(0);
    setContent("");
    setSubmitError(null);
    onClose();
  };

  const handleSelectProjectOption = (option: FeedbackProjectOption) => {
    setSelectedProjectId(option.id);
    setProjectSearch(option.label);
    setIsProjectDropdownOpen(false);
    setHighlightedProjectIndex(0);
  };

  const handleClearProjectSelection = () => {
    setSelectedProjectId("");
    setProjectSearch("");
    setHighlightedProjectIndex(0);
    setIsProjectDropdownOpen(true);
  };

  const handleProjectInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isProjectDropdownOpen && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      setIsProjectDropdownOpen(true);
      return;
    }

    if (!isProjectDropdownOpen || filteredProjectOptions.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedProjectIndex((prev) => (prev + 1) % filteredProjectOptions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedProjectIndex(
        (prev) => (prev - 1 + filteredProjectOptions.length) % filteredProjectOptions.length
      );
    } else if (event.key === "Enter") {
      const target = filteredProjectOptions[highlightedProjectIndex];
      if (target) {
        event.preventDefault();
        handleSelectProjectOption(target);
      }
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isFormValid || isSubmitting) return;

    setSubmitError(null);

    const chosenLabel = lockedProject
      ? lockedProject.name
      : (projectOptions.find((item) => item.id === effectiveProjectId)?.label ??
        "Proyek Terpilih");

    if (onSubmitFeedback) {
      setIsSubmitting(true);
      try {
        const result = await onSubmitFeedback({
          projectId: effectiveProjectId,
          projectLabel: chosenLabel,
          content: content.trim(),
        });
        if (!result.ok) {
          setSubmitError(
            result.errorMessage ??
              "Gagal mengirim masukan. Silakan coba beberapa saat lagi."
          );
          return;
        }
        void triggerClientCacheInvalidation({
          event: "feedback_mutation",
          projectCode: lockedProject?.code,
        });
        setSelectedProjectId("");
        setProjectSearch("");
        setIsProjectDropdownOpen(false);
        setContent("");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 400));
    setIsSubmitting(false);
    setSelectedProjectId("");
    setProjectSearch("");
    setIsProjectDropdownOpen(false);
    setContent("");
    onSimulatedSubmit?.(chosenLabel);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="give-feedback-sheet-title"
        >
          {/* Dark Transparent Overlay */}
          <motion.div
            initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: prefersReducedMotion ? 1 : 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 bg-surface-dark/60 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Centered Pop-Up Modal */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.96, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.96, y: 8 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.25, ease: [0.16, 1, 0.3, 1] }
            }
            onClick={(event) => event.stopPropagation()}
            className="relative z-10 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
              <div className="space-y-1">
                <h2
                  id="give-feedback-sheet-title"
                  className="font-heading text-lg font-bold tracking-tight text-foreground sm:text-xl"
                >
                  Berikan Masukan
                </h2>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  Bagikan pertanyaan, saran, atau pendapat Anda mengenai proyek pembangunan.
                </p>
              </div>

              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                aria-label="Tutup panel Berikan Masukan"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7">
                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/80 px-3.5 py-3 text-xs text-red-900"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <p className="leading-relaxed font-medium">{submitError}</p>
                  </div>
                )}

                {/* A. Proyek Terkait */}
                <div className="space-y-2">
                  <label
                    htmlFor={isLockedProject ? undefined : "feedback-project-select"}
                    className="block text-xs font-bold text-foreground"
                  >
                    Proyek Terkait <span className="text-primary">*</span>
                  </label>

                  {lockedProject ? (
                    <div
                      aria-label="Proyek terkait terkunci"
                      className="flex min-h-11 items-center gap-3 rounded-xl border border-border bg-muted/50 px-3.5 py-2.5 text-sm font-medium text-foreground"
                    >
                      <Building2
                        className="h-4 w-4 shrink-0 text-muted-foreground"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1 leading-snug">{lockedProject.name}</span>
                    </div>
                  ) : (
                    <div ref={projectComboboxRef} className="relative">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <input
                        id="feedback-project-select"
                        type="text"
                        role="combobox"
                        aria-autocomplete="list"
                        aria-expanded={isProjectDropdownOpen}
                        aria-controls="feedback-project-listbox"
                        value={projectSearch}
                        onFocus={() => setIsProjectDropdownOpen(true)}
                        onKeyDown={handleProjectInputKeyDown}
                        onChange={(event) => {
                          const nextSearch = event.target.value;
                          setProjectSearch(nextSearch);
                          setIsProjectDropdownOpen(true);
                          setHighlightedProjectIndex(0);
                          if (selectedProjectId) {
                            const currentOption = projectOptions.find(
                              (opt) => opt.id === selectedProjectId
                            );
                            if (currentOption && currentOption.label !== nextSearch) {
                              setSelectedProjectId("");
                            }
                          }
                        }}
                        placeholder="Ketik untuk mencari atau pilih proyek..."
                        className="h-11 w-full rounded-xl border border-border bg-background pr-16 pl-10 text-sm font-medium text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />

                      <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-1">
                        {projectSearch && (
                          <button
                            type="button"
                            onClick={handleClearProjectSelection}
                            aria-label="Hapus pencarian proyek"
                            className="flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setIsProjectDropdownOpen((prev) => !prev)}
                          aria-label="Buka daftar proyek"
                          className="flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 transition-transform duration-150",
                              isProjectDropdownOpen && "rotate-180 text-foreground"
                            )}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      {isProjectDropdownOpen &&
                        dropdownRect &&
                        typeof document !== "undefined" &&
                        createPortal(
                          <div
                            ref={projectListboxRef}
                            id="feedback-project-listbox"
                            role="listbox"
                            aria-label="Daftar proyek pembangunan"
                            onClick={(event) => event.stopPropagation()}
                            style={{
                              position: "fixed",
                              top: dropdownRect.top,
                              left: dropdownRect.left,
                              width: dropdownRect.width,
                              maxHeight: dropdownRect.maxHeight,
                            }}
                            className="z-[60] overflow-y-auto rounded-2xl border border-border bg-card p-1.5 shadow-xl"
                          >
                            {filteredProjectOptions.length === 0 ? (
                              <p className="px-3 py-3 text-center text-xs text-muted-foreground">
                                Tidak ada proyek yang cocok dengan pencarian Anda.
                              </p>
                            ) : (
                              filteredProjectOptions.map((project, index) => {
                                const isSelected = project.id === selectedProjectId;
                                const isHighlighted = index === highlightedProjectIndex;
                                return (
                                  <button
                                    key={project.id}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onMouseDown={(event) => event.preventDefault()}
                                    onMouseEnter={() => setHighlightedProjectIndex(index)}
                                    onClick={() => handleSelectProjectOption(project)}
                                    className={cn(
                                      "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition-colors",
                                      isSelected
                                        ? "bg-primary/10 font-semibold text-primary"
                                        : isHighlighted
                                          ? "bg-muted font-medium text-foreground"
                                          : "font-medium text-foreground hover:bg-muted/70"
                                    )}
                                  >
                                    <span className="leading-snug">{project.label}</span>
                                    {isSelected && (
                                      <Check
                                        className="h-3.5 w-3.5 shrink-0 text-primary"
                                        strokeWidth={2}
                                        aria-hidden="true"
                                      />
                                    )}
                                  </button>
                                );
                              })
                            )}
                          </div>,
                          document.body
                        )}
                    </div>
                  )}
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
