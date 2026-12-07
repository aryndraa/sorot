import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, MapPin } from "lucide-react";
import { formatDateId } from "@/lib/helpers/format-date";
import { hasValidExternalSourceUrl } from "@/services/public/news.service";
import type { PublicNewsArticle } from "@/services/public/news.types";

interface NewsCardProps {
  article: PublicNewsArticle;
}

export function NewsCard({ article }: NewsCardProps) {
  const canOpenExternal = hasValidExternalSourceUrl(article.sourceUrl);
  const detailHref = `/news/${encodeURIComponent(article.slug)}`;

  return (
    <article className="group flex h-full flex-col rounded-3xl bg-muted p-2.5 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-md">
      {/* Thumbnail Illustration */}
      <Link
        href={detailHref}
        className="relative block aspect-[16/10] w-full overflow-hidden rounded-2xl bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Image
          src={article.image}
          alt={article.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />

        <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full border border-border bg-card/95 px-2.5 py-0.5 text-[11px] font-semibold text-foreground shadow-xs backdrop-blur-sm">
            {article.category}
          </span>
          {article.isSimulated && (
            <span className="rounded-full border border-border bg-muted/95 px-2 py-0.5 text-[10px] font-medium text-muted-foreground backdrop-blur-sm">
              Simulasi
            </span>
          )}
        </div>
      </Link>

      {/* Card Body */}
      <div className="mt-2.5 flex flex-1 flex-col justify-between gap-4 rounded-2xl bg-card p-4">
        <div className="space-y-2.5">
          {/* Region & Date */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <MapPin className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
              <span>{article.region}</span>
            </span>
            <span className="font-mono text-[11px] tabular-nums">
              {formatDateId(article.publishedAt)}
            </span>
          </div>

          {/* Headline */}
          <Link
            href={detailHref}
            className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <h3 className="line-clamp-2 font-heading text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
              {article.title}
            </h3>
          </Link>

          {/* Summary */}
          <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {article.summary}
          </p>
        </div>

        {/* Source & Dual Action Footer */}
        <div className="space-y-3 border-t border-border/70 pt-3">
          <p className="truncate text-[11px] font-medium text-muted-foreground">
            Sumber: <span className="text-foreground">{article.sourceName}</span>
          </p>

          <div className="flex items-center justify-between gap-2">
            <Link
              href={detailHref}
              className="inline-flex items-center gap-1 text-xs font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Baca Ringkasan</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </Link>

            {canOpenExternal ? (
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>Baca Artikel Asli</span>
                <ExternalLink className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
              </a>
            ) : (
              <button
                type="button"
                disabled
                title="URL artikel asli belum tersedia pada data simulasi"
                className="inline-flex cursor-not-allowed items-center gap-1 rounded-full border border-dashed border-border bg-muted/40 px-2.5 py-1 text-[11px] font-medium text-muted-foreground opacity-70"
              >
                <span>Baca Artikel Asli</span>
                <ExternalLink className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
