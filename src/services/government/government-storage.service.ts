"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export type GovernmentStorageSubfolder = "covers" | "documents" | "progress" | "budget";

export interface UploadedProjectFileResult {
  storagePath: string;
  publicUrl: string;
  fileName: string;
  fileSizeLabel: string;
  mimeType: string;
}

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_DOCUMENT_MIME_TYPES = new Set(["application/pdf"]);

function resolveValidatedMimeType(
  file: File,
  subfolder: GovernmentStorageSubfolder
): { mimeType?: string; error?: string } {
  const rawType = file.type.trim().toLowerCase();
  const lowerName = file.name.trim().toLowerCase();

  if (subfolder === "covers") {
    if (ALLOWED_IMAGE_MIME_TYPES.has(rawType)) return { mimeType: rawType };
    if (!rawType && /\.(jpe?g|png|webp)$/i.test(lowerName)) {
      const inferred = lowerName.endsWith(".png")
        ? "image/png"
        : lowerName.endsWith(".webp")
          ? "image/webp"
          : "image/jpeg";
      return { mimeType: inferred };
    }
    return { error: "Foto sampul wajib berformat JPG, PNG, atau WebP." };
  }

  if (subfolder === "documents" || subfolder === "budget") {
    if (ALLOWED_DOCUMENT_MIME_TYPES.has(rawType) || (!rawType && lowerName.endsWith(".pdf"))) {
      return { mimeType: "application/pdf" };
    }
    return {
      error: "Dokumen wajib berformat PDF sesuai kebijakan bucket penyimpanan proyek.",
    };
  }

  // subfolder === "progress" (supports both images and PDF documents)
  if (ALLOWED_IMAGE_MIME_TYPES.has(rawType) || ALLOWED_DOCUMENT_MIME_TYPES.has(rawType)) {
    return { mimeType: rawType };
  }
  if (!rawType && lowerName.endsWith(".pdf")) {
    return { mimeType: "application/pdf" };
  }
  if (!rawType && /\.(jpe?g|png|webp)$/i.test(lowerName)) {
    const inferred = lowerName.endsWith(".png")
      ? "image/png"
      : lowerName.endsWith(".webp")
        ? "image/webp"
        : "image/jpeg";
    return { mimeType: inferred };
  }
  return {
    error: "Berkas progres hanya mendukung gambar (JPG, PNG, WebP) atau dokumen PDF.",
  };
}

