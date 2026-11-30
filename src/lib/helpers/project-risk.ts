import type { AnomalyIndicator, ProjectRiskAssessment, RiskLevel } from "@/types/project.types";

interface ProjectRiskInput {
  startDate: string | Date;
  endDate: string | Date;
  actualProgress: number;
  budgetCeiling: number;
  realization: number;
  referenceDate?: Date;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Calculates target schedule progress, progress gap, anomaly indicators,
 * and overall risk level according to the Single Source of Truth in docs/architecture.md.
 */
export function calculateProjectRisk({
  startDate,
  endDate,
  actualProgress,
  budgetCeiling,
  realization,
  referenceDate = new Date(),
}: ProjectRiskInput): ProjectRiskAssessment {
  const startMs = new Date(startDate).getTime();
  const endMs = new Date(endDate).getTime();
  const todayMs = referenceDate.getTime();

  const durationMs = endMs - startMs;
  const rawTarget = durationMs > 0 ? ((todayMs - startMs) / durationMs) * 100 : 0;
  const targetProgress = Math.round(clamp(rawTarget, 0, 100) * 10) / 10;
  const progressGap = Math.round((actualProgress - targetProgress) * 10) / 10;
  const budgetAbsorptionRate =
    budgetCeiling > 0 ? Math.round((realization / budgetCeiling) * 1000) / 10 : 0;

  const anomalies: AnomalyIndicator[] = [];

  if (realization > budgetCeiling) {
    anomalies.push("budget_overrun");
  }

  if (targetProgress - actualProgress >= 15) {
    anomalies.push("behind_schedule");
  }

  if (budgetCeiling > 0 && budgetAbsorptionRate - actualProgress >= 25) {
    anomalies.push("budget_progress_mismatch");
  }

  if (todayMs > endMs && actualProgress < 100) {
    anomalies.push("past_deadline");
  }

  let riskLevel: RiskLevel = "low";
  const hasCriticalAnomaly =
    anomalies.includes("budget_overrun") || anomalies.includes("past_deadline");

  if (anomalies.length >= 2 || hasCriticalAnomaly) {
    riskLevel = "high";
  } else if (anomalies.length === 1) {
    riskLevel = "medium";
  }

  return {
    targetProgress,
    progressGap,
    budgetAbsorptionRate,
    anomalies,
    riskLevel,
  };
}
