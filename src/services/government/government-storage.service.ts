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
  if (file.size > MAX_UPLOAD_BYTES) {
    return { error: "Ukuran berkas melebihi batas maksimal 5 MB." };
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
      contentType: file.type || undefined,
    });

  if (uploadError) {
    return { error: `Gagal mengunggah berkas ke penyimpanan: ${uploadError.message}` };
  }

  const { data: publicUrlData } = supabase.storage
    .from("project-media")
    .getPublicUrl(storagePath);

  if (!publicUrlData?.publicUrl) {
    return { error: "Berkas terunggah, namun gagal membentuk URL publik." };
  }

  return {
    data: {
      storagePath,
      publicUrl: publicUrlData.publicUrl,
      fileName: file.name,
      fileSizeLabel: formatFileSizeLabel(file.size),
      mimeType: file.type || "application/octet-stream",
    },
  };
}