function formatFileSizeLabel(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

function sanitizeFileName(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-");
  return cleaned || "berkas";
}

/**
 * Mengunggah berkas asli (gambar/PDF <= 5 MB) ke bucket `project-media`
 * dengan prefix folder wajib `${agencyId}/${subfolder}/...` sesuai policy RLS
 * `project_media_storage_gov_insert`.
 */
export async function uploadGovernmentProjectFile(
  file: File,
  subfolder: GovernmentStorageSubfolder
): Promise<{ data?: UploadedProjectFileResult; error?: string }> {
  if (file.size <= 0) {
    return { error: "Berkas kosong dan tidak dapat diunggah." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { error: "Ukuran berkas melebihi batas maksimal 5 MB." };
  }

  const validatedMime = resolveValidatedMimeType(file, subfolder);
  if (validatedMime.error || !validatedMime.mimeType) {
    return { error: validatedMime.error ?? "Format berkas tidak didukung." };
  }

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Sesi petugas instansi tidak aktif. Silakan masuk kembali." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("agency_id, role, status")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || profile.role !== "government" || !profile.agency_id) {
    return { error: "Akun tidak terhubung ke instansi pemerintah yang terverifikasi." };
  }

  const safeName = sanitizeFileName(file.name);
  const storagePath = `${profile.agency_id}/${subfolder}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from("project-media")
    .upload(storagePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: validatedMime.mimeType,
    });

  if (uploadError) {
    return { error: `Gagal mengunggah berkas ke penyimpanan: ${uploadError.message}` };
  }

  const { data: publicUrlData } = supabase.storage
    .from("project-media")
    .getPublicUrl(storagePath);

  if (!publicUrlData?.publicUrl) {
    await supabase.storage.from("project-media").remove([storagePath]);
    return { error: "Berkas terunggah, namun gagal membentuk URL publik." };
  }

  return {
    data: {
      storagePath,
      publicUrl: publicUrlData.publicUrl,
      fileName: file.name,
      fileSizeLabel: formatFileSizeLabel(file.size),
      mimeType: validatedMime.mimeType,
    },
  };
}

/**
 * Menghapus berkas di bucket `project-media` milik instansi aktif (misal saat
 * membatalkan unggahan atau membersihkan berkas yatim ketika simpan DB gagal).
 */
export async function deleteGovernmentProjectFiles(
  storagePaths: string[]
): Promise<{ error?: string }> {
  const uniquePaths = Array.from(
    new Set(storagePaths.map((p) => p.trim()).filter(Boolean))
  );
  if (uniquePaths.length === 0) return {};

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Sesi petugas instansi tidak aktif." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("agency_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.agency_id || profile.role !== "government") {
    return { error: "Akun instansi tidak terverifikasi." };
  }

  const allowedPrefix = `${profile.agency_id}/`;
  const scopedPaths = uniquePaths.filter((path) => path.startsWith(allowedPrefix));
  if (scopedPaths.length === 0) return {};

  const { error } = await supabase.storage.from("project-media").remove(scopedPaths);
  if (error) {
    return { error: `Gagal menghapus berkas dari penyimpanan: ${error.message}` };
  }
  return {};
}

/**
 * Mengunggah foto bukti tindak lanjut laporan oleh instansi ke bucket `report-media`
 * dengan prefix `${agencyId}/responses/...` sesuai policy RLS `report_media_storage_gov_insert`.
 */
export async function uploadGovernmentReportResponseImage(
  file: File
): Promise<{ data?: UploadedProjectFileResult; error?: string }> {
  if (file.size <= 0) {
    return { error: "Berkas gambar kosong dan tidak dapat diunggah." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { error: "Ukuran gambar melebihi batas maksimal 5 MB." };
  }

  const validatedMime = resolveValidatedMimeType(file, "covers");
  if (validatedMime.error || !validatedMime.mimeType) {
    return { error: "Foto tanggapan wajib berformat JPG, PNG, atau WebP." };
  }

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Sesi petugas instansi tidak aktif. Silakan masuk kembali." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("agency_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || profile.role !== "government" || !profile.agency_id) {
    return { error: "Akun tidak terhubung ke instansi pemerintah yang terverifikasi." };
  }

  const safeName = sanitizeFileName(file.name);
  const storagePath = `${profile.agency_id}/responses/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from("report-media")
    .upload(storagePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: validatedMime.mimeType,
    });

  if (uploadError) {
    return { error: `Gagal mengunggah foto tanggapan: ${uploadError.message}` };
  }

  const { data: publicUrlData } = supabase.storage
    .from("report-media")
    .getPublicUrl(storagePath);

  if (!publicUrlData?.publicUrl) {
    await supabase.storage.from("report-media").remove([storagePath]);
    return { error: "Foto terunggah, namun gagal membentuk URL publik." };
  }

  return {
    data: {
      storagePath,
      publicUrl: publicUrlData.publicUrl,
      fileName: file.name,
      fileSizeLabel: formatFileSizeLabel(file.size),
      mimeType: validatedMime.mimeType,
    },
  };
}

export async function deleteGovernmentReportMediaFiles(
  storagePaths: string[]
): Promise<{ error?: string }> {
  const uniquePaths = Array.from(
    new Set(storagePaths.map((p) => p.trim()).filter(Boolean))
  );
  if (uniquePaths.length === 0) return {};

  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sesi petugas instansi tidak aktif." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("agency_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.agency_id || profile.role !== "government") {
    return { error: "Akun instansi tidak terverifikasi." };
  }

  const allowedPrefix = `${profile.agency_id}/`;
  const scopedPaths = uniquePaths.filter((path) => path.startsWith(allowedPrefix));
  if (scopedPaths.length === 0) return {};

  const { error } = await supabase.storage.from("report-media").remove(scopedPaths);
  if (error) {
    return { error: `Gagal menghapus foto tanggapan: ${error.message}` };
  }
  return {};
}
