import Link from "next/link";
import { Activity, AlertTriangle, ArrowUpRight, CheckCircle2, Layers } from "lucide-react";
import { CountUpNumber, Reveal, ScaleXBar } from "@/components/public/motion-primitives";

interface ProjectStatisticsProps {
  totalProjects: number;
  ongoingProjects: number;
  completedProjects: number;
  riskProjects: number;
  reportingYear: number;
}

export function ProjectStatistics({
  totalProjects,
  ongoingProjects,
  completedProjects,
  riskProjects,
  reportingYear,
}: ProjectStatisticsProps) {
  const safeTotal = totalProjects > 0 ? totalProjects : 1;
  const ongoingPercent = Math.round((ongoingProjects / safeTotal) * 1000) / 10;
  const completedPercent = Math.round((completedProjects / safeTotal) * 1000) / 10;
  const riskPercent = Math.round((riskProjects / safeTotal) * 1000) / 10;

  return (
    <section aria-label="Statistik pembangunan Provinsi Bali" className="space-y-6 py-12 md:py-16">
      {/* Clean Header */}
      <Reveal className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Statistik Pembangunan Bali
        </h2>
        <p className="text-xs text-muted-foreground tabular-nums">
          Tahun Anggaran {reportingYear} · 8 Kabupaten &amp; 1 Kota
        </p>
      </Reveal>

      {/* 4 High-Contrast Editorial Bento Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total Projects (Jet Charcoal Contrast Anchor, Clickable) */}
        <Reveal delay={0} className="h-full">
          <Link
            href="/projects"
            className="group flex h-full flex-col justify-between gap-6 rounded-3xl bg-surface-dark p-6 text-white transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white">
                <Layers className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] text-zinc-200 tabular-nums">
                <span>9 Kab/Kota</span>
                <ArrowUpRight
                  className="h-3 w-3 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
            </div>

            <div className="space-y-3">
              <p className="text-4xl font-bold tracking-tight text-white tabular-nums md:text-5xl">
                <CountUpNumber value={totalProjects} />
              </p>
              <div className="space-y-1 border-t border-dashed border-white/15 pt-3">
                <p className="text-sm font-semibold text-white">Proyek Publik Terdata</p>
                <p className="text-xs text-zinc-200">Seluruh proyek infrastruktur &amp; fasilitas</p>
              </div>
            </div>
          </Link>
        </Reveal>

        {/* Card 2: Ongoing Projects (Clickable) */}
        <Reveal delay={0.06} className="h-full">
          <Link
            href="/projects?status=ongoing"
            className="group flex h-full flex-col justify-between gap-6 rounded-3xl border border-transparent bg-muted p-6 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-border hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-card text-foreground shadow-xs">
                <Activity className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-0.5 text-[11px] font-medium text-foreground tabular-nums">
                <span>{ongoingPercent.toLocaleString("id-ID")}%</span>
                <ArrowUpRight
                  className="h-3 w-3 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
            </div>

            <div className="space-y-3">
              <p className="text-4xl font-bold tracking-tight text-foreground tabular-nums md:text-5xl">
                <CountUpNumber value={ongoingProjects} />
              </p>
              <div className="space-y-2 border-t border-dashed border-border pt-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">Sedang Dikerjakan</p>
                  <p className="text-xs text-muted-foreground">Dalam tahap konstruksi aktif</p>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-card">
                  <ScaleXBar percentage={ongoingPercent} className="bg-foreground" delay={0.1} />
                </div>
              </div>
            </div>
          </Link>
        </Reveal>

        {/* Card 3: Completed Projects (Clickable) */}
        <Reveal delay={0.12} className="h-full">
          <Link
            href="/projects?status=completed"
            className="group flex h-full flex-col justify-between gap-6 rounded-3xl border border-transparent bg-muted p-6 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-border hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 tabular-nums">
                <span>{completedPercent.toLocaleString("id-ID")}%</span>
                <ArrowUpRight
                  className="h-3 w-3 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
            </div>

            <div className="space-y-3">
              <p className="text-4xl font-bold tracking-tight text-foreground tabular-nums md:text-5xl">
                <CountUpNumber value={completedProjects} />
              </p>
              <div className="space-y-2 border-t border-dashed border-border pt-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">Telah Rampung 100%</p>
                  <p className="text-xs text-muted-foreground">Siap dimanfaatkan masyarakat</p>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-card">
                  <ScaleXBar percentage={completedPercent} className="bg-emerald-600" delay={0.16} />
                </div>
              </div>
            </div>
          </Link>
        </Reveal>

        {/* Card 4: Special Oversight / Risk Projects (Clickable Signal Red Accent) */}
        <Reveal delay={0.18} className="h-full">
          <Link
            href="/projects?status=delayed"
            className="group flex h-full flex-col justify-between gap-6 rounded-3xl border border-primary/25 bg-card p-6 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-primary/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-50 text-primary">
                <AlertTriangle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-medium text-primary tabular-nums">
                <span>{riskPercent.toLocaleString("id-ID")}%</span>
                <ArrowUpRight
                  className="h-3 w-3 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
            </div>

            <div className="space-y-3">
              <p className="text-4xl font-bold tracking-tight text-primary tabular-nums md:text-5xl">
                <CountUpNumber value={riskProjects} />
              </p>
              <div className="space-y-2 border-t border-dashed border-border pt-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">Dalam Pemantauan Khusus</p>
                  <p className="text-xs text-muted-foreground">Terlambat atau deviasi serapan</p>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <ScaleXBar percentage={riskPercent} className="bg-primary" delay={0.22} />
                </div>
              </div>
            </div>
          </Link>
        </Reveal>
      </div>

      {/* Unified Segmented Ratio Bar */}
      <Reveal
        delay={0.12}
        className="flex flex-col gap-3 rounded-2xl bg-muted/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">Proporsi Status:</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-foreground" aria-hidden="true" />
            <span>Berjalan ({ongoingPercent}%)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
            <span>Rampung ({completedPercent}%)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
            <span>Pemantauan Khusus ({riskPercent}%)</span>
          </span>
        </div>

        <div className="flex h-2 w-full overflow-hidden rounded-full bg-card sm:w-56">
          <ScaleXBar
            percentage={ongoingPercent}
            className="rounded-none bg-foreground"
            title={`Berjalan: ${ongoingPercent}%`}
          />
          <ScaleXBar
            percentage={completedPercent}
            className="rounded-none bg-emerald-600"
            delay={0.1}
            title={`Rampung: ${completedPercent}%`}
          />
          <ScaleXBar
            percentage={riskPercent}
            className="rounded-none bg-primary"
            delay={0.2}
            title={`Pemantauan Khusus: ${riskPercent}%`}
          />
        </div>
      </Reveal>
    </section>
  );
}
