import { MOCK_PROJECTS } from "@/lib/constants/mock-projects";
import { MOCK_PROJECT_BUDGETS } from "@/lib/constants/mock-project-budgets";
import { MOCK_PROJECT_OVERVIEWS } from "@/lib/constants/mock-project-overviews";
import {
  MOCK_PROJECT_FEEDBACKS,
  MOCK_PROJECT_TIMELINES,
} from "@/lib/constants/mock-project-timelines";
import { formatDateId } from "@/lib/helpers/format-date";
import { calculateProjectRisk } from "@/lib/helpers/project-risk";
import type {
  BudgetAllocationCategory,
  BudgetExpenditureRecord,
  ProjectBudgetTransparency,
  ProjectOverviewAccountability,
  ProjectTimelineMilestone,
  PublicProjectDetail,
  PublicProjectSummary,
} from "@/types/project.types";

function buildDerivedTimeline(project: PublicProjectSummary): ProjectTimelineMilestone[] {
  const assessment = calculateProjectRisk({
    startDate: project.startDate,
    endDate: project.endDate,
    actualProgress: project.progress,
    budgetCeiling: project.budgetCeiling,
    realization: project.realization,
  });

  if (project.status === "planned") {
    return [
      {
        id: `${project.id}-m1`,
        title: "Penyusunan Rencana & Persiapan Lelang",
        stageLabel: "Perencanaan",
        dateLabel: `Pembaruan ${formatDateId(project.updatedAt)}`,
        isoDate: project.updatedAt,
        status: "active",
        importance: "major",
        summary: `Proyek ${project.name} sedang berada pada tahap persiapan pengadaan oleh ${project.agency}.`,
        description: project.description,
        actualProgress: 0,
        targetProgress: 0,
        progressDelta: 0,
        scheduleAlignment: "on_track",
        photos: [
          {
            id: `${project.id}-p1`,
            url: project.imageUrl,
            caption: `Dokumentasi lokasi rencana proyek di ${project.region}.`,
            date: formatDateId(project.updatedAt),
            phaseLabel: "Lokasi Rencana",
          },
        ],
      },
      {
        id: `${project.id}-m2`,
        title: "Target Mulai Konstruksi Lapangan",
        stageLabel: "Pelaksanaan",
        dateLabel: `Mulai ${formatDateId(project.startDate)}`,
        isoDate: project.startDate,
        status: "upcoming",
        importance: "major",
        summary: "Penetapan penyedia jasa konstruksi dan mobilisasi pekerjaan fisik tahap awal.",
        description: `Pelaksanaan dijadwalkan berlangsung hingga ${formatDateId(project.endDate)} dengan sumber dana ${project.fundingSource}.`,
        actualProgress: null,
        targetProgress: 10,
        photos: [],
      },
      {
        id: `${project.id}-m3`,
        title: "Target Penyelesaian & Serah Terima",
        stageLabel: "Penyelesaian",
        dateLabel: `Target ${formatDateId(project.endDate)}`,
        isoDate: project.endDate,
        status: "upcoming",
        importance: "major",
        summary: "Pemeriksaan mutu akhir dan serah terima manfaat kepada masyarakat.",
        description: "Seluruh pekerjaan fisik dan uji fungsi ditargetkan rampung 100%.",
        actualProgress: null,
        targetProgress: 100,
        photos: [],
      },
    ];
  }

  const startMs = new Date(project.startDate).getTime();
  const updatedMs = new Date(project.updatedAt).getTime();
  const midIso = new Date(startMs + (updatedMs - startMs) * 0.5).toISOString().slice(0, 10);
  const midActual = Math.max(10, Math.round(project.progress * 0.55));
  const midTarget = Math.max(10, Math.round(assessment.targetProgress * 0.55));

  const alignment =
    assessment.progressGap <= -15
      ? "behind"
      : assessment.progressGap >= 3
        ? "ahead"
        : "on_track";

  const milestones: ProjectTimelineMilestone[] = [
    {
      id: `${project.id}-m1`,
      title: "Persiapan Lapangan & Penetapan Kontrak",
      stageLabel: "Perencanaan",
      dateLabel: formatDateId(project.startDate),
      isoDate: project.startDate,
      status: "completed",
      importance: "major",
      summary: `Penandatanganan kontrak bersama ${project.contractor} dan mobilisasi awal di ${project.region}.`,
      description: project.description,
      actualProgress: 5,
      targetProgress: 5,
      progressDelta: 5,
      scheduleAlignment: "on_track",
      photos: [
        {
          id: `${project.id}-p1`,
          url: project.imageUrl,
          caption: `Dokumentasi kondisi awal lokasi pekerjaan oleh ${project.agency}.`,
          date: formatDateId(project.startDate),
          phaseLabel: "Kondisi Awal",
        },
      ],
    },
    {
      id: `${project.id}-u1`,
      title: "Pembaruan Progres Tahap Menengah",
      stageLabel: "Pelaksanaan",
      dateLabel: formatDateId(midIso),
      isoDate: midIso,
      status: "completed",
      importance: "update",
      summary: `Pekerjaan konstruksi utama mencapai ${midActual}% dengan pengawasan berkala instansi.`,
      description: `Pelaksanaan pekerjaan fisik pada ${project.name} terus berjalan sesuai spesifikasi teknis kontrak.`,
      actualProgress: midActual,
      targetProgress: midTarget,
      progressDelta: Math.max(0, midActual - 5),
      scheduleAlignment: midActual - midTarget <= -15 ? "behind" : "on_track",
      photos: [],
    },
    {
      id: `${project.id}-m2`,
      title:
        project.status === "completed"
          ? "Penyelesaian Pekerjaan & Serah Terima 100%"
          : "Pembaruan Progres Lapangan Terkini",
      stageLabel: project.status === "completed" ? "Penyelesaian" : "Pelaksanaan",
      dateLabel: formatDateId(project.updatedAt),
      isoDate: project.updatedAt,
      status: project.status === "completed" ? "completed" : "active",
      importance: "major",
      summary:
        project.status === "completed"
          ? "Seluruh lingkup pekerjaan fisik selesai 100% dan telah dilakukan pemeriksaan akhir."
          : `Capaian fisik terkini berada pada ${project.progress}% dibandingkan target jadwal ${Math.round(assessment.targetProgress)}%.`,
      description:
        project.status === "delayed"
          ? `Progres fisik saat ini (${project.progress}%) tertinggal dari target jadwal (${Math.round(assessment.targetProgress)}%) dan berada dalam pemantauan khusus.`
          : `Pelaksanaan di lapangan oleh ${project.contractor} dipantau secara berkala bersama ${project.agency}.`,
      actualProgress: project.progress,
      targetProgress: Math.round(assessment.targetProgress),
      progressDelta: Math.max(0, project.progress - midActual),
      scheduleAlignment: alignment,
      photos: [
        {
          id: `${project.id}-p2`,
          url: project.imageUrl,
          caption: `Dokumentasi progres ${project.progress}% pada ${formatDateId(project.updatedAt)}.`,
          date: formatDateId(project.updatedAt),
          phaseLabel: project.status === "completed" ? "Selesai 100%" : "Kondisi Terbaru",
        },
      ],
    },
  ];

  if (project.status !== "completed") {
    milestones.push({
      id: `${project.id}-m3`,
      title: "Target Penyelesaian & Serah Terima Akhir",
      stageLabel: "Penyelesaian",
      dateLabel: `Target ${formatDateId(project.endDate)}`,
      isoDate: project.endDate,
      status: "upcoming",
      importance: "major",
      summary: "Pengujian akhir mutu pekerjaan dan serah terima hasil pembangunan.",
      description: `Proyek ditargetkan selesai 100% pada ${formatDateId(project.endDate)}.`,
      actualProgress: null,
      targetProgress: 100,
      photos: [],
    });
  }

  return milestones;
}

