import { BaliMapPreview } from "@/components/public/bali-map-preview";
import { HeroSection } from "@/components/public/hero-section";
import { LatestProjectsSection } from "@/components/public/latest-projects-section";
import { MonthlyBudgetReport } from "@/components/public/monthly-budget-report";
import { ProjectStatistics } from "@/components/public/project-statistics";
import { PublicNewsSection } from "@/components/public/public-news-section";
import { TransparencyEffortsSection } from "@/components/public/transparency-efforts-section";
import {
  BALI_OVERVIEW_METRICS,
  MOCK_PROJECTS,
  MONTHLY_BUDGET_REPORT,
  PUBLIC_NEWS_ITEMS,
} from "@/lib/constants/mock-projects";

export default function LandingPage() {
  const latestProjects = [...MOCK_PROJECTS]
    .filter((project) => !project.isPlanned)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return (
    <>
      {/* 1, 2, 3. Hero Editorial + 2-Image Showcase, Statistik, & Pembangunan Terbaru */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <HeroSection />

        <ProjectStatistics
          totalProjects={BALI_OVERVIEW_METRICS.totalProjects}
          ongoingProjects={BALI_OVERVIEW_METRICS.ongoingProjects}
          completedProjects={BALI_OVERVIEW_METRICS.completedProjects}
          riskProjects={BALI_OVERVIEW_METRICS.riskProjects}
          reportingYear={BALI_OVERVIEW_METRICS.reportingYear}
        />

        <LatestProjectsSection projects={latestProjects} />
      </div>

      {/* 4. Full Dark Contrast Section — Upaya Transparansi Anggaran */}
      <TransparencyEffortsSection />

      {/* 5, 6, 7. Alokasi Dana Bulanan, Peta Bali, & Berita */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <MonthlyBudgetReport
          monthLabel={MONTHLY_BUDGET_REPORT.monthLabel}
          periodRange={MONTHLY_BUDGET_REPORT.periodRange}
          totalBudgetCeiling={MONTHLY_BUDGET_REPORT.totalBudgetCeiling}
          monthlyRealization={MONTHLY_BUDGET_REPORT.monthlyRealization}
          cumulativeAbsorptionRate={MONTHLY_BUDGET_REPORT.cumulativeAbsorptionRate}
          averagePhysicalProgress={MONTHLY_BUDGET_REPORT.averagePhysicalProgress}
          oversightNote={MONTHLY_BUDGET_REPORT.oversightNote}
          sectors={MONTHLY_BUDGET_REPORT.sectors}
        />

        <BaliMapPreview projects={MOCK_PROJECTS} />

        <PublicNewsSection newsItems={PUBLIC_NEWS_ITEMS} />
      </div>
    </>
  );
}
