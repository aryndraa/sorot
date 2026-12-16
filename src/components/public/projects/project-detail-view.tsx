"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  Calendar,
  CheckCircle2,
  FolderOpen,
  MapPin,
  MessageSquare,
  MessageSquarePlus,
  RotateCcw,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  getCurrentCitizenProfile,
  subscribeToAuthChanges,
} from "@/services/auth/auth.service";
import {
  formatCurrencyCompact,
  formatPercentage,
} from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import type { LiveProjectDetailData } from "@/services/public/project-detail-supabase.service";
import { ProjectBudgetSection } from "@/components/public/projects/budget/project-budget-section";
import { partitionProjectDocuments } from "@/components/public/projects/documents/project-documents-helper";
import { ProjectDocumentsSection } from "@/components/public/projects/documents/project-documents-section";
import { ProjectOverviewSection } from "@/components/public/projects/overview/project-overview-section";
import { PublicProjectCard } from "@/components/public/projects/public-project-card";
import { ProjectChatbot } from "@/components/public/projects/project-chatbot";
import { ProjectTimeline } from "@/components/public/projects/timeline/project-timeline";
import {
  GiveFeedbackBottomSheet,
  type GiveFeedbackSubmitPayload,
  type GiveFeedbackSubmitResult,
} from "@/components/shared/give-feedback-bottom-sheet";
import { ProjectStatusBadge, RiskLevelBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";

type DetailTab = "overview" | "budget" | "timeline" | "documents" | "feedback";

const DETAIL_TABS: { id: DetailTab; label: string }[] = [
  { id: "overview", label: "Ringkasan" },
  { id: "budget", label: "Anggaran" },
  { id: "timeline", label: "Linimasa" },
  { id: "documents", label: "Dokumen Pendukung" },
  { id: "feedback", label: "Masukan" },
];

function SectionEmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof FolderOpen;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-10 text-center">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-muted-foreground shadow-xs">
        <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="max-w-md text-xs leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}

function SectionErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/70 px-4 py-3.5 sm:flex-row sm:items-center"
    >
      <div className="flex items-center gap-2.5 text-xs text-red-800">
        <AlertCircle className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
        <span className="font-medium">{message}</span>
      </div>
      <Button type="button" variant="outline" size="sm" onClick={onRetry} className="shrink-0">
        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        <span>Coba Muat Ulang</span>
      </Button>
    </div>
  );
}

interface ProjectDetailViewProps {
  detail: LiveProjectDetailData;
  isAuthenticated?: boolean;
  initialOpenFeedback?: boolean;
  initialOpenReport?: boolean;
}

