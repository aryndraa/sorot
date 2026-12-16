"use client";

import * as React from "react";
import { AlertCircle, Download, FileText, FolderOpen, Loader2, RotateCcw } from "lucide-react";
import { formatDateId } from "@/lib/helpers/format-date";
import { Button } from "@/components/ui/button";
import {
  downloadProjectDocument,
  type ResolvedProjectDocument,
} from "@/components/public/projects/documents/project-documents-helper";

interface ProjectDocumentsSectionProps {
  projectCode: string;
  documents: ResolvedProjectDocument[];
  partialMediaError: boolean;
  onRetry: () => void;
}

export function ProjectDocumentsSection({
  projectCode,
  documents,
  partialMediaError,
  onRetry,
}: ProjectDocumentsSectionProps) {
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);
  const [downloadError, setDownloadError] = React.useState<string | null>(null);

  const handleDownload = async (doc: ResolvedProjectDocument) => {
    if (!doc.fileUrl || downloadingId) return;
    setDownloadError(null);
    setDownloadingId(doc.id);
    try {
      await downloadProjectDocument(doc.fileUrl, doc.fileName || doc.title);
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? err.message
          : "Gagal mengunduh dokumen pendukung. Silakan coba kembali."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <section aria-label="Dokumen pendukung proyek" className="space-y-4">
      <div className="space-y-1">
        <h2 className="font-heading text-lg font-bold text-foreground">Dokumen Pendukung</h2>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Dokumen kontrak, DED, adendum, dan berkas pendukung resmi untuk proyek{" "}
          <span className="font-mono font-semibold text-foreground">{projectCode}</span>. Dokumen
          proposal proyek tersedia pada bagian Deskripsi Proyek.
        </p>
      </div>

      {downloadError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50/70 px-4 py-3 text-xs text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
          <span className="font-medium">{downloadError}</span>
        </div>
      )}

      {partialMediaError && documents.length === 0 ? (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/70 px-4 py-3.5 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-2.5 text-xs text-red-800">
            <AlertCircle
              className="h-4 w-4 shrink-0 text-primary"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="font-medium">
              Gagal memuat daftar dokumen pendukung proyek dari database.
            </span>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onRetry} className="shrink-0">
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Coba Muat Ulang</span>
          </Button>
        </div>
      ) : documents.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-10 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-muted-foreground shadow-xs">
            <FolderOpen className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          </span>
          <p className="text-sm font-semibold text-foreground">
            Belum ada dokumen pendukung yang diunggah
          </p>
          <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
            Dokumen kontrak, DED, atau berkas pendukung lainnya belum tersedia di database untuk
            proyek ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {documents.map((doc) => {
            const metaParts = [
              doc.fileName || null,
              doc.fileSizeLabel && doc.fileSizeLabel !== "-" ? doc.fileSizeLabel : null,
              doc.publishedAt ? formatDateId(doc.publishedAt) : null,
            ].filter(Boolean);

            return (
              <article
                key={doc.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/50 text-primary">
                    <FileText className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold leading-snug text-foreground">
                        {doc.title}
                      </h3>
                      <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                        {doc.docType}
                      </span>
                    </div>

                    {metaParts.length > 0 && (
                      <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        {metaParts.join(" · ")}
                      </p>
                    )}

                    {doc.summary && (
                      <p className="text-xs leading-relaxed text-muted-foreground">{doc.summary}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end border-t border-border/70 pt-3">
                  {doc.fileUrl ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={downloadingId === doc.id}
                      onClick={() => void handleDownload(doc)}
                    >
                      {downloadingId === doc.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                      ) : (
                        <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      )}
                      <span>{downloadingId === doc.id ? "Mengunduh..." : "Unduh Dokumen"}</span>
                    </Button>
                  ) : (
                    <span className="text-[11px] font-medium text-muted-foreground">
                      Tautan berkas belum tersedia
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
