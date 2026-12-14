import { BaliMapPreview } from "@/components/public/bali-map-preview";
import { ClosingCtaSection } from "@/components/public/closing-cta-section";
import { HeroSection } from "@/components/public/hero-section";
import { LatestProjectsSection } from "@/components/public/latest-projects-section";
import { MonthlyBudgetReport } from "@/components/public/monthly-budget-report";
import { ProjectStatistics } from "@/components/public/project-statistics";
import { PublicNewsSection } from "@/components/public/public-news-section";
import { TransparencyEffortsSection } from "@/components/public/transparency-efforts-section";
import { PUBLIC_NEWS_ITEMS } from "@/lib/constants/mock-projects";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { fetchHomepageDataFromSupabase } from "@/services/public/homepage-supabase.service";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const outcome = await fetchHomepageDataFromSupabase();

  let isAuthenticated = false;
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isAuthenticated = Boolean(user);
  } catch {
    isAuthenticated = false;
  }

  const currentMakassarYear = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Makassar",
      year: "numeric",
    }).format(new Date())
  );

  const currentMakassarMonthLabel = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Makassar",
    month: "long",
    year: "numeric",
  }).format(new Date());

  if (!outcome.ok) {
    return (
      <>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <HeroSection />

          <ProjectStatistics
            totalProjects={0}
            ongoingProjects={0}
            completedProjects={0}
            riskProjects={0}
            reportingYear={currentMakassarYear}
          />

          <LatestProjectsSection projects={[]} errorMessage={outcome.errorMessage} />
        </div>

        <TransparencyEffortsSection />

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <MonthlyBudgetReport
            reportingYear={currentMakassarYear}
            monthLabel={currentMakassarMonthLabel}
            periodRange={`Bulan ${currentMakassarMonthLabel}`}
            totalBudgetCeiling={null}
            monthlyRealization={null}
            cumulativeAbsorptionRate={null}
            averagePhysicalProgress={null}
            sectors={[]}
            hasProjects={false}
            errorMessage={outcome.errorMessage}
          />

          <BaliMapPreview projects={[]} errorMessage={outcome.errorMessage} />

          <PublicNewsSection newsItems={PUBLIC_NEWS_ITEMS} />
        </div>

        <ClosingCtaSection photos={[]} initialAuthenticated={isAuthenticated} />
      </>
    );
  }

  const {
    statistics,
    latestProjects,
    mapProjects,
    completedProjectPhotos,
    budgetReport,
  } = outcome.data;

  return (
    <>
      {/* 1, 2, 3. Hero Editorial + 2-Image Showcase, Statistik, & Pembangunan Terbaru */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <HeroSection />

        <ProjectStatistics
          totalProjects={statistics.totalProjects}
          ongoingProjects={statistics.ongoingProjects}
          completedProjects={statistics.completedProjects}
          riskProjects={statistics.riskProjects}
          reportingYear={statistics.reportingYear}
        />

        <LatestProjectsSection projects={latestProjects} />
      </div>

      {/* 4. Full Dark Contrast Section — Upaya Transparansi Anggaran */}
      <TransparencyEffortsSection />

      {/* 5, 6, 7. Alokasi Dana Bulanan, Peta Bali, & Berita */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <MonthlyBudgetReport
          reportingYear={budgetReport.reportingYear}
          monthLabel={budgetReport.monthLabel}
          periodRange={budgetReport.periodRange}
          totalBudgetCeiling={budgetReport.totalBudgetCeiling}
          monthlyRealization={budgetReport.monthlyRealization}
          cumulativeAbsorptionRate={budgetReport.cumulativeAbsorptionRate}
          averagePhysicalProgress={budgetReport.averagePhysicalProgress}
          sectors={budgetReport.sectors}
          hasProjects={budgetReport.hasProjects}
        />

        <BaliMapPreview projects={mapProjects} />

        <PublicNewsSection newsItems={PUBLIC_NEWS_ITEMS} />
      </div>

      <ClosingCtaSection
        photos={completedProjectPhotos}
        initialAuthenticated={isAuthenticated}
      />
    </>
  );
}
