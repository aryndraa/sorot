import {
  Activity,
  AlertCircle,
  AlertTriangle,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  Inbox,
  ShieldAlert,
  ShieldCheck,
  Wrench,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PROJECT_STATUS_LABELS, RISK_LEVEL_LABELS } from "@/lib/constants/project-status";
import { REPORT_STATUS_LABELS, type ReportStatus } from "@/lib/constants/report-status";
import type { ProjectStatus, RiskLevel } from "@/types/project.types";

const BASE_BADGE_CLASSES =
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap";

const PROJECT_STATUS_STYLES: Record<ProjectStatus, string> = {
  planned: "border-zinc-200 bg-zinc-100 text-zinc-700",
  ongoing: "border-zinc-900 bg-zinc-900 text-white",
  completed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  delayed: "border-red-200 bg-red-50 text-red-700",
};

const RISK_LEVEL_STYLES: Record<RiskLevel, string> = {
  low: "border-emerald-200 bg-emerald-50 text-emerald-700",
  medium: "border-amber-200 bg-amber-50 text-amber-800",
  high: "border-red-200 bg-red-50 text-red-700",
};

const REPORT_STATUS_STYLES: Record<ReportStatus, string> = {
  received: "border-zinc-200 bg-zinc-100 text-zinc-700",
  verified: "border-zinc-900 bg-zinc-900 text-white",
  in_progress: "border-amber-200 bg-amber-50 text-amber-800",
  resolved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-red-200 bg-red-50 text-red-700",
};

export function ProjectStatusBadge({
  status,
  className,
}: {
  status: ProjectStatus;
  className?: string;
}) {
  const Icon = {
    planned: CalendarClock,
    ongoing: Activity,
    completed: CheckCircle2,
    delayed: AlertTriangle,
  }[status];

  return (
    <span className={cn(BASE_BADGE_CLASSES, PROJECT_STATUS_STYLES[status], className)}>
      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
      <span>{PROJECT_STATUS_LABELS[status]}</span>
    </span>
  );
}

export function RiskLevelBadge({
  riskLevel,
  className,
}: {
  riskLevel: RiskLevel;
  className?: string;
}) {
  const Icon = {
    low: ShieldCheck,
    medium: AlertCircle,
    high: ShieldAlert,
  }[riskLevel];

  return (
    <span className={cn(BASE_BADGE_CLASSES, RISK_LEVEL_STYLES[riskLevel], className)}>
      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
      <span>{RISK_LEVEL_LABELS[riskLevel]}</span>
    </span>
  );
}

export function ReportStatusBadge({
  status,
  className,
}: {
  status: ReportStatus;
  className?: string;
}) {
  const Icon = {
    received: Inbox,
    verified: BadgeCheck,
    in_progress: Wrench,
    resolved: CheckCircle2,
    rejected: XCircle,
  }[status];

  return (
    <span className={cn(BASE_BADGE_CLASSES, REPORT_STATUS_STYLES[status], className)}>
      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
      <span>{REPORT_STATUS_LABELS[status]}</span>
    </span>
  );
}