function buildDerivedBudgetTransparency(
  project: PublicProjectSummary
): ProjectBudgetTransparency {
  const weights = [
    { id: "cat-main", name: "Pekerjaan Konstruksi & Material Utama", share: 0.48 },
    { id: "cat-labor", name: "Tenaga Kerja & Pelaksanaan Lapangan", share: 0.22 },
    { id: "cat-equip", name: "Peralatan & Operasional", share: 0.16 },
    { id: "cat-support", name: "Infrastruktur Pendukung & Utilitas", share: 0.09 },
    { id: "cat-admin", name: "Pengawasan Teknis & Administrasi", share: 0.05 },
  ];

  let allocatedAcc = 0;
  let realizedAcc = 0;

  const categories: BudgetAllocationCategory[] = weights.map((item, index) => {
    const isLast = index === weights.length - 1;
    const allocated = isLast
      ? project.budgetCeiling - allocatedAcc
      : Math.round(project.budgetCeiling * item.share);
    const realized = isLast
      ? project.realization - realizedAcc
      : Math.round(project.realization * item.share);

    allocatedAcc += allocated;
    realizedAcc += realized;

    return {
      id: item.id,
      name: item.name,
      allocated,
      realized,
    };
  });

  const expenditures: BudgetExpenditureRecord[] =
    project.realization > 0
      ? [
          {
            id: `${project.id}-exp-1`,
            title: "Pencairan Tahap Awal & Mobilisasi Pekerjaan",
            date: project.startDate,
            amount: Math.round(project.realization * 0.4),
            categoryId: "cat-main",
            categoryName: "Pekerjaan Konstruksi & Material Utama",
            description: `Pembayaran uang muka dan pengadaan material awal untuk ${project.name}.`,
            vendor: project.contractor,
            documentTitle: "Ringkasan Pencairan Tahap Awal",
            documentType: "Laporan Realisasi",
          },
          {
            id: `${project.id}-exp-2`,
            title: "Realisasi Pekerjaan Lapangan Terkini",
            date: project.updatedAt,
            amount: project.realization - Math.round(project.realization * 0.4),
            categoryId: "cat-labor",
            categoryName: "Tenaga Kerja & Pelaksanaan Lapangan",
            description: `Pencairan termin pelaksanaan sesuai laporan progres ${project.progress}% dari ${project.agency}.`,
            vendor: project.contractor,
            documentTitle: "Berita Acara Kemajuan Pembayaran",
            documentType: "Bukti Pengeluaran",
          },
        ]
      : [];

  return {
    isMockData: true,
    categories,
    expenditures,
    documents: [
      {
        id: `${project.id}-doc-rab`,
        title: `Rencana Anggaran Biaya (RAB) — ${project.code}`,
        docType: "RAB",
        format: "PDF",
        sizeLabel: "2,1 MB",
        publishedAt: project.startDate,
        summary: `Rincian alokasi pagu anggaran ${project.fundingSource} untuk ${project.name}.`,
      },
      {
        id: `${project.id}-doc-real`,
        title: `Laporan Realisasi Anggaran — ${formatDateId(project.updatedAt)}`,
        docType: "Laporan Realisasi",
        format: "PDF",
        sizeLabel: "1,3 MB",
        publishedAt: project.updatedAt,
        summary: `Catatan realisasi dana proyek oleh ${project.agency} hingga pembaruan terakhir.`,
      },
    ],
    revisions:
      project.realization > project.budgetCeiling
        ? [
            {
              id: `${project.id}-rev-1`,
              revisionDate: project.updatedAt,
              previousCeiling: project.budgetCeiling,
              revisedCeiling: project.realization,
              reason:
                "Penyesuaian realisasi melebihi pagu awal — memerlukan verifikasi addendum anggaran instansi.",
              documentTitle: "Catatan Evaluasi Pagu & Realisasi",
            },
          ]
        : [],
  };
}

