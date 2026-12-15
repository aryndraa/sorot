import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  Info,
  MapPin,
  Newspaper,
} from "lucide-react";
import { formatDateId } from "@/lib/helpers/format-date";
import { hasValidExternalSourceUrl } from "@/services/public/news.service";
import type { PublicNewsArticle } from "@/services/public/news.types";
import { NewsCard } from "@/components/public/news/news-card";
import { MarkdownArticleContent } from "@/components/shared/markdown-article-content";
import { Button, buttonVariants } from "@/components/ui/button";

interface NewsDetailViewProps {
  article: PublicNewsArticle;
  relatedArticles: PublicNewsArticle[];
}

export function NewsDetailView({ article, relatedArticles }: NewsDetailViewProps) {
  const canOpenExternal = hasValidExternalSourceUrl(article.sourceUrl);

  return (
    <div className="space-y-10">
      {/* Breadcrumb & Back Navigation */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
        >
          <Link href="/" className="font-medium transition-colors hover:text-foreground">
            Beranda
          </Link>
          <span>/</span>
          <Link href="/news" className="font-medium transition-colors hover:text-foreground">
            Berita
          </Link>
          <span>/</span>
          <span className="line-clamp-1 max-w-xs font-semibold text-foreground sm:max-w-md">
            {article.title}
          </span>
        </nav>

        <Link
          href="/news"
          className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Kembali ke Berita</span>
        </Link>
      </div>

      {/* Simulation Disclosure Notice */}
      {article.isSimulated && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-border bg-muted/60 px-4 py-3 text-xs text-muted-foreground">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-foreground"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <p className="leading-relaxed">
            <span className="font-semibold text-foreground">Artikel Simulasi:</span> Konten berita
            ini merupakan simulasi pengembangan antarmuka SOROT News menggunakan aset ilustrasi
            lokal dan bukan rilis aktual dari media eksternal.
          </p>
        </div>
      )}

      {/* Main Editorial Article */}
      <article className="mx-auto max-w-4xl space-y-7">
        {/* Header Metadata & Title */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Link
              href={`/news?category=${encodeURIComponent(article.category)}`}
              className="rounded-full border border-border bg-muted px-3 py-1 font-semibold text-foreground transition-colors hover:bg-foreground hover:text-background"
            >
              {article.category}
            </Link>
            <Link
              href={`/news?region=${encodeURIComponent(article.region)}`}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 font-medium text-foreground transition-colors hover:bg-muted"
            >
              <MapPin className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
              <span>{article.region}</span>
            </Link>
            {article.isSimulated && (
              <span className="rounded-full border border-dashed border-border bg-muted/50 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                Data Simulasi
              </span>
            )}
          </div>

          <h1 className="font-heading text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-border py-3.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <Newspaper
                className="h-4 w-4 shrink-0 text-primary"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{article.sourceName}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <Calendar className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Dipublikasikan {formatDateId(article.publishedAt)}</span>
            </span>
          </div>
        </header>

        {/* Hero Illustration */}
        <figure className="rounded-3xl bg-muted p-2.5">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-card">
            <Image
              src={article.image}
              alt={article.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
            />
          </div>
          <figcaption className="px-2 pt-2.5 pb-1 text-xs text-muted-foreground">
            {article.imageCaption}
          </figcaption>
        </figure>

        {/* Article Summary & Body */}
        <div className="space-y-5 rounded-3xl border border-border bg-card p-6 sm:p-8">
          <p className="text-base font-semibold leading-relaxed text-foreground sm:text-lg">
            {article.summary}
          </p>

          <div className="border-t border-border/70 pt-5">
            <MarkdownArticleContent
              content={article.markdownContent ?? article.bodyParagraphs.join("\n\n")}
            />
          </div>

          {/* Original Source Action Box */}
          <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-border bg-muted/50 p-5 sm:flex-row sm:items-center">
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-bold text-foreground">Sumber Rujukan Berita</p>
              <p className="text-xs text-muted-foreground">{article.sourceName}</p>
              {!canOpenExternal && (
                <p className="font-mono text-[11px] text-muted-foreground">
                  URL placeholder: {article.sourceUrl} (tautan eksternal dinonaktifkan)
                </p>
              )}
            </div>

            {canOpenExternal ? (
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  variant: "default",
                  size: "default",
                  className: "shrink-0",
                })}
              >
                <span>Baca Artikel Asli</span>
                <ExternalLink className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </a>
            ) : (
              <Button type="button" variant="outline" disabled className="shrink-0">
                <span>Baca Artikel Asli</span>
                <ExternalLink className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </article>

      {/* Related News Section */}
      <section aria-label="Berita pembangunan terkait" className="space-y-5 border-t border-border pt-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <h2 className="font-heading text-xl font-bold tracking-tight text-foreground">
              Berita Pembangunan Terkait
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Kabar pembangunan lain pada kategori {article.category} atau wilayah {article.region}.
            </p>
          </div>
          <Link
            href="/news"
            className="text-xs font-semibold text-foreground transition-colors hover:text-primary"
          >
            Lihat semua berita →
          </Link>
        </div>

        {relatedArticles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-8 text-center text-xs text-muted-foreground">
            Belum ada berita terkait lainnya pada kategori atau wilayah yang sama.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {relatedArticles.map((item) => (
              <NewsCard key={item.id} article={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
