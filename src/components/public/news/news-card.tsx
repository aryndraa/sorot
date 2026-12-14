import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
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

        <div className="absolute top-2.5 left-2.5">
          <span className="rounded-full border border-border bg-card/95 px-2.5 py-0.5 text-[11px] font-semibold text-foreground shadow-xs backdrop-blur-sm">
            {article.category}
          </span>
        </div>
      </Link>

      {/* Card Body */}
      <div className="mt-2.5 flex flex-1 flex-col justify-between gap-4 rounded-2xl bg-card p-4">
        <div className="space-y-2">
          {/* Published Date */}
          <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {formatDateId(article.publishedAt)}
          </p>

          {/* Headline */}
          <Link
            href={detailHref}
            className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <h3 className="line-clamp-2 font-heading text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
              {article.title}
            </h3>
          </Link>

          {/* Summary (2 lines max) */}
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {article.summary}
          </p>
        </div>

        {/* Action Footer: Primary "Baca Ringkasan" + Subtle "Baca Artikel" */}
        <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
          <Link
            href={detailHref}
            className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1.5 text-xs font-semibold text-background transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>Baca Ringkasan</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </Link>

          {canOpenExternal ? (
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Baca Artikel</span>
              <ExternalLink className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
            </a>
          ) : (
            <button
              type="button"
              disabled
              title="URL artikel asli belum tersedia"
              className="inline-flex cursor-not-allowed items-center gap-1 text-[11px] font-medium text-muted-foreground/60"
            >
              <span>Baca Artikel</span>
              <ExternalLink className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
