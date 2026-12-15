export type AiRiskLevel = "low" | "medium" | "high" | "critical";
export type AiConfidenceLevel = "low" | "medium" | "high";
export type AiRiskJobStatus = "pending" | "processing" | "completed" | "failed";

export interface ProjectRiskAnalysisItem {
  id: string;
  projectId: string;
  projectCode: string;
  projectName: string;
  agencyName: string;
  regionName: string;
  projectStatus: string;
  progress: number;
  budgetCeiling: number;
  realization: number;
  riskLevel: AiRiskLevel;
  summary: string;
  riskReason: string;
  riskIndicators: string[];
  recommendations: string[];
  dataLimitations: string;
  confidenceLevel: AiConfidenceLevel;
  modelUsed: string;
  promptVersion: string;
  sourceDataVersion: string;
  currentSnapshotVersion: string;
  isStale: boolean;
  analyzedAt: string;
  jobStatus: AiRiskJobStatus | null;
  jobScheduledFor: string | null;
  jobLastError: string | null;
}

export interface AdminAiRiskSummary {
  totalProjects: number;
  totalAnalyzed: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  lastAnalyzedAt: string | null;
  pendingJobsCount: number;
  dueJobsCount: number;
  failedJobsCount: number;
  staleCount: number;
  unanalyzedCount: number;
  isGeminiConfigured: boolean;
  activeModel: string;
}

export interface AdminAiRiskOverviewData {
  summary: AdminAiRiskSummary;
  analyses: ProjectRiskAnalysisItem[];
  unanalyzedProjects: Array<{
    id: string;
    code: string;
    name: string;
    agencyName: string;
    status: string;
    progress: number;
    jobStatus: AiRiskJobStatus | null;
    jobScheduledFor: string | null;
  }>;
}

export interface ProjectChatTurn {
  role: "user" | "model";
  text: string;
}
