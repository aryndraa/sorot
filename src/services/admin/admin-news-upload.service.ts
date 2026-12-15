"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadNewsImageToBucket(file: File): Promise<{
  publicUrl?: string;
  error?: string;
}> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { error: "Format gambar harus JPG, PNG, atau WebP." };
  }
  if (file.size > MAX_SIZE_BYTES) {
    return { error: "Ukuran gambar maksimal 5 MB." };
  }

  const supabase = createSupabaseBrowserClient();
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
  const filePath = `covers/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  const { error: uploadError } = await supabase.storage
    .from("news-media")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    return {
      error: `Gagal mengunggah gambar: ${uploadError.message}`,
    };
  }

  const { data } = supabase.storage.from("news-media").getPublicUrl(filePath);
  if (!data?.publicUrl) {
    return { error: "Gagal mendapatkan URL publik gambar." };
  }

  return { publicUrl: data.publicUrl };
}
