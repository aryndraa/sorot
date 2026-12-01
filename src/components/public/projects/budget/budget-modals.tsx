"use client";

import * as React from "react";
import { Building2, Calendar, Download, FileText, Tag, X } from "lucide-react";
import { formatCurrencyFull } from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import { Button } from "@/components/ui/button";
import type { BudgetDocumentItem, BudgetExpenditureRecord } from "@/types/project.types";

export function downloadMockDocumentSummary(doc: {
  title: string;
  docType: string;
  publishedAt?: string;
  summary: string;
  projectCode: string;
}) {
  const lines = [
    `SOROT — Ringkasan Dokumen Anggaran (Data Demonstrasi)`,
    `Kode Proyek: ${doc.projectCode}`,
    `Judul Dokumen: ${doc.title}`,
    `Jenis: ${doc.docType}`,
    doc.publishedAt ? `Tanggal Publikasi: ${formatDateId(doc.publishedAt)}` : "",
    ``,
    `Ringkasan:`,
    doc.summary,
    ``,
    `Catatan: Dokumen ini adalah ringkasan data simulasi untuk demonstrasi transparansi publik.`,
  ]
    .filter((line) => line !== undefined)
    .join("\n");

  const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${doc.projectCode.toLowerCase()}-${doc.docType.toLowerCase().replace(/\s+/g, "-")}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function ExpenditureDetailModal({
  record,
  onClose,
}: {
  record: BudgetExpenditureRecord | null;
  onClose: () => void;
}) {
  React.useEffect(() => {
    if (!record) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, record]);

  if (!record) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Rincian pengeluaran: ${record.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dark/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground">
              <Tag className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
              {record.categoryName}
            </span>
            <h3 className="font-heading text-base font-bold text-foreground sm:text-lg">
              {record.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup rincian pengeluaran"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="rounded-2xl bg-muted p-4">
            <p className="text-[11px] font-medium text-muted-foreground">Nominal Pengeluaran</p>
            <p className="mt-0.5 font-mono text-2xl font-bold text-foreground tabular-nums">
              {formatCurrencyFull(record.amount)}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <div className="flex items-center gap-2 rounded-xl border border-border p-3">
              <Calendar className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
              <div>
                <p className="text-[11px] text-muted-foreground">Tanggal Laporan</p>
                <p className="font-mono font-semibold text-foreground tabular-nums">
                  {formatDateId(record.date)}
                </p>
              </div>
            </div>

            {record.vendor && (
              <div className="flex items-center gap-2 rounded-xl border border-border p-3">
                <Building2 className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[11px] text-muted-foreground">Penyedia / Vendor</p>
                  <p className="truncate font-semibold text-foreground">{record.vendor}</p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-xs font-bold text-foreground">Tujuan &amp; Uraian</p>
            <p className="text-sm leading-relaxed text-muted-foreground">{record.description}</p>
          </div>

          {record.documentTitle && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/50 px-3.5 py-2.5 text-xs">
              <span className="flex min-w-0 items-center gap-2">
                <FileText className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
                <span className="truncate font-medium text-foreground">{record.documentTitle}</span>
              </span>
              <span className="shrink-0 rounded-full bg-card px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                {record.documentType ?? "Dokumen"}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function BudgetDocumentModal({
  documentItem,
  projectCode,
  onClose,
}: {
  documentItem: BudgetDocumentItem | null;
  projectCode: string;
  onClose: () => void;
}) {
  React.useEffect(() => {
    if (!documentItem) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [documentItem, onClose]);

  if (!documentItem) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau dokumen: ${documentItem.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dark/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div className="space-y-1">
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
              {documentItem.docType} · {documentItem.format} ({documentItem.sizeLabel})
            </span>
            <h3 className="font-heading text-base font-bold text-foreground">
              {documentItem.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau dokumen"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <p className="text-xs text-muted-foreground tabular-nums">
            Tanggal publikasi: <span className="font-semibold text-foreground">{formatDateId(documentItem.publishedAt)}</span>
          </p>
          <div className="rounded-2xl bg-muted p-4 text-sm leading-relaxed text-foreground">
            {documentItem.summary}
          </div>
          <p className="text-[11px] text-muted-foreground">
            Pratinjau ini menampilkan ringkasan data simulasi. Berkas PDF resmi instansi akan
            terhubung setelah integrasi penyimpanan dokumen.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border bg-muted/40 px-5 py-3">
          <Button
            type="button"
            variant="dark"
            size="sm"
            onClick={() =>
              downloadMockDocumentSummary({
                ...documentItem,
                projectCode,
              })
            }
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Unduh Ringkasan (.txt)</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
