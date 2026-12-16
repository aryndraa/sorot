import type {
  BudgetAllocationCategory,
  BudgetDocumentItem,
  BudgetExpenditureRecord,
  BudgetRevisionRecord,
  ProjectContractInfo,
  ProjectLocationDetail,
  ProjectStakeholder,
  ProjectStatus,
  TimelineDocument,
  TimelinePhoto,
} from "@/types/project.types";
import type {
  ReportModerationStatus,
  ReportPriority,
  ReportStatus,
} from "@/lib/constants/report-status";

export interface GovernmentProjectDocument {
  id: string;
  title: string;
  docType: "Proposal Proyek" | "Dokumen Kontrak" | "DED / Teknis" | "Adendum" | "Lainnya";
  fileName: string;
  fileSizeLabel: string;
  publishedAt: string;
  summary: string;
  fileUrl?: string;
  storagePath?: string;
  fileDataUrl?: string;
}

export interface GovernmentProjectUpdate {
  id: string;
  projectId: string;
  title: string;
  stageLabel: "Perencanaan" | "Pelaksanaan" | "Penyelesaian";
  progress: number;
  notes: string;
  evidenceCaption?: string;
  photos: TimelinePhoto[];
  documents: TimelineDocument[];
  updatedByName: string;
  createdAt: string;
}

export interface GovernmentProjectBudgetData {
  categories: BudgetAllocationCategory[];
  expenditures: BudgetExpenditureRecord[];
  documents: BudgetDocumentItem[];
  revisions: BudgetRevisionRecord[];
}

export interface GovernmentProject {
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
  scopeOfWork: string[];
  stakeholders: ProjectStakeholder[];
  contract: ProjectContractInfo;
  locationDetail: ProjectLocationDetail;
  supportingDocuments: GovernmentProjectDocument[];
  budgetData: GovernmentProjectBudgetData;
  updates: GovernmentProjectUpdate[];
}

export interface GovernmentReportHistory {
  id: string;
  reportId: string;
  previousStatus: ReportStatus | null;
  newStatus: ReportStatus;
  notes: string;
  updatedByName: string;
  createdAt: string;
}

export interface GovernmentReportFollowUpPhoto {
  id: string;
  url: string;
  caption: string;
  uploadedAt: string;
}

export interface GovernmentReport {
  id: string;
  projectId: string;
  projectCode: string;
  projectName: string;
  reporterName: string;
  reporterEmail: string;
  title: string;
  description: string;
  location: string;
  category: string;
  priority: ReportPriority;
  status: ReportStatus;
  moderationStatus: ReportModerationStatus;
  photoUrl: string;
  followUpPhotos?: GovernmentReportFollowUpPhoto[];
  createdAt: string;
  updatedAt: string;
  histories: GovernmentReportHistory[];
}

export interface GovernmentFeedback {
  id: string;
  projectId: string;
  projectName: string;
  citizenName: string;
  content: string;
  response: string | null;
  respondedByName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GovernmentAgencyProfile {
  name: string;
  shortName: string;
  email: string;
  status: "pending" | "verified" | "rejected" | "suspended";
  agencyLevel?: "provinsi" | "kabupaten" | "kota";
  regionId?: string | null;
  regionName?: string | null;
  officerName: string;
  officerNip?: string;
  officerTitle: string;
  address: string;
  phone: string;
  website?: string;
  serviceHours?: string;
  description?: string;
  verificationDocument?: string | null;
  verifiedAt: string;
}

export interface GovernmentDemoStore {
  agency: GovernmentAgencyProfile;
  projects: GovernmentProject[];
  reports: GovernmentReport[];
  feedbacks: GovernmentFeedback[];
  availableRegions?: string[];
  availableCategories?: string[];
}
