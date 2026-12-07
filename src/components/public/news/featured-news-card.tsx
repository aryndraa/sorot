import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Calendar, ExternalLink, MapPin, Newspaper } from "lucide-react";
import { formatDateId } from "@/lib/helpers/format-date";
import { hasValidExternalSourceUrl } from "@/services/public/news.service";
import type { PublicNewsArticle } from "@/services/public/news.types";

interface FeaturedNewsCardProps {
  article: PublicNewsArticle;
}

export function FeaturedNewsCard({ article }: FeaturedNewsCardProps) {
  const canOpenExternal = hasValidExternalSourceUrl(article.sourceUrl);
  const detailHref = `/news/${encodeURIComponent(article.slug)}`;

  return (
    <article
      aria-label="Berita sorotan utama"
      className="overflow-hidden rounded-3xl bg-surface-dark p-3 text-white sm:p-4"
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-6">
        {/* Left: Editorial Illustration */}
        <Link
          href={detailHref}
          className="group relative block aspect-[16/10] w-full overflow-hidden rounded-2xl bg-surface-dark-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:col-span-7 lg:aspect-auto lg:min-h-[340px]"
        >
          <Image
            src={article.image}
            alt={article.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
            aria-hidden="true"
          />

          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-sm">
              <span>Sorotan Utama</span>
            </span>
            {article.isSimulated && (
              <span className="rounded-full border border-white/20 bg-black/65 px-2.5 py-1 text-[11px] font-medium text-zinc-200 backdrop-blur-sm">
                Data Simulasi
              </span>
            )}
          </div>

          <p className="absolute right-3 bottom-3 left-3 line-clamp-1 text-[11px] text-zinc-200">
            {article.imageCaption}
          </p>
        </Link>

        {/* Right: Editorial Summary & Actions */}
        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-surface-dark-elevated p-5 sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-0.5 font-medium text-white">
                {article.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-0.5 text-zinc-200">
                <MapPin className="h-3 w-3 text-primary" strokeWidth={1.75} aria-hidden="true" />
                <span>{article.region}</span>
              </span>
            </div>

            <Link
              href={detailHref}
              className="group block space-y-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <h2 className="font-heading text-xl font-bold leading-snug tracking-tight text-white transition-colors group-hover:text-zinc-200 sm:text-2xl">
                {article.title}
              </h2>
              <p className="line-clamp-4 text-sm leading-relaxed text-zinc-200">
                {article.summary}
              </p>
            </Link>
          </div>

          <div className="space-y-4 border-t border-white/10 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-300">
              <span className="inline-flex items-center gap-1.5 font-medium text-zinc-200">
                <Newspaper className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{article.sourceName}</span>
              </span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Calendar className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{formatDateId(article.publishedAt)}</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href={detailHref}
                className="group inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-semibold text-foreground transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>Baca Selengkapnya</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>

              {canOpenExternal ? (
                <a
                  href={article.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 px-4 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>Baca Artikel Asli</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  title="Tautan sumber eksternal belum tersedia pada berita simulasi"
                  className="inline-flex h-9 cursor-not-allowed items-center gap-1.5 rounded-full border border-white/10 px-4 text-xs font-medium text-zinc-300 opacity-55"
                >
                  <span>Baca Artikel Asli</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
