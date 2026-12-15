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
  fileUrl?: string;
  storagePath?: string;
  url?: string;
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

export interface BudgetAllocationCategory {
  id: string;
  name: string;
  allocated: number;
  realized: number;
  notes?: string;
}

export interface BudgetExpenditureRecord {
  id: string;
  title: string;
  date: string;
  amount: number;
  categoryId: string;
  categoryName: string;
  description: string;
  vendor?: string;
  documentTitle?: string;
  documentType?: string;
}

export interface BudgetDocumentItem {
  id: string;
  title: string;
  docType: string;
  format: string;
  sizeLabel: string;
  publishedAt: string;
  summary: string;
  fileUrl?: string;
  storagePath?: string;
}

export interface BudgetRevisionRecord {
  id: string;
  revisionDate: string;
  previousCeiling: number;
  revisedCeiling: number;
  reason: string;
  documentTitle?: string;
}

export interface ProjectBudgetTransparency {
  categories: BudgetAllocationCategory[];
  expenditures: BudgetExpenditureRecord[];
  documents: BudgetDocumentItem[];
  revisions: BudgetRevisionRecord[];
  isMockData: boolean;
}

export interface ProjectStakeholder {
  role: string;
  name: string;
}

export interface ProjectContractInfo {
  contractNumber?: string;
  procurementMethod?: string;
  contractValue?: number;
  startDate?: string;
  endDate?: string;
}

export interface ProjectLocationDetail {
  addressOrArea?: string;
  administrativeArea: string;
  corridorOrSegment?: string;
}

export interface ProjectOverviewAccountability {
  scopeOfWork: string[];
  stakeholders: ProjectStakeholder[];
  contract?: ProjectContractInfo;
  location?: ProjectLocationDetail;
}

export interface PublicProjectDetail {
  project: PublicProjectSummary;
  milestones: ProjectTimelineMilestone[];
  feedbacks: ProjectFeedbackItem[];
  budget: ProjectBudgetTransparency;
  overview: ProjectOverviewAccountability;
  isMockTimeline: boolean;
}
