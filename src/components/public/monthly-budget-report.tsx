import Image from "next/image";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, FolderOpen } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CountUpNumber, Reveal, ScaleXBar } from "@/components/public/motion-primitives";
import { formatCurrencyCompact, formatPercentage } from "@/lib/helpers/format-currency";
import type { HomepageSectorAllocation } from "@/services/public/homepage-supabase.service";

interface MonthlyBudgetReportProps {
  reportingYear: number;
  monthLabel: string;
  periodRange: string;
  totalBudgetCeiling: number | null;
  monthlyRealization: number | null;
  cumulativeAbsorptionRate: number | null;
  averagePhysicalProgress: number | null;
  sectors: readonly HomepageSectorAllocation[];
  hasProjects: boolean;
  errorMessage?: string | null;
}

export function MonthlyBudgetReport({
  reportingYear,
  monthLabel,
  periodRange,
  totalBudgetCeiling,
  monthlyRealization,
  cumulativeAbsorptionRate,
  averagePhysicalProgress,
  sectors,
  hasProjects,
  errorMessage = null,
}: MonthlyBudgetReportProps) {
  const absorptionDelta =
    cumulativeAbsorptionRate !== null && averagePhysicalProgress !== null
      ? Math.round((cumulativeAbsorptionRate - averagePhysicalProgress) * 10) / 10
      : null;
  const totalBudgetBillions =
    totalBudgetCeiling !== null ? totalBudgetCeiling / 1_000_000_000 : null;
  const monthlyRealizationBillions =
    monthlyRealization !== null ? monthlyRealization / 1_000_000_000 : null;

  return (
    <section id="alokasi-dana" className="scroll-mt-20 space-y-8 py-14 md:py-20">
      {/* Direct Section Header */}
      <Reveal className="space-y-1.5">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Laporan Alokasi &amp; Penyerapan Dana — {monthLabel}
        </h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Rekapitulasi penggunaan anggaran pembangunan publik di Provinsi Bali pada bulan berjalan.
        </p>
      </Reveal>

      {/* 2-Column Bento Layout or Error State */}
      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-3xl border border-red-200 bg-red-50/70 p-6 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-sm font-bold">Gagal memuat laporan alokasi anggaran</p>
            <p className="text-red-800">{errorMessage}</p>
          </div>
        </div>
      ) : (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Panel (5 cols): Image-backed Outer Container with Padded Summary Card */}
        <Reveal className="relative flex items-center overflow-hidden rounded-3xl bg-surface-dark p-5 md:p-6 lg:col-span-5">
          <Image
            src="/assets/images/project-road-bali.jpg"
            alt="Dokumentasi pembangunan infrastruktur Provinsi Bali"
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-0 bg-black/35" aria-hidden="true" />

          <div className="relative z-10 flex w-full flex-col justify-between space-y-6 rounded-2xl border border-white/15 bg-surface-dark/92 p-5 text-white shadow-lg backdrop-blur-md md:p-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-zinc-200">{periodRange}</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-zinc-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                  Bulan Berjalan
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-zinc-200">Total Pagu ({reportingYear})</p>
                  <p className="mt-1 text-xl font-bold tracking-tight text-white tabular-nums sm:text-2xl">
                    {totalBudgetBillions !== null ? (
                      <CountUpNumber
                        value={totalBudgetBillions}
                        decimals={1}
                        prefix="Rp "
                        suffix=" M"
                      />
                    ) : (
                      <span className="text-base font-semibold text-zinc-300">Belum tersedia</span>
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-200">Realisasi Bulan Ini</p>
                  <p className="mt-1 text-xl font-bold tracking-tight text-white tabular-nums sm:text-2xl">
                    {monthlyRealizationBillions !== null ? (
                      <CountUpNumber
                        value={monthlyRealizationBillions}
                        decimals={1}
                        prefix="Rp "
                        suffix=" M"
                      />
                    ) : (
                      <span className="text-base font-semibold text-zinc-300">Belum tersedia</span>
                    )}
                  </p>
                </div>
              </div>

              {/* Cumulative Absorption vs Physical Progress (GPU scaleX) */}
              <div className="space-y-3 border-t border-white/10 pt-5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-200">Serapan Dana Kumulatif</span>
                    <span className="font-semibold text-white tabular-nums">
                      {cumulativeAbsorptionRate !== null
                        ? formatPercentage(cumulativeAbsorptionRate, 1)
                        : "Belum tersedia"}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                    <ScaleXBar
                      percentage={cumulativeAbsorptionRate ?? 0}
                      className="bg-white"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-200">Rata-rata Progres Fisik</span>
                    <span className="font-semibold text-white tabular-nums">
                      {averagePhysicalProgress !== null
                        ? formatPercentage(averagePhysicalProgress, 1)
                        : "Belum tersedia"}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                    <ScaleXBar
                      percentage={averagePhysicalProgress ?? 0}
                      className="bg-zinc-300"
                      delay={0.1}
                    />
                  </div>
                </div>

                {absorptionDelta !== null && (
                  <p className="text-[11px] text-zinc-200">
                    Selisih serapan kumulatif terhadap progres fisik{" "}
                    <span className="font-semibold text-white tabular-nums">
                      {absorptionDelta >= 0 ? `+${absorptionDelta.toLocaleString("id-ID", { minimumFractionDigits: 1 })}` : absorptionDelta.toLocaleString("id-ID", { minimumFractionDigits: 1 })}%
                    </span>
                    .
                  </p>
                )}
              </div>
            </div>

            {/* Oversight Note with Signal Red Dot */}
            <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs text-zinc-200">
              <span
                className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary"
                aria-hidden="true"
              />
              <p className="leading-relaxed">
                {hasProjects
                  ? "Data realisasi pengeluaran khusus bulan berjalan belum tersedia karena tabel transaksi bertanggal belum tersedia di database. Persentase serapan kumulatif dihitung dari total realisasi terhadap total pagu proyek."
                  : "Belum ada data proyek di database untuk menghitung rekapitulasi anggaran."}
              </p>
            </div>
          </div>
        </Reveal>

        {/* Right Panel (7 cols): Neutral Gray Bento — Sector Distribution */}
        <Reveal
          delay={0.08}
          className="flex flex-col justify-between space-y-6 rounded-3xl bg-muted p-6 md:p-7 lg:col-span-7"
        >
          <div className="space-y-5">
            <h3 className="text-sm font-bold text-foreground">
              Distribusi Pagu Anggaran per Sektor Publik
            </h3>

            {sectors.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center">
                <FolderOpen className="h-6 w-6 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
                <p className="text-xs font-semibold text-foreground">
                  Data distribusi sektor belum tersedia
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Belum ada proyek aktif di database untuk dikelompokkan per sektor.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {sectors.map((item, index) => (
                <div key={item.sector} className="space-y-2 rounded-2xl bg-card p-4 shadow-xs">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{item.sector}</p>
                      <p className="text-[11px] text-muted-foreground tabular-nums">
                        {item.projectCount} proyek publik
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-foreground tabular-nums">
                        {formatCurrencyCompact(item.amount)}
                      </p>
                      <p
                        className={`text-[11px] font-semibold tabular-nums ${
                          index === 0 ? "text-primary" : "text-muted-foreground"
                        }`}
                      >
                        {formatPercentage(item.percentage, 1)}
                      </p>
                    </div>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <ScaleXBar
                      percentage={item.percentage}
                      delay={index * 0.08}
                      className={index === 0 ? "bg-primary" : "bg-foreground"}
                    />
                  </div>
                </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col items-start justify-between gap-3 border-t border-border pt-4 sm:flex-row sm:items-center">
            <p className="text-xs text-muted-foreground">
              Data diperbarui berkala oleh instansi pemerintah terverifikasi.
            </p>
            <Link
              href="/projects"
              className={buttonVariants({
                variant: "dark",
                size: "sm",
                className: "group shrink-0",
              })}
            >
              <span>Lihat Daftar Proyek per Sektor</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Link>
          </div>
        </Reveal>
      </div>
      )}
    </section>
  );
}
