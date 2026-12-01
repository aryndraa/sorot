"use client";

import * as React from "react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import {
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Eye,
  FileText,
  Info,
  Search,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  formatCurrencyCompact,
  formatCurrencyFull,
  formatPercentage,
} from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import {
  BudgetDocumentModal,
  downloadMockDocumentSummary,
  ExpenditureDetailModal,
} from "@/components/public/projects/budget/budget-modals";
import { Button } from "@/components/ui/button";
import type {
  BudgetDocumentItem,
  BudgetExpenditureRecord,
  ProjectBudgetTransparency,
} from "@/types/project.types";

interface ProjectBudgetSectionProps {
  projectCode: string;
  budgetCeiling: number;
  realization: number;
  fundingSource: string;
  budget: ProjectBudgetTransparency;
}

type ExpenditureSort = "newest" | "oldest" | "amount_desc";

const EXPENDITURE_PAGE_SIZE = 4;

function getMonthKey(isoDate: string): string {
  const date = new Date(isoDate);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(year, (month || 1) - 1, 1);
  return format(date, "MMMM yyyy", { locale: idLocale });
}

export function ProjectBudgetSection({
  projectCode,
  budgetCeiling,
  realization,
  fundingSource,
  budget,
}: ProjectBudgetSectionProps) {
  const [expandedCategoryIds, setExpandedCategoryIds] = React.useState<Record<string, boolean>>({});
  const [expQuery, setExpQuery] = React.useState("");
  const [expPeriod, setExpPeriod] = React.useState("all");
  const [expSort, setExpSort] = React.useState<ExpenditureSort>("newest");
  const [expPage, setExpPage] = React.useState(1);

  const [selectedExpenditure, setSelectedExpenditure] =
    React.useState<BudgetExpenditureRecord | null>(null);
  const [selectedDocument, setSelectedDocument] = React.useState<BudgetDocumentItem | null>(null);

  const isOverrun = realization > budgetCeiling;
  const remaining = Math.max(0, budgetCeiling - realization);
  const overrunAmount = isOverrun ? realization - budgetCeiling : 0;
  const utilizationRate = budgetCeiling > 0 ? (realization / budgetCeiling) * 100 : 0;
  const barWidth = Math.min(100, Math.max(0, utilizationRate));

  const periodOptions = React.useMemo(() => {
    const keys = new Set<string>();
    for (const item of budget.expenditures) {
      keys.add(getMonthKey(item.date));
    }
    return Array.from(keys)
      .sort((a, b) => b.localeCompare(a))
      .map((key) => ({
        value: key,
        label: formatMonthLabel(key),
      }));
  }, [budget.expenditures]);

  const filteredExpenditures = React.useMemo(() => {
    const q = expQuery.trim().toLowerCase();
    const list = budget.expenditures.filter((item) => {
      if (expPeriod !== "all" && getMonthKey(item.date) !== expPeriod) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q) &&
        !(item.vendor ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (expSort === "oldest") {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      }
      if (expSort === "amount_desc") {
        return b.amount - a.amount;
      }
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [budget.expenditures, expPeriod, expQuery, expSort]);

  const totalExpPages = Math.max(1, Math.ceil(filteredExpenditures.length / EXPENDITURE_PAGE_SIZE));
  const safeExpPage = Math.min(Math.max(1, expPage), totalExpPages);
  const paginatedExpenditures = filteredExpenditures.slice(
    (safeExpPage - 1) * EXPENDITURE_PAGE_SIZE,
    safeExpPage * EXPENDITURE_PAGE_SIZE
  );
  const startExpItem =
    filteredExpenditures.length === 0 ? 0 : (safeExpPage - 1) * EXPENDITURE_PAGE_SIZE + 1;
  const endExpItem = Math.min(
    safeExpPage * EXPENDITURE_PAGE_SIZE,
    filteredExpenditures.length
  );

  const toggleCategory = (categoryId: string) => {
    setExpandedCategoryIds((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  return (
    <div className="space-y-8">
      {/* Transparency & Mock Clarification */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-border bg-muted/60 px-4 py-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-foreground" strokeWidth={1.75} aria-hidden="true" />
        <p className="leading-relaxed">
          Persentase serapan anggaran menunjukkan porsi dana yang telah dicairkan dari pagu, dan{" "}
          <span className="font-semibold text-foreground">
            bukan merupakan ukuran persentase progres fisik konstruksi
          </span>
          . {budget.isMockData && "Rincian di bawah merupakan data demonstrasi terstruktur."}
        </p>
      </div>

      {/* 1. Budget Summary */}
      <section aria-label="Ringkasan anggaran proyek" className="rounded-2xl border border-border bg-card p-5 md:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-5 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Pagu Anggaran Total ({fundingSource})
            </p>
            <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">
              {formatCurrencyFull(budgetCeiling)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div>
              <p className="text-xs text-muted-foreground">Realisasi Anggaran</p>
              <p className="mt-0.5 font-mono text-lg font-bold text-foreground tabular-nums">
                {formatCurrencyFull(realization)}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">
                {isOverrun ? "Kelebihan Realisasi" : "Sisa Pagu Tersedia"}
              </p>
              <p
                className={cn(
                  "mt-0.5 font-mono text-lg font-bold tabular-nums",
                  isOverrun ? "text-primary" : "text-emerald-700"
                )}
              >
                {isOverrun
                  ? `+${formatCurrencyFull(overrunAmount)}`
                  : formatCurrencyFull(remaining)}
              </p>
            </div>
          </div>
        </div>

        {/* Expenditure Utilization Indicator */}
        <div className="mt-5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-foreground">
              Tingkat Serapan Dana:{" "}
              <span className="font-mono font-bold tabular-nums">
                {formatPercentage(utilizationRate, 1)}
              </span>
            </span>
            <span className="text-muted-foreground tabular-nums">
              {isOverrun
                ? "Realisasi melebihi pagu anggaran awal"
                : `${formatCurrencyCompact(remaining)} belum dicairkan`}
            </span>
          </div>

          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Proporsi realisasi terhadap pagu anggaran"
            aria-valuenow={Math.round(barWidth)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                isOverrun ? "bg-primary" : "bg-foreground"
              )}
              style={{ width: `${barWidth}%` }}
            />
          </div>
        </div>
      </section>

      {/* 2. Supporting Financial Documents (Placed above Allocation Breakdown) */}
      <section aria-label="Dokumen keuangan pendukung" className="space-y-3">
        <div>
          <h3 className="font-heading text-base font-bold text-foreground sm:text-lg">
            Dokumen Keuangan Publik
          </h3>
          <p className="text-xs text-muted-foreground">
            RAB, kontrak, dan laporan realisasi anggaran yang tersedia untuk ditinjau warga.
          </p>
        </div>

        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {budget.documents.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:px-5"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded-full bg-muted px-2 py-0.5 font-semibold text-foreground">
                    {doc.docType}
                  </span>
                  <span className="font-mono text-muted-foreground tabular-nums">
                    {doc.format} · {doc.sizeLabel}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    · Terbit {formatDateId(doc.publishedAt)}
                  </span>
                </div>
                <p className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <FileText className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  <span className="truncate">{doc.title}</span>
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedDocument(doc)}
                >
                  <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Pratinjau</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    downloadMockDocumentSummary({
                      ...doc,
                      projectCode,
                    })
                  }
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Unduh</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Budget Revision History (Placed above Allocation Breakdown) */}
      <section aria-label="Riwayat revisi anggaran" className="space-y-3">
        <div>
          <h3 className="font-heading text-base font-bold text-foreground sm:text-lg">
            Riwayat Perubahan &amp; Revisi Pagu
          </h3>
          <p className="text-xs text-muted-foreground">
            Catatan penyesuaian pagu anggaran beserta alasan dan dokumen pendukung.
          </p>
        </div>

        {budget.revisions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/40 px-5 py-6 text-center">
            <p className="text-xs font-medium text-muted-foreground">
              Belum ada revisi pagu anggaran yang tercatat untuk proyek ini.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {budget.revisions.map((rev) => {
              const delta = rev.revisedCeiling - rev.previousCeiling;
              const isIncrease = delta >= 0;
              const DeltaIcon = isIncrease ? TrendingUp : TrendingDown;

              return (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-border bg-card p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {formatDateId(rev.revisionDate)}
                    </span>

                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tabular-nums",
                        isIncrease
                          ? "border-amber-200 bg-amber-50 text-amber-800"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700"
                      )}
                    >
                      <DeltaIcon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        {isIncrease ? "Penambahan Pagu" : "Pengurangan Pagu"}{" "}
                        {isIncrease ? "+" : "-"}
                        {formatCurrencyCompact(Math.abs(delta))}
                      </span>
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-baseline gap-2 text-sm tabular-nums">
                    <span className="font-mono text-muted-foreground line-through">
                      {formatCurrencyFull(rev.previousCeiling)}
                    </span>
                    <span className="text-muted-foreground">→</span>
                    <span className="font-mono font-bold text-foreground">
                      {formatCurrencyFull(rev.revisedCeiling)}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{rev.reason}</p>

                  {rev.documentTitle && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-foreground">
                      <AlertTriangle
                        className="h-3.5 w-3.5 text-amber-700"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>Dokumen acuan: {rev.documentTitle}</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Budget Allocation Breakdown (Without Total Reconciliation Footer) */}
      <section aria-label="Rincian alokasi anggaran per kategori" className="space-y-3">
        <div>
          <h3 className="font-heading text-base font-bold text-foreground sm:text-lg">
            Rincian Alokasi &amp; Serapan per Kategori
          </h3>
          <p className="text-xs text-muted-foreground">
            Klik baris kategori untuk melihat keterangan penggunaan anggaran.
          </p>
        </div>

        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {budget.categories.map((cat) => {
            const catRemaining = Math.max(0, cat.allocated - cat.realized);
            const catRate = cat.allocated > 0 ? (cat.realized / cat.allocated) * 100 : 0;
            const shareOfTotal = budgetCeiling > 0 ? (cat.allocated / budgetCeiling) * 100 : 0;
            const isExpanded = Boolean(expandedCategoryIds[cat.id]);

            return (
              <div key={cat.id} className="transition-colors hover:bg-muted/35">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => toggleCategory(cat.id)}
                  className="w-full px-4 py-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-5"
                >
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-foreground">{cat.name}</span>
                      <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] font-medium text-muted-foreground tabular-nums">
                        {formatPercentage(shareOfTotal, 0)} pagu
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs tabular-nums">
                      <span className="text-muted-foreground">
                        Alokasi:{" "}
                        <span className="font-mono font-semibold text-foreground">
                          {formatCurrencyCompact(cat.allocated)}
                        </span>
                      </span>
                      <span className="text-muted-foreground">
                        Realisasi:{" "}
                        <span className="font-mono font-bold text-foreground">
                          {formatCurrencyCompact(cat.realized)}
                        </span>{" "}
                        <span className="font-mono text-[11px] text-muted-foreground">
                          ({formatPercentage(catRate, 0)})
                        </span>
                      </span>
                      <span className="text-muted-foreground">
                        Sisa:{" "}
                        <span className="font-mono font-medium text-foreground">
                          {formatCurrencyCompact(catRemaining)}
                        </span>
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        cat.realized > cat.allocated ? "bg-primary" : "bg-foreground"
                      )}
                      style={{ width: `${Math.min(100, Math.max(0, catRate))}%` }}
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-border/60 bg-muted/40 px-4 py-3 text-xs sm:px-5">
                    <div className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-[11px] text-muted-foreground tabular-nums">
                      <span>Alokasi penuh: {formatCurrencyFull(cat.allocated)}</span>
                      <span>Realisasi penuh: {formatCurrencyFull(cat.realized)}</span>
                    </div>
                    {cat.notes && (
                      <p className="mt-1.5 leading-relaxed text-muted-foreground">{cat.notes}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Expenditure History (with Period Filter & Pagination) */}
      <section aria-label="Riwayat pengeluaran anggaran" className="space-y-3">
        <div>
          <h3 className="font-heading text-base font-bold text-foreground sm:text-lg">
            Riwayat Pengeluaran Dana
          </h3>
          <p className="text-xs text-muted-foreground">
            Catatan kronologis pencairan dan belanja proyek. Klik catatan untuk melihat rincian
            dan bukti pendukung.
          </p>
        </div>

        {/* Search, Period Filter & Sort */}
        {budget.expenditures.length > 0 && (
          <div className="flex flex-col gap-2.5 rounded-2xl bg-muted p-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                type="search"
                value={expQuery}
                onChange={(e) => {
                  setExpQuery(e.target.value);
                  setExpPage(1);
                }}
                placeholder="Cari pengeluaran atau penyedia..."
                aria-label="Cari riwayat pengeluaran"
                className="h-9 w-full rounded-xl border border-border bg-card pr-8 pl-9 text-xs font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              {expQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setExpQuery("");
                    setExpPage(1);
                  }}
                  aria-label="Hapus pencarian pengeluaran"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <select
              aria-label="Filter periode bulan pengeluaran"
              value={expPeriod}
              onChange={(e) => {
                setExpPeriod(e.target.value);
                setExpPage(1);
              }}
              className="h-9 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">Semua Periode</option>
              {periodOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Urutkan riwayat pengeluaran"
              value={expSort}
              onChange={(e) => {
                setExpSort(e.target.value as ExpenditureSort);
                setExpPage(1);
              }}
              className="h-9 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="amount_desc">Nominal Terbesar</option>
            </select>
          </div>
        )}

        {filteredExpenditures.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-10 text-center">
            <p className="text-sm font-semibold text-foreground">
              {budget.expenditures.length === 0
                ? "Belum ada catatan pengeluaran dana"
                : "Tidak ada pengeluaran yang sesuai filter"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {budget.expenditures.length === 0
                ? "Proyek masih dalam tahap awal sebelum pencairan dana."
                : "Coba ubah kata kunci atau pilih periode bulan lain."}
            </p>
            {(expQuery || expPeriod !== "all") && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setExpQuery("");
                  setExpPeriod("all");
                  setExpPage(1);
                }}
              >
                Reset Filter Pengeluaran
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {paginatedExpenditures.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedExpenditure(item)}
                  className="flex w-full flex-col justify-between gap-2 px-4 py-3.5 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:px-5"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="font-mono tabular-nums">{formatDateId(item.date)}</span>
                      <span>·</span>
                      <span className="font-medium text-foreground">{item.categoryName}</span>
                      {item.vendor && (
                        <>
                          <span>·</span>
                          <span className="truncate">{item.vendor}</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm font-bold text-foreground">{item.title}</p>
                    <p className="line-clamp-1 text-xs text-muted-foreground">{item.description}</p>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <span className="font-mono text-sm font-bold text-foreground tabular-nums">
                      {formatCurrencyFull(item.amount)}
                    </span>
                    <span className="text-[11px] font-medium text-primary">Lihat rincian →</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 pt-1 sm:flex-row">
              <p className="text-xs text-muted-foreground tabular-nums">
                Menampilkan <span className="font-semibold text-foreground">{startExpItem}</span>–
                <span className="font-semibold text-foreground">{endExpItem}</span> dari{" "}
                <span className="font-semibold text-foreground">{filteredExpenditures.length}</span>{" "}
                pengeluaran
              </p>

              {totalExpPages > 1 && (
                <nav
                  aria-label="Navigasi halaman riwayat pengeluaran"
                  className="flex items-center gap-1.5"
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={safeExpPage <= 1}
                    onClick={() => setExpPage((prev) => Math.max(1, prev - 1))}
                    aria-label="Halaman pengeluaran sebelumnya"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>Sebelumnya</span>
                  </Button>

                  {Array.from({ length: totalExpPages }, (_, index) => index + 1).map(
                    (pageNumber) => {
                      const isCurrent = pageNumber === safeExpPage;
                      return (
                        <button
                          key={pageNumber}
                          type="button"
                          onClick={() => setExpPage(pageNumber)}
                          aria-current={isCurrent ? "page" : undefined}
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
                    disabled={safeExpPage >= totalExpPages}
                    onClick={() => setExpPage((prev) => Math.min(totalExpPages, prev + 1))}
                    aria-label="Halaman pengeluaran berikutnya"
                  >
                    <span>Berikutnya</span>
                    <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                </nav>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Modals */}
      <ExpenditureDetailModal
        record={selectedExpenditure}
        onClose={() => setSelectedExpenditure(null)}
      />
      <BudgetDocumentModal
        documentItem={selectedDocument}
        projectCode={projectCode}
        onClose={() => setSelectedDocument(null)}
      />
    </div>
  );
}
