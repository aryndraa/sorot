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

export type MilestoneStatus = "completed" | "active" | "upcoming";

export type MilestoneImportance = "major" | "update";

export type ScheduleAlignment = "ahead" | "on_track" | "behind";

export interface TimelinePhoto {
  id: string;
  url: string;
  caption: string;
  date: string;
  phaseLabel?: string;
}

export interface TimelineDocument {
  id: string;
  title: string;
  fileType: string;
  sizeLabel: string;
}

export interface ProjectTimelineMilestone {
  id: string;
  title: string;
  stageLabel: string;
  dateLabel: string;
  isoDate: string;
  status: MilestoneStatus;
  importance: MilestoneImportance;
  summary: string;
  description: string;
  actualProgress: number | null;
  targetProgress: number | null;
  progressDelta?: number | null;
  scheduleAlignment?: ScheduleAlignment;
  notes?: string;
  photos: TimelinePhoto[];
  documents?: TimelineDocument[];
}

export interface ProjectFeedbackItem {
  id: string;
  authorName: string;
  createdAt: string;
  content: string;
  response?: string;
  respondedBy?: string;
}

export interface PublicProjectDetail {
  project: PublicProjectSummary;
  milestones: ProjectTimelineMilestone[];
  feedbacks: ProjectFeedbackItem[];
  isMockTimeline: boolean;
}