export function ProjectDetailView({
  detail,
  isAuthenticated = false,
  initialOpenFeedback = false,
  initialOpenReport = false,
}: ProjectDetailViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    project,
    targetProgress,
    progressGap,
    richMetadata,
    availability,
    updates,
    media,
    feedbacks,
    relatedProjects,
    partialErrors,
  } = detail;
  const isPlannedProject = project.isPlanned || project.status === "planned";
  const [isAuth, setIsAuth] = React.useState(isAuthenticated);
  const [activeTab, setActiveTab] = React.useState<DetailTab>("overview");
  const [isFeedbackSheetOpen, setIsFeedbackSheetOpen] = React.useState(
    Boolean(isAuthenticated && initialOpenFeedback)
  );
  const [feedbackToast, setFeedbackToast] = React.useState<string | null>(null);

  React.useEffect(() => {
    let isMounted = true;
    const syncAuth = async () => {
      const profile = await getCurrentCitizenProfile();
      if (!isMounted) return;
      const hasSession = Boolean(profile);
      setIsAuth(hasSession);
      if (!hasSession) {
        setIsFeedbackSheetOpen(false);
      }
    };

    const unsubscribe = subscribeToAuthChanges(() => {
      void syncAuth();
    });
    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  React.useEffect(() => {
    if (isAuth && initialOpenFeedback) {
      router.replace(pathname, { scroll: false });
    }
  }, [initialOpenFeedback, isAuth, pathname, router]);

  React.useEffect(() => {
    if (isAuth && initialOpenReport && !isPlannedProject) {
      router.replace(
        `/user/reports/create?project=${encodeURIComponent(project.code)}`
      );
    }
  }, [initialOpenReport, isAuth, isPlannedProject, project.code, router]);

  React.useEffect(() => {
    if (!feedbackToast) return;
    const timer = setTimeout(() => setFeedbackToast(null), 6000);
    return () => clearTimeout(timer);
  }, [feedbackToast]);

  const handleOpenFeedback = () => {
    if (!isAuth) {
      const nextUrl = `${pathname}?feedback=open`;
      router.push(`/login?next=${encodeURIComponent(nextUrl)}`);
      return;
    }
    setIsFeedbackSheetOpen(true);
  };

  const handleOpenCreateReport = () => {
    if (isPlannedProject) return;
    if (!isAuth) {
      const nextUrl = `${pathname}?report=open`;
      router.push(`/login?next=${encodeURIComponent(nextUrl)}`);
      return;
    }
    router.push(`/user/reports/create?project=${encodeURIComponent(project.code)}`);
  };

  const handleSubmitPublicFeedback = async (
    payload: GiveFeedbackSubmitPayload
  ): Promise<GiveFeedbackSubmitResult> => {
    try {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        return {
          ok: false,
          errorMessage: "Sesi login Anda telah berakhir. Silakan masuk kembali untuk mengirim masukan.",
        };
      }

      const { error: insertError } = await supabase.from("feedbacks").insert({
        project_id: project.id,
        user_id: user.id,
        content: payload.content,
      });

      if (insertError) {
        console.error("[ProjectDetail] Failed to insert feedback:", insertError.message);
        return {
          ok: false,
          errorMessage:
            insertError.message.toLowerCase().includes("row-level security")
              ? "Masukan hanya dapat dikirim menggunakan akun warga aktif."
              : "Gagal menyimpan masukan ke database. Silakan coba beberapa saat lagi.",
        };
      }

      setIsFeedbackSheetOpen(false);
      setActiveTab("feedback");
      setFeedbackToast(
        `Masukan Anda untuk "${project.name}" berhasil dikirim dan tercatat di riwayat masukan Anda.`
      );
      router.refresh();
      return { ok: true };
    } catch (err) {
      console.error("[ProjectDetail] Unexpected feedback submit error:", err);
      return {
        ok: false,
        errorMessage: "Terjadi gangguan koneksi saat mengirim masukan. Silakan coba kembali.",
      };
    }
  };

  const { supportingDocuments } = React.useMemo(
    () => partitionProjectDocuments(richMetadata, media),
    [richMetadata, media]
  );

  const computedRiskLevel = React.useMemo(() => {
    if (isPlannedProject || !project.startDate || !project.endDate) return null;
    return calculateProjectRisk({
      startDate: project.startDate,
      endDate: project.endDate,
      actualProgress: project.progress,
      budgetCeiling: project.budgetCeiling,
      realization: project.realization,
    }).riskLevel;
  }, [
    isPlannedProject,
    project.budgetCeiling,
    project.endDate,
    project.progress,
    project.realization,
    project.startDate,
  ]);
  const plannedBudgetYear = project.startDate
    ? String(new Date(project.startDate).getFullYear())
    : "Belum tersedia";

  const clampedProgress = Math.min(Math.max(project.progress, 0), 100);
  const absorptionRate =
    project.budgetCeiling > 0 ? (project.realization / project.budgetCeiling) * 100 : null;

  const progressBarClass =
    project.status === "delayed"
      ? "bg-primary"
      : project.status === "completed" || clampedProgress >= 100
        ? "bg-emerald-600"
        : "bg-foreground";

  const delayStatusLabel =
    project.status === "delayed"
      ? "Terlambat dari jadwal"
      : project.status === "completed"
        ? "Selesai"
        : project.status === "planned"
          ? "Belum dimulai"
          : "Sesuai status berjalan";

  return (
    <div className="space-y-8">
      {/* A. Breadcrumb: Home / Projects or Planned / Current Project Name */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
      >
        <Link href="/" className="font-medium transition-colors hover:text-foreground">
          Beranda
        </Link>
        <span>/</span>
        <Link
          href={isPlannedProject ? "/planned" : "/projects"}
          className="font-medium transition-colors hover:text-foreground"
        >
          {isPlannedProject ? "Rencana" : "Proyek"}
        </Link>
        <span>/</span>
        <span className="line-clamp-1 font-semibold text-foreground">{project.name}</span>
      </nav>

      {/* B. Project Header & C. Progress Summary */}
      <header className="grid grid-cols-1 gap-6 rounded-3xl border border-border bg-card p-5 md:p-7 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2">
            <ProjectStatusBadge status={project.status} />
            {computedRiskLevel && <RiskLevelBadge riskLevel={computedRiskLevel} />}
            <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
              {project.category}
            </span>
            <span className="rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-xs text-muted-foreground tabular-nums">
              {project.code}
            </span>
          </div>

          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {project.name}
          </h1>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              {project.region}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              {project.agency}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              {project.startDate && project.endDate
                ? `${formatDateId(project.startDate)} – ${formatDateId(project.endDate)}`
                : "Jadwal belum tersedia"}
            </span>
          </div>

          {/* C. Planning Summary (for Planned) or Progress Summary (for Active/Completed) */}
          {isPlannedProject ? (
            <div className="space-y-2 rounded-2xl bg-muted/60 p-3.5">
              <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-[11px] text-muted-foreground">Status Tahapan</p>
                  <p className="mt-0.5 text-xs font-bold text-foreground">
                    Dalam Perencanaan
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Tahun Anggaran</p>
                  <p className="mt-0.5 font-mono text-xs font-bold text-foreground tabular-nums">
                    TA {plannedBudgetYear}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Pelaksanaan Fisik</p>
                  <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                    Belum dimulai
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 rounded-2xl bg-muted/60 p-3.5">
              <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <div>
                  <p className="text-[11px] text-muted-foreground">Progres Aktual</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-foreground tabular-nums">
                    {formatPercentage(clampedProgress, clampedProgress % 1 === 0 ? 0 : 1)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Target Progres</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-foreground tabular-nums">
                    {availability.hasTargetProgress && targetProgress !== null
                      ? formatPercentage(targetProgress, targetProgress % 1 === 0 ? 0 : 1)
                      : "Belum tersedia"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Selisih Progres</p>
                  <p
                    className={cn(
                      "mt-0.5 font-mono text-sm font-bold tabular-nums",
                      progressGap !== null && progressGap <= -15
                        ? "text-primary"
                        : progressGap !== null && progressGap >= 0
                          ? "text-emerald-700"
                          : "text-foreground"
                    )}
                  >
                    {availability.hasTargetProgress && progressGap !== null
                      ? `${progressGap > 0 ? "+" : ""}${formatPercentage(progressGap, progressGap % 1 === 0 ? 0 : 1)}`
                      : "Belum tersedia"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Status Jadwal</p>
                  <p
                    className={cn(
                      "mt-0.5 text-xs font-semibold",
                      project.status === "delayed" ? "text-primary" : "text-foreground"
                    )}
                  >
                    {delayStatusLabel}
                  </p>
                </div>
              </div>

              <div
                className="h-2 w-full overflow-hidden rounded-full bg-background"
                role="progressbar"
                aria-label="Progres fisik aktual proyek"
                aria-valuenow={Math.round(clampedProgress)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={cn("h-full rounded-full transition-all duration-500", progressBarClass)}
                  style={{ width: `${clampedProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-muted p-4 lg:col-span-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">
                {isPlannedProject ? "Pagu Rencana" : "Pagu Anggaran"}
              </p>
              <p className="mt-0.5 font-mono text-base font-bold text-foreground tabular-nums">
                {project.budgetCeiling > 0
                  ? formatCurrencyCompact(project.budgetCeiling)
                  : "Belum tersedia"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">
                {isPlannedProject ? "Tahun Anggaran" : "Serapan Dana"}
              </p>
              <p className="mt-0.5 font-mono text-base font-bold text-foreground tabular-nums">
                {isPlannedProject
                  ? `TA ${plannedBudgetYear}`
                  : absorptionRate !== null
                    ? formatPercentage(absorptionRate, 1)
                    : "Belum tersedia"}
              </p>
            </div>
          </div>

          <div className="border-t border-border/70 pt-3">
            <p className="text-[11px] text-muted-foreground">Pelaksana Kontrak</p>
            <p className="mt-0.5 text-xs font-semibold text-foreground">
              {availability.hasContractor ? project.contractor : "Informasi belum tersedia"}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {!isPlannedProject && (
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={handleOpenCreateReport}
                className="w-full group"
              >
                <span>Laporkan Kendala Proyek</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Button>
            )}

            <Button
              type="button"
              variant={isPlannedProject ? "default" : "outline"}
              size="sm"
              onClick={handleOpenFeedback}
              className="w-full"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Berikan Masukan</span>
            </Button>
          </div>
        </div>
      </header>

      {feedbackToast && (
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
            <p className="leading-relaxed font-medium">{feedbackToast}</p>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackToast(null)}
            aria-label="Tutup notifikasi masukan"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-emerald-800 transition-colors hover:bg-emerald-100"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* D. Detail Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Bagian detail proyek"
        className="flex items-center gap-2 overflow-x-auto border-b border-border pb-3"
      >
        {DETAIL_TABS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
              {tab.id === "timeline" && (
                <span className="ml-1.5 font-mono text-[11px] tabular-nums">
                  ({updates.length})
                </span>
              )}
              {tab.id === "documents" && (
                <span className="ml-1.5 font-mono text-[11px] tabular-nums">
                  ({supportingDocuments.length})
                </span>
              )}
              {tab.id === "feedback" && (
                <span className="ml-1.5 font-mono text-[11px] tabular-nums">
                  ({feedbacks.length})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === "overview" && (
        <ProjectOverviewSection
          project={project}
          availability={availability}
          richMetadata={richMetadata}
          media={media}
          partialMediaError={partialErrors.media}
          onRetry={() => router.refresh()}
          plannedBudgetYear={plannedBudgetYear}
        />
      )}

      {/* Tab 2: Budget */}
      {activeTab === "budget" && (
        <ProjectBudgetSection
          project={project}
          availability={availability}
          budgetData={richMetadata.budgetData}
          media={media}
          partialMediaError={partialErrors.media}
          onRetry={() => router.refresh()}
          plannedBudgetYear={plannedBudgetYear}
        />
      )}

      {/* Tab 3: Timeline (from public.project_updates) */}
      {activeTab === "timeline" && (
        <ProjectTimeline
          updates={updates}
          isPlannedProject={isPlannedProject}
          partialError={partialErrors.updates}
          onRetry={() => router.refresh()}
        />
      )}

      {/* Tab 4: Supporting Documents (excluding Proposal) */}
      {activeTab === "documents" && (
        <ProjectDocumentsSection
          projectCode={project.code}
          documents={supportingDocuments}
          partialMediaError={partialErrors.media}
          onRetry={() => router.refresh()}
        />
      )}

      {/* Tab 5: Feedback (from public.feedbacks) */}
      {activeTab === "feedback" && (
        <section aria-label="Masukan warga" className="space-y-4">
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-muted/50 p-4 sm:flex-row sm:items-center">
            <p className="text-xs text-muted-foreground">
              {isAuth
                ? "Sampaikan pertanyaan, saran, atau pendapat Anda terkait proyek ini secara langsung."
                : "Ingin menyampaikan masukan atau pertanyaan mengenai proyek ini? Silakan masuk dengan akun warga."}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenFeedback}
              className="shrink-0"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{isAuth ? "Berikan Masukan" : "Masuk untuk Beri Masukan"}</span>
            </Button>
          </div>

          {partialErrors.feedbacks ? (
            <SectionErrorState
              message="Gagal memuat masukan warga dari database."
              onRetry={() => router.refresh()}
            />
          ) : feedbacks.length === 0 ? (
            <SectionEmptyState
              icon={MessageSquare}
              title="Belum ada feedback untuk proyek ini"
              description="Belum terdapat masukan atau pertanyaan warga yang tercatat pada proyek ini."
            />
          ) : (
            <div className="space-y-3">
              {feedbacks.map((item) => (
                <div
                  key={item.id}
                  className="space-y-3 rounded-2xl border border-border bg-card p-5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-foreground">Warga Terdaftar</span>
                    <span className="font-mono text-muted-foreground tabular-nums">
                      {formatDateId(item.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-foreground">{item.content}</p>
                  {item.response ? (
                    <div className="rounded-xl bg-muted p-3.5 text-xs">
                      <p className="font-bold text-foreground">Tanggapan {project.agency}</p>
                      <p className="mt-1 leading-relaxed text-muted-foreground">{item.response}</p>
                    </div>
                  ) : (
                    <p className="text-[11px] text-muted-foreground">
                      Belum ada tanggapan dari instansi pelaksana.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* F. Related Projects (Always rendered) */}
      <section aria-label="Proyek terkait" className="space-y-4 border-t border-border pt-8">
        <h2 className="font-heading text-lg font-bold text-foreground">Proyek Terkait</h2>

        {partialErrors.related ? (
          <SectionErrorState
            message="Gagal memuat daftar proyek terkait dari database."
            onRetry={() => router.refresh()}
          />
        ) : relatedProjects.length === 0 ? (
          <SectionEmptyState
            icon={FolderOpen}
            title="Belum ada proyek terkait"
            description="Belum ditemukan proyek lain dalam kategori yang sama di database."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {relatedProjects.map((item) => (
              <PublicProjectCard key={item.id} project={item} />
            ))}
          </div>
        )}
      </section>
      {/* Give Feedback Slide-Up Bottom Sheet (Locked to Current Project) */}
      <GiveFeedbackBottomSheet
        isOpen={isFeedbackSheetOpen}
        projectOptions={[]}
        lockedProject={{
          id: project.id,
          name: project.name,
          code: project.code,
        }}
        onClose={() => setIsFeedbackSheetOpen(false)}
        onSubmitFeedback={handleSubmitPublicFeedback}
      />

      {/* Project-Scoped AI Chatbot (Local Session State Only) */}
      <ProjectChatbot projectCode={project.code} projectName={project.name} />
    </div>
  );
}
