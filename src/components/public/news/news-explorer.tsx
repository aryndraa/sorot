"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  CheckCircle2,
  FolderSearch,
  Info,
  MapPin,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getFilteredPublicNews } from "@/services/public/news.service";
import { PROJECTS_BATCH_SIZE } from "@/services/public/project.service";
import {
  NEWS_CATEGORIES,
  NEWS_REGIONS,
  type NewsCategory,
  type NewsRegion,
  type PublicNewsArticle,
} from "@/services/public/news.types";
import { CompactFloatingFilterBar } from "@/components/public/compact-floating-filter-bar";
import { PublicFilterDropdown } from "@/components/public/filter-dropdown";
import { FeaturedNewsCard } from "@/components/public/news/featured-news-card";
import { NewsCard } from "@/components/public/news/news-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const CATEGORY_FILTER_OPTIONS: { value: NewsCategory | "all"; label: string }[] = [
  { value: "all", label: "Semua Berita" },
  ...NEWS_CATEGORIES.map((cat) => ({ value: cat, label: cat })),
];

interface NewsExplorerProps {
  articles: PublicNewsArticle[];
  featuredArticle: PublicNewsArticle | null;
  initialFilter: {
    q: string;
    category: NewsCategory | "all";
    region: NewsRegion | "all";
    page: number;
  };
}

