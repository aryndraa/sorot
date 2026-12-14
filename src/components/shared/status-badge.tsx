import {
  Activity,
  AlertCircle,
  AlertTriangle,
  BadgeCheck,
  Ban,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  EyeOff,
  Flag,
  Inbox,
  Shield,
  ShieldAlert,
  ShieldCheck,
  User,
  Wrench,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AGENCY_STATUS_LABELS, type AgencyStatus } from "@/lib/constants/agency-status";
import { PROJECT_STATUS_LABELS, RISK_LEVEL_LABELS } from "@/lib/constants/project-status";
import {
  REPORT_MODERATION_LABELS,
  REPORT_PRIORITY_LABELS,
  REPORT_STATUS_LABELS,
  type ReportModerationStatus,
  type ReportPriority,
  type ReportStatus,
} from "@/lib/constants/report-status";
import { USER_ROLE_LABELS, type UserRole } from "@/lib/constants/roles";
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

const AGENCY_STATUS_STYLES: Record<AgencyStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  verified: "border-emerald-200 bg-emerald-50 text-emerald-700",
  rejected: "border-red-200 bg-red-50 text-red-700",
  suspended: "border-zinc-300 bg-zinc-200 text-zinc-800",
};

const REPORT_MODERATION_STYLES: Record<ReportModerationStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  flagged: "border-red-200 bg-red-50 text-red-700",
  hidden: "border-zinc-300 bg-zinc-200 text-zinc-800",
};

const REPORT_PRIORITY_STYLES: Record<ReportPriority, string> = {
  low: "border-zinc-200 bg-zinc-100 text-zinc-700",
  medium: "border-amber-200 bg-amber-50 text-amber-800",
  high: "border-red-200 bg-red-50 text-red-700",
  critical: "border-red-600 bg-red-600 text-white",
};

const USER_ROLE_STYLES: Record<UserRole, string> = {
  citizen: "border-zinc-200 bg-zinc-100 text-zinc-700",
  government: "border-zinc-900 bg-zinc-900 text-white",
  admin: "border-red-200 bg-red-50 text-red-700",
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

export function AgencyStatusBadge({
  status,
  className,
}: {
  status: AgencyStatus;
  className?: string;
}) {
  const Icon = {
    pending: Clock,
    verified: BadgeCheck,
    rejected: XCircle,
    suspended: Ban,
  }[status];

  return (
    <span className={cn(BASE_BADGE_CLASSES, AGENCY_STATUS_STYLES[status], className)}>
      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
      <span>{AGENCY_STATUS_LABELS[status]}</span>
    </span>
  );
}

export function ReportModerationBadge({
  status,
  className,
}: {
  status: ReportModerationStatus;
  className?: string;
}) {
  const Icon = {
    pending: Clock,
    approved: CheckCircle2,
    flagged: Flag,
    hidden: EyeOff,
  }[status];

  return (
    <span className={cn(BASE_BADGE_CLASSES, REPORT_MODERATION_STYLES[status], className)}>
      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
      <span>{REPORT_MODERATION_LABELS[status]}</span>
    </span>
  );
}

export function ReportPriorityBadge({
  priority,
  className,
}: {
  priority: ReportPriority;
  className?: string;
}) {
  const Icon = {
    low: AlertCircle,
    medium: AlertCircle,
    high: AlertTriangle,
    critical: ShieldAlert,
  }[priority];

  return (
    <span className={cn(BASE_BADGE_CLASSES, REPORT_PRIORITY_STYLES[priority], className)}>
      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
      <span>{REPORT_PRIORITY_LABELS[priority]}</span>
    </span>
  );
}

export function UserRoleBadge({
  role,
  className,
}: {
  role: UserRole;
  className?: string;
}) {
  const Icon = {
    citizen: User,
    government: Building2,
    admin: Shield,
  }[role];

  return (
    <span className={cn(BASE_BADGE_CLASSES, USER_ROLE_STYLES[role], className)}>
      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
      <span>{USER_ROLE_LABELS[role]}</span>
    </span>
  );
}
