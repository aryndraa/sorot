import type {
  LiveProjectMedia,
  LiveProjectRichMetadata,
} from "@/services/public/project-detail-supabase.service";

export interface ResolvedProjectDocument {
  id: string;
  title: string;
  docType: string;
  fileName: string;
  fileSizeLabel: string;
  publishedAt: string;
  summary: string;
  fileUrl?: string;
}

function getFileNameFromPath(path: string): string {
  const cleaned = path.split("?")[0]?.trim() ?? "";
  const parts = cleaned.split("/");
  return parts[parts.length - 1] || cleaned;
}

function isProposalEntry(text: string): boolean {
  return /proposal/i.test(text);
}

export function partitionProjectDocuments(
  richMetadata: LiveProjectRichMetadata | undefined,
  media: LiveProjectMedia[]
): {
  proposalDocuments: ResolvedProjectDocument[];
  supportingDocuments: ResolvedProjectDocument[];
} {
  const rawSupporting = richMetadata?.supportingDocuments ?? [];
  const documentMedia = media.filter((item) => !item.isImage);

  const normalizedSupporting: ResolvedProjectDocument[] = rawSupporting.map((doc) => {
    let resolvedUrl = doc.fileUrl?.trim() || undefined;
    if (!resolvedUrl) {
      const targetTitle = doc.title.trim().toLowerCase();
      const targetFile = doc.fileName.trim().toLowerCase();
      const matchedMedia = documentMedia.find((m) => {
        const mediaCaption = (m.caption ?? "").trim().toLowerCase();
        const mediaFile = getFileNameFromPath(m.filePath).toLowerCase();
        return (
          (targetTitle.length > 0 && mediaCaption === targetTitle) ||
          (targetFile.length > 0 && mediaFile === targetFile)
        );
      });
      if (matchedMedia?.url) {
        resolvedUrl = matchedMedia.url;
      }
    }

    return {
      id: doc.id,
      title: doc.title,
      docType: doc.docType || "Lainnya",
      fileName: doc.fileName,
      fileSizeLabel: doc.fileSizeLabel || "-",
      publishedAt: doc.publishedAt,
      summary: doc.summary,
      fileUrl: resolvedUrl,
    };
  });

  const knownTitles = new Set(
    normalizedSupporting.map((d) => d.title.trim().toLowerCase()).filter(Boolean)
  );
  const knownFiles = new Set(
    normalizedSupporting.map((d) => d.fileName.trim().toLowerCase()).filter(Boolean)
  );

  const extraMediaDocs: ResolvedProjectDocument[] = [];
  for (const item of documentMedia) {
    const caption = (item.caption ?? "").trim();
    const fileName = getFileNameFromPath(item.filePath);
    const isDuplicate =
      (caption && knownTitles.has(caption.toLowerCase())) ||
      (fileName && knownFiles.has(fileName.toLowerCase()));
    if (isDuplicate) continue;

    extraMediaDocs.push({
      id: `media-doc-${item.id}`,
      title: caption || fileName || "Dokumen Pendukung",
      docType: isProposalEntry(`${caption} ${fileName}`) ? "Proposal Proyek" : item.fileType || "Dokumen",
      fileName,
      fileSizeLabel: "-",
      publishedAt: item.createdAt,
      summary: "",
      fileUrl: item.url,
    });
  }

  const allDocs = [...normalizedSupporting, ...extraMediaDocs];
  const proposalDocuments: ResolvedProjectDocument[] = [];
  const supportingDocuments: ResolvedProjectDocument[] = [];

  for (const doc of allDocs) {
    if (isProposalEntry(`${doc.docType} ${doc.title} ${doc.fileName}`)) {
      proposalDocuments.push(doc);
    } else {
      supportingDocuments.push(doc);
    }
  }

  return {
    proposalDocuments,
    supportingDocuments,
  };
}

function buildDownloadUrl(rawUrl: string, fileName?: string): string {
  const trimmed = rawUrl.trim();
  if (/\.supabase\.co\/storage\/v1\/object\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const safeName = (fileName || getFileNameFromPath(parsed.pathname) || "dokumen.pdf").trim();
      parsed.searchParams.set("download", safeName);
      return parsed.toString();
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

export async function downloadProjectDocument(
  rawUrl: string,
  fileName?: string
): Promise<void> {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error("Tautan berkas dokumen tidak tersedia.");
  }

  const downloadName = (fileName || getFileNameFromPath(trimmed) || "dokumen.pdf").trim();
  const targetUrl = buildDownloadUrl(trimmed, downloadName);

  const triggerAnchorDownload = (href: string) => {
    const link = document.createElement("a");
    link.href = href;
    link.download = downloadName;
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  let response: Response;
  try {
    response = await fetch(targetUrl);
  } catch {
    // Fallback for cross-origin URLs without CORS headers
    triggerAnchorDownload(targetUrl);
    return;
  }

  if (!response.ok) {
    throw new Error("Berkas dokumen tidak ditemukan di penyimpanan atau belum tersedia.");
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  try {
    triggerAnchorDownload(objectUrl);
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }
}