export function NewsExplorer({
  articles,
  featuredArticle,
  initialFilter,
}: NewsExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const listSectionRef = React.useRef<HTMLElement | null>(null);
  const sentinelRef = React.useRef<HTMLDivElement | null>(null);
  const isLoadingMoreRef = React.useRef(false);
  const loadingTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const [query, setQuery] = React.useState(initialFilter.q);
  const [category, setCategory] = React.useState<NewsCategory | "all">(initialFilter.category);
  const [region, setRegion] = React.useState<NewsRegion | "all">(initialFilter.region);
  const [visibleCount, setVisibleCount] = React.useState(PROJECTS_BATCH_SIZE);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);

  const clearLoadingState = React.useCallback(() => {
    if (loadingTimerRef.current) {
      clearTimeout(loadingTimerRef.current);
      loadingTimerRef.current = null;
    }
    isLoadingMoreRef.current = false;
    setIsLoadingMore(false);
  }, []);

  const syncUrl = React.useCallback(
    (next: {
      q: string;
      category: NewsCategory | "all";
      region: NewsRegion | "all";
    }) => {
      const params = new URLSearchParams();
      if (next.q.trim()) params.set("q", next.q.trim());
      if (next.category !== "all") params.set("category", next.category);
      if (next.region !== "all") params.set("region", next.region);

      const search = params.toString();
      router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
    },
    [pathname, router]
  );

  const updateFilter = React.useCallback(
    (
      patch: Partial<{
        q: string;
        category: NewsCategory | "all";
        region: NewsRegion | "all";
      }>
    ) => {
      const next = {
        q: patch.q ?? query,
        category: patch.category ?? category,
        region: patch.region ?? region,
      };

      clearLoadingState();
      setVisibleCount(PROJECTS_BATCH_SIZE);

      setQuery(next.q);
      setCategory(next.category);
      setRegion(next.region);

      syncUrl(next);
    },
    [category, clearLoadingState, query, region, syncUrl]
  );

  const handleResetFilters = () => {
    updateFilter({
      q: "",
      category: "all",
      region: "all",
    });
  };

  const hasActiveFilter = query.trim() !== "" || category !== "all" || region !== "all";
  const activeFilterCount = [category !== "all", region !== "all"].filter(Boolean).length;

  const filteredResult = React.useMemo(
    () =>
      getFilteredPublicNews(
        {
          q: query,
          category,
          region,
          page: 1,
          pageSize: Math.max(articles.length, 100),
          excludeFeaturedId: featuredArticle?.id ?? null,
        },
        articles
      ),
    [articles, category, featuredArticle?.id, query, region]
  );

  const visibleNews = React.useMemo(
    () => filteredResult.items.slice(0, visibleCount),
    [filteredResult.items, visibleCount]
  );

  const hasMore = visibleNews.length < filteredResult.totalItems;

  React.useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (!entry?.isIntersecting || isLoadingMoreRef.current) return;

        isLoadingMoreRef.current = true;
        setIsLoadingMore(true);

        loadingTimerRef.current = setTimeout(() => {
          setVisibleCount((prev) =>
            Math.min(prev + PROJECTS_BATCH_SIZE, filteredResult.totalItems)
          );
          isLoadingMoreRef.current = false;
          setIsLoadingMore(false);
          loadingTimerRef.current = null;
        }, 250);
      },
      {
        rootMargin: "160px 0px",
        threshold: 0,
      }
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
      clearLoadingState();
    };
  }, [clearLoadingState, filteredResult.totalItems, hasMore]);

  return (
    <div className="space-y-8">
      {/* A. Page Header */}
      <section className="space-y-4">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Berita Pembangunan Bali
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Pusat informasi mengenai perkembangan infrastruktur, konstruksi jalan dan jembatan,
            serta pembenahan fasilitas publik di seluruh kabupaten dan kota di Provinsi Bali dari
            berbagai sumber berita.
          </p>
        </div>

        {/* Simulation Disclosure Notice */}
        <div className="flex items-start gap-2.5 rounded-2xl border border-border bg-muted/60 px-4 py-3 text-xs text-muted-foreground">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-foreground"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <p className="leading-relaxed">
            <span className="font-semibold text-foreground">Penanda Data Simulasi:</span> Seluruh
            daftar berita dan ringkasan pada halaman ini merupakan data simulasi untuk pratinjau
            antarmuka SOROT News dan bukan kutipan aktual dari kantor berita eksternal.
          </p>
        </div>
      </section>

      {/* B. Featured News (Displayed when viewing default unfiltered feed) */}
      {featuredArticle && !hasActiveFilter && (
        <section aria-label="Berita utama pembangunan Bali">
          <FeaturedNewsCard article={featuredArticle} />
        </section>
      )}

      {/* C. Latest News Section Header (Placed above the filter bar) */}
      <div className="space-y-1">
        <h2 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          {hasActiveFilter ? "Hasil Pencarian & Filter Berita" : "Berita Terbaru"}
        </h2>
        <p className="text-xs text-muted-foreground sm:text-sm">
          {hasActiveFilter
            ? "Menampilkan berita pembangunan yang sesuai dengan kriteria pencarian Anda."
            : "Perkembangan pengerjaan proyek konstruksi dan fasilitas publik lintas wilayah di Bali."}
        </p>
      </div>

      {/* D. In-Flow Search and Filters + Compact Floating Bar */}
      <section
        ref={listSectionRef}
        aria-label="Pencarian dan filter berita"
        className="scroll-mt-20"
      >
        <div className="space-y-2.5 rounded-2xl bg-muted p-3 md:p-3.5">
          {/* Top Row: Keyword Search + Region Select */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => updateFilter({ q: event.target.value })}
                placeholder="Cari judul berita, proyek jalan, jembatan, atau kata kunci..."
                aria-label="Cari berita pembangunan"
                className="h-9 w-full rounded-xl border border-border bg-card pr-9 pl-10 text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => updateFilter({ q: "" })}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              )}
            </div>

            <PublicFilterDropdown
              id="news-filter-region"
              ariaLabel="Filter wilayah kabupaten atau kota"
              value={region}
              defaultValue="all"
              icon={<MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />}
              options={[
                { value: "all", label: "Semua Wilayah" },
                ...NEWS_REGIONS.map((item) => ({ value: item, label: item })),
              ]}
              onChange={(nextRegion) =>
                updateFilter({ region: nextRegion as NewsRegion | "all" })
              }
              className="sm:w-56"
              triggerClassName="bg-card"
              align="right"
            />
          </div>

          {/* Bottom Row: Category Pills + Count & Reset */}
          <div className="flex flex-col justify-between gap-2.5 pt-0.5 lg:flex-row lg:items-center">
            <div
              role="group"
              aria-label="Filter kategori berita"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
            >
              {CATEGORY_FILTER_OPTIONS.map((option) => {
                const isSelected = category === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => updateFilter({ category: option.value })}
                    className={cn(
                      "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "bg-foreground text-background"
                        : "border border-border bg-card text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground lg:justify-end">
              <span className="font-mono tabular-nums">
                {filteredResult.totalItems === 0 ? (
                  "0 berita ditemukan"
                ) : (
                  <>
                    <strong className="text-foreground">{visibleNews.length}</strong>/
                    <strong className="text-foreground">{filteredResult.totalItems}</strong> berita
                  </>
                )}
              </span>

              {hasActiveFilter && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleResetFilters}
                  className="h-7 gap-1 px-2.5 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Reset Filter</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      <CompactFloatingFilterBar
        targetRef={listSectionRef}
        query={query}
        onQueryChange={(nextQ) => updateFilter({ q: nextQ })}
        searchPlaceholder="Cari judul berita atau kata kunci..."
        searchAriaLabel="Cari berita pembangunan"
        activeFilterCount={activeFilterCount}
        hasAnyFilter={hasActiveFilter}
        onResetFilters={handleResetFilters}
        summaryText={
          filteredResult.totalItems === 0 ? (
            "0 berita ditemukan"
          ) : (
            <>
              Menampilkan <strong className="text-foreground">{visibleNews.length}</strong> dari{" "}
              <strong className="text-foreground">{filteredResult.totalItems}</strong> berita
            </>
          )
        }
        renderPopoverFilters={() => (
          <div className="space-y-2.5">
            <PublicFilterDropdown
              id="floating-news-filter-region"
              ariaLabel="Filter wilayah kabupaten atau kota"
              value={region}
              defaultValue="all"
              icon={<MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />}
              options={[
                { value: "all", label: "Semua Wilayah" },
                ...NEWS_REGIONS.map((item) => ({ value: item, label: item })),
              ]}
              onChange={(nextRegion) =>
                updateFilter({ region: nextRegion as NewsRegion | "all" })
              }
            />

            <div
              role="group"
              aria-label="Filter kategori berita"
              className="flex flex-wrap items-center gap-1.5"
            >
              {CATEGORY_FILTER_OPTIONS.map((option) => {
                const isSelected = category === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => updateFilter({ category: option.value })}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "bg-foreground text-background"
                        : "border border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      />

      {/* E. Latest News Grid (Infinite Scroll) or Empty State */}
      <section aria-label="Daftar berita pembangunan terbaru" className="space-y-6">
        {visibleNews.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border bg-muted/40 px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card text-muted-foreground shadow-xs">
              <FolderSearch className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="max-w-md space-y-1">
              <h3 className="font-heading text-base font-bold text-foreground">
                Tidak ada berita yang ditemukan
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Belum ada berita pembangunan yang cocok dengan kata kunci atau kombinasi filter
                kategori dan wilayah yang dipilih.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleResetFilters}>
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Reset Pencarian &amp; Filter</span>
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {visibleNews.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>

            {isLoadingMore && (
              <div
                aria-live="polite"
                aria-label="Memuat berita berikutnya"
                className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
              >
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="rounded-3xl bg-muted p-2.5">
                    <Skeleton className="aspect-[16/10] w-full rounded-2xl bg-card" />
                    <div className="mt-2.5 space-y-3 rounded-2xl bg-card p-4">
                      <Skeleton className="h-3 w-1/3 rounded-lg" />
                      <Skeleton className="h-5 w-full rounded-lg" />
                      <Skeleton className="h-4 w-4/5 rounded-lg" />
                      <Skeleton className="h-8 w-32 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {hasMore && <div ref={sentinelRef} aria-hidden="true" className="h-6 w-full" />}

            {!hasMore && (
              <div className="flex items-center justify-center gap-2 border-t border-border pt-6 text-xs text-muted-foreground">
                <CheckCircle2
                  className="h-4 w-4 text-emerald-700"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="tabular-nums">
                  Seluruh {filteredResult.totalItems} berita yang sesuai telah ditampilkan
                </span>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
