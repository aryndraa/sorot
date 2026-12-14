"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  FolderSearch,
  Info,
  MapPin,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DEFAULT_NEWS_PAGE_SIZE,
  getFilteredPublicNews,
} from "@/services/public/news.service";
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

  const [query, setQuery] = React.useState(initialFilter.q);
  const [category, setCategory] = React.useState<NewsCategory | "all">(initialFilter.category);
  const [region, setRegion] = React.useState<NewsRegion | "all">(initialFilter.region);
  const [page, setPage] = React.useState(initialFilter.page);

  const syncUrl = React.useCallback(
    (next: {
      q: string;
      category: NewsCategory | "all";
      region: NewsRegion | "all";
      page: number;
    }) => {
      const params = new URLSearchParams();
      if (next.q.trim()) params.set("q", next.q.trim());
      if (next.category !== "all") params.set("category", next.category);
      if (next.region !== "all") params.set("region", next.region);
      if (next.page > 1) params.set("page", String(next.page));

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
        page: number;
      }>,
      options?: { scrollToList?: boolean }
    ) => {
      const isChangingCriteria =
        (patch.q !== undefined && patch.q !== query) ||
        (patch.category !== undefined && patch.category !== category) ||
        (patch.region !== undefined && patch.region !== region);

      const next = {
        q: patch.q ?? query,
        category: patch.category ?? category,
        region: patch.region ?? region,
        page: isChangingCriteria ? 1 : (patch.page ?? page),
      };

      setQuery(next.q);
      setCategory(next.category);
      setRegion(next.region);
      setPage(next.page);

      syncUrl(next);

      if (options?.scrollToList && listSectionRef.current) {
        listSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [category, page, query, region, syncUrl]
  );

  const handleResetFilters = () => {
    updateFilter({
      q: "",
      category: "all",
      region: "all",
      page: 1,
    });
  };

  const hasActiveFilter = query.trim() !== "" || category !== "all" || region !== "all";
  const activeFilterCount = [category !== "all", region !== "all"].filter(Boolean).length;

  const paginated = React.useMemo(
    () =>
      getFilteredPublicNews(
        {
          q: query,
          category,
          region,
          page,
          pageSize: DEFAULT_NEWS_PAGE_SIZE,
          excludeFeaturedId: featuredArticle?.id ?? null,
        },
        articles
      ),
    [articles, category, featuredArticle?.id, page, query, region]
  );

  const startItem =
    paginated.totalItems === 0 ? 0 : (paginated.currentPage - 1) * paginated.pageSize + 1;
  const endItem = Math.min(
    paginated.currentPage * paginated.pageSize,
    paginated.totalItems
  );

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

      {/* B. Featured News (Displayed when viewing default unfiltered feed on Page 1) */}
      {featuredArticle && !hasActiveFilter && paginated.currentPage === 1 && (
        <section aria-label="Berita utama pembangunan Bali">
          <FeaturedNewsCard article={featuredArticle} />
        </section>
      )}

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
              <span className="tabular-nums">
                {paginated.totalItems === 0 ? (
                  "0 berita ditemukan"
                ) : (
                  <>
                    Menampilkan <strong className="text-foreground">{startItem}</strong>–
                    <strong className="text-foreground">{endItem}</strong> dari{" "}
                    <strong className="text-foreground">{paginated.totalItems}</strong> berita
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
          paginated.totalItems === 0 ? (
            "0 berita ditemukan"
          ) : (
            <>
              Menampilkan <strong className="text-foreground">{startItem}</strong>–
              <strong className="text-foreground">{endItem}</strong> dari{" "}
              <strong className="text-foreground">{paginated.totalItems}</strong> berita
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

      {/* C. Latest News Grid or Empty State */}
      <section aria-label="Daftar berita pembangunan terbaru" className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-heading text-xl font-bold tracking-tight text-foreground">
            {hasActiveFilter ? "Hasil Pencarian & Filter Berita" : "Berita Terbaru"}
          </h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {hasActiveFilter
              ? "Menampilkan berita pembangunan yang sesuai dengan kriteria pencarian Anda."
              : "Perkembangan pengerjaan proyek konstruksi dan fasilitas publik lintas wilayah di Bali."}
          </p>
        </div>

        {paginated.items.length === 0 ? (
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
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {paginated.items.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        )}

        {/* E. Pagination */}
        {paginated.totalPages > 1 && (
          <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
            <p className="text-xs text-muted-foreground tabular-nums">
              Halaman{" "}
              <span className="font-mono font-semibold text-foreground">
                {paginated.currentPage}
              </span>{" "}
              dari{" "}
              <span className="font-mono font-semibold text-foreground">
                {paginated.totalPages}
              </span>
            </p>

            <nav aria-label="Navigasi halaman berita" className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={paginated.currentPage <= 1}
                onClick={() =>
                  updateFilter(
                    { page: Math.max(1, paginated.currentPage - 1) },
                    { scrollToList: true }
                  )
                }
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Sebelumnya</span>
              </Button>

              {Array.from({ length: paginated.totalPages }, (_, idx) => idx + 1).map(
                (pageNumber) => {
                  const isCurrent = pageNumber === paginated.currentPage;
                  return (
                    <button
                      key={pageNumber}
                      type="button"
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={() =>
                        updateFilter({ page: pageNumber }, { scrollToList: true })
                      }
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full font-mono text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isCurrent
                          ? "bg-foreground text-background"
                          : "border border-border bg-card text-foreground hover:bg-muted"
                      )}
                    >
                      {pageNumber}
                    </button>
                  );
                }
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={paginated.currentPage >= paginated.totalPages}
                onClick={() =>
                  updateFilter(
                    { page: Math.min(paginated.totalPages, paginated.currentPage + 1) },
                    { scrollToList: true }
                  )
                }
              >
                <span>Berikutnya</span>
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </nav>
          </div>
        )}
      </section>
    </div>
  );
}
