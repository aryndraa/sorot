import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/public/motion-primitives";
import { formatDateId } from "@/lib/helpers/format-date";
import type { PublicNewsItem } from "@/lib/constants/mock-projects";

interface PublicNewsSectionProps {
  newsItems: PublicNewsItem[];
}

export function PublicNewsSection({ newsItems }: PublicNewsSectionProps) {
  const [featuredNews, ...secondaryNews] = newsItems;

  return (
    <section id="berita" className="scroll-mt-20 space-y-10 py-14 md:py-20">
      {/* Direct Header */}
      <Reveal className="space-y-1.5">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Berita &amp; Kabar Pembangunan
        </h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Informasi terbaru mengenai penyelesaian proyek, respons instansi atas laporan warga, dan
          agenda pembangunan Bali.
        </p>
      </Reveal>

      {/* Editorial News Grid: 1 Featured Photo Card + 3 Secondary Cards */}
      {featuredNews && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Featured News Card */}
          <Reveal className="lg:col-span-6">
            <Link
              href={featuredNews.href}
              className="group flex h-full flex-col rounded-3xl bg-muted p-2.5 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {featuredNews.imageUrl && (
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-card">
                  <Image
                    src={featuredNews.imageUrl}
                    alt={featuredNews.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                </div>
              )}

              <div className="mt-2.5 flex flex-1 flex-col justify-between space-y-4 rounded-2xl bg-card p-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-full border border-border bg-muted px-3 py-0.5 font-medium text-foreground">
                      {featuredNews.category}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {formatDateId(featuredNews.date)}
                    </span>
                  </div>

                  <h3 className="font-heading text-lg font-bold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-xl">
                    {featuredNews.title}
                  </h3>

                  <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {featuredNews.summary}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground transition-colors group-hover:text-primary">
                  <span>Baca rincian proyek terkait</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Link>
          </Reveal>

          {/* Secondary News Stack */}
          <div className="flex flex-col justify-between space-y-4 lg:col-span-6">
            {secondaryNews.slice(0, 3).map((item, index) => (
              <Reveal key={item.id} delay={0.06 * (index + 1)} className="flex-1">
                <Link
                  href={item.href}
                  className="group flex h-full flex-col justify-between gap-3 rounded-2xl bg-muted p-5 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-full border border-border bg-card px-3 py-0.5 font-medium text-foreground">
                      {item.category}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {formatDateId(item.date)}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <h3 className="font-heading text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                        {item.title}
                      </h3>
                      <p className="line-clamp-2 text-sm text-muted-foreground">{item.summary}</p>
                    </div>

                    <span
                      className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-card text-foreground transition-colors duration-200 group-hover:bg-primary group-hover:text-white"
                      aria-hidden="true"
                    >
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        strokeWidth={1.75}
                      />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      )}

      {/* Compact Public Participation Callout with Signal Red CTA */}
      <Reveal className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-muted p-6 md:flex-row md:items-center md:p-8">
        <div className="max-w-xl space-y-1.5">
          <h3 className="font-heading text-xl font-bold tracking-tight text-foreground">
            Melihat Proyek yang Bermasalah atau Terlambat di Wilayah Anda?
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Sampaikan laporan dilengkapi lokasi dan foto bukti agar dapat diverifikasi instansi
            berwenang.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/user/reports/create"
            className={buttonVariants({ variant: "default", size: "lg", className: "group" })}
          >
            <span>Sampaikan Laporan Warga</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
          <Link href="/register" className={buttonVariants({ variant: "outline", size: "lg" })}>
            <span>Daftar Akun Warga</span>
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