function buildDerivedOverview(project: PublicProjectSummary): ProjectOverviewAccountability {
  const stakeholders = [
    {
      role: "Instansi Penanggung Jawab",
      name: project.agency,
    },
  ];

  if (project.contractor && project.contractor !== "Dalam Proses Tender") {
    stakeholders.push({
      role: "Pelaksana Kontrak",
      name: project.contractor,
    });
  }

  return {
    scopeOfWork: [],
    stakeholders,
    contract:
      project.status === "planned"
        ? {
            procurementMethod: "Dalam Proses Pengadaan",
            contractValue: project.budgetCeiling,
            startDate: project.startDate,
            endDate: project.endDate,
          }
        : {
            contractValue: project.budgetCeiling,
            startDate: project.startDate,
            endDate: project.endDate,
          },
    location: {
      administrativeArea: project.region,
    },
  };
}

/**
 * Retrieves public project detail along with chronological timeline milestones,
 * budget transparency records, overview accountability, and citizen feedback.
 */
export function getPublicProjectDetail(projectId: string): PublicProjectDetail | null {
  const project = MOCK_PROJECTS.find((item) => item.id === projectId);
  if (!project) return null;

  const curatedMilestones = MOCK_PROJECT_TIMELINES[project.id];
  const milestones = curatedMilestones ?? buildDerivedTimeline(project);
  const feedbacks = MOCK_PROJECT_FEEDBACKS[project.id] ?? [];
  const budget = MOCK_PROJECT_BUDGETS[project.id] ?? buildDerivedBudgetTransparency(project);
  const overview = MOCK_PROJECT_OVERVIEWS[project.id] ?? buildDerivedOverview(project);

  return {
    project,
    milestones,
    feedbacks,
    budget,
    overview,
    isMockTimeline: true,
  };
}

export function getRelatedPublicProjects(
  currentProject: PublicProjectSummary,
  limit = 3
): PublicProjectSummary[] {
  return MOCK_PROJECTS.filter(
    (item) =>
      item.id !== currentProject.id &&
      (item.category === currentProject.category || item.region === currentProject.region)
  ).slice(0, limit);
}
