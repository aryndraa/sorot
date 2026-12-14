import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ANOMALY_LABELS } from "@/lib/constants/project-status";
import { formatCurrencyCompact, formatPercentage } from "@/lib/helpers/format-currency";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import { ProgressComparison } from "@/components/shared/progress-comparison";
import { ProjectStatusBadge, RiskLevelBadge } from "@/components/shared/status-badge";
import type { PublicProjectSummary } from "@/types/project.types";

interface ProjectCardProps {
  project: PublicProjectSummary;
  showRiskFocus?: boolean;
  showCategory?: boolean;
  showDescription?: boolean;
}

export function ProjectCard({
  project,
  showRiskFocus = false,
  showCategory = false,
  showDescription = false,
}: ProjectCardProps) {
  const assessment = calculateProjectRisk({
    startDate: project.startDate,
    endDate: project.endDate,
    actualProgress: project.progress,
    budgetCeiling: project.budgetCeiling,
    realization: project.realization,
  });

  const primaryAnomaly = assessment.anomalies[0];

  return (
    <Link
      href={`/projects/${project.code}`}
      className="group flex h-full flex-col rounded-3xl bg-muted p-2.5 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Top 16:10 photo with floating pill badge */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-card">
        <Image
          src={project.imageUrl}
          alt={project.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
        <div className="absolute top-3 left-3">
          {showRiskFocus ? (
            <RiskLevelBadge
              riskLevel={assessment.riskLevel}
              className="shadow-sm backdrop-blur-sm"
            />
          ) : (
            <ProjectStatusBadge status={project.status} className="shadow-sm backdrop-blur-sm" />
          )}
        </div>
      </div>

      {/* Bottom white floating sub-container */}
      <div className="mt-2.5 flex flex-1 flex-col justify-between space-y-3 rounded-2xl bg-card p-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span className="truncate">
              {project.region.replace("Kabupaten ", "")} · {project.agency}
            </span>
            <span className="shrink-0 font-mono tabular-nums">{project.code}</span>
          </div>

          <h3 className="line-clamp-2 font-heading text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
            {project.name}
          </h3>

          {showCategory && (
            <p className="text-xs font-medium text-muted-foreground">{project.category}</p>
          )}

          {showDescription && (
            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {project.description}
            </p>
          )}

          <ProgressComparison
            actualProgress={project.progress}
            targetProgress={assessment.targetProgress}
          />
        </div>

        {/* Footer: Budget/Absorption + Round ArrowUpRight Icon turning Signal Red on hover */}
        <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground tabular-nums">
              {formatCurrencyCompact(project.budgetCeiling)}
            </p>
            {showRiskFocus && primaryAnomaly ? (
              <p className="truncate text-[11px] font-medium text-primary">
                {ANOMALY_LABELS[primaryAnomaly]}
              </p>
            ) : (
              <p className="text-[11px] text-muted-foreground tabular-nums">
                Serapan {formatPercentage(assessment.budgetAbsorptionRate, 0)}
              </p>
            )}
          </div>

          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-foreground transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:bg-primary group-hover:text-white"
            aria-hidden="true"
          >
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.75}
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
