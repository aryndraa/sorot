export type ProjectStatus = "planned" | "ongoing" | "completed" | "delayed";

export type RiskLevel = "low" | "medium" | "high";

export type AnomalyIndicator =
  | "budget_overrun"
  | "behind_schedule"
  | "budget_progress_mismatch"
  | "past_deadline";

export interface ProjectRiskAssessment {
  targetProgress: number;
  progressGap: number;
  budgetAbsorptionRate: number;
  anomalies: AnomalyIndicator[];
  riskLevel: RiskLevel;
}

export interface PublicProjectSummary {
  id: string;
  code: string;
  name: string;
  category: string;
  region: string;
  agency: string;
  budgetCeiling: number;
  realization: number;
  progress: number;
  status: ProjectStatus;
  contractor: string;
  startDate: string;
  endDate: string;
  latitude: number;
  longitude: number;
  fundingSource: string;
  description: string;
  imageUrl: string;
  isPlanned: boolean;
  updatedAt: string;
}
