import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { triggerClientCacheInvalidation } from "@/lib/cache/client-revalidate";

function sanitizeStorageFileName(fileName: string): string {
  const cleaned = fileName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-");
  return cleaned || "evidence.jpg";
}

export interface SubmitUserReportInput {
  projectId: string;
  title: string;
  category: string;
  location: string;
  latitude?: number | null;
  longitude?: number | null;
  description: string;
  photoFile?: File | null;
}

export type SubmitUserReportResult =
  | { ok: true; reportId: string }
  | { ok: false; errorMessage: string; isUnauthenticated?: boolean };

/**
 * Submits a citizen report directly to `public.reports` (and optional photo to
 * `report-media` Storage + `public.report_media`) under authenticated Supabase RLS.
 */
export async function submitUserReportToSupabase(
  input: SubmitUserReportInput
): Promise<SubmitUserReportResult> {
  try {
    const supabase = createSupabaseBrowserClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return {
        ok: false,
        isUnauthenticated: true,
        errorMessage:
          "Sesi login Anda telah berakhir. Silakan masuk kembali untuk mengirim laporan.",
      };
    }

    // Reject reports targeting projects that are still in the planning stage.
    const { data: targetProject, error: targetProjectError } = await supabase
      .from("projects")
      .select("id, status, is_planned")
      .eq("id", input.projectId)
      .maybeSingle();

    if (targetProjectError || !targetProject) {
      return {
        ok: false,
        errorMessage:
          "Proyek yang dipilih tidak ditemukan. Silakan pilih proyek aktif lain.",
      };
    }

    if (targetProject.is_planned || targetProject.status === "planned") {
      return {
        ok: false,
        errorMessage:
          "Proyek yang masih dalam tahap perencanaan tidak dapat dilaporkan. Silakan sampaikan masukan melalui fitur Berikan Masukan.",
      };
    }

    const hasValidCoords =
      typeof input.latitude === "number" &&
      typeof input.longitude === "number" &&
      Number.isFinite(input.latitude) &&
      Number.isFinite(input.longitude) &&
      !(input.latitude === 0 && input.longitude === 0) &&
      input.latitude >= -90 &&
      input.latitude <= 90 &&
      input.longitude >= -180 &&
      input.longitude <= 180;

    if (!hasValidCoords) {
      return {
        ok: false,
        errorMessage:
          "Koordinat lokasi masalah belum valid. Pilih proyek dengan koordinat atau tentukan titik pada peta.",
      };
    }

    let uploadedPath: string | null = null;

    if (input.photoFile) {
      const safeName = sanitizeStorageFileName(input.photoFile.name);
      const storagePath = `${user.id}/${crypto.randomUUID()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("report-media")
        .upload(storagePath, input.photoFile, {
          contentType: input.photoFile.type || "image/jpeg",
          upsert: false,
        });

      if (uploadError) {
        console.error("[CreateReport] Storage upload failed:", uploadError.message);
        const isRlsDenied = uploadError.message.toLowerCase().includes("row-level security");
        return {
          ok: false,
          errorMessage: isRlsDenied
            ? "Akun Anda belum memiliki izin mengunggah foto bukti laporan."
            : "Gagal mengunggah foto bukti ke penyimpanan. Silakan coba lagi atau kirim tanpa foto.",
        };
      }

      uploadedPath = storagePath;
    }

    const { data: insertedReport, error: insertError } = await supabase
      .from("reports")
      .insert({
        project_id: input.projectId,
        user_id: user.id,
        title: input.title,
        description: input.description,
        location: input.location,
        latitude: typeof input.latitude === "number" ? input.latitude : null,
        longitude: typeof input.longitude === "number" ? input.longitude : null,
        category: input.category,
        status: "received",
        moderation_status: "pending",
      })
      .select("id")
      .single();

    if (insertError || !insertedReport) {
      console.error("[CreateReport] Insert into public.reports failed:", insertError?.message);
      if (uploadedPath) {
        await supabase.storage.from("report-media").remove([uploadedPath]);
      }
      const isRlsDenied = insertError?.message.toLowerCase().includes("row-level security");
      return {
        ok: false,
        errorMessage: isRlsDenied
          ? "Laporan hanya dapat dikirim oleh akun warga aktif yang terverifikasi."
          : "Gagal menyimpan laporan ke database. Data formulir Anda tetap dipertahankan.",
      };
    }

    if (uploadedPath) {
      const { error: mediaError } = await supabase.from("report_media").insert({
        report_id: insertedReport.id,
        file_path: uploadedPath,
      });

      if (mediaError) {
        console.error("[CreateReport] Insert into public.report_media failed:", mediaError.message);
        return {
          ok: false,
          errorMessage:
            "Laporan tersimpan, namun referensi foto bukti gagal dicatat. Silakan periksa di Laporan Saya.",
        };
      }
    }

    void triggerClientCacheInvalidation({ event: "report_mutation" });
    return { ok: true, reportId: insertedReport.id };
  } catch (err) {
    console.error("[CreateReport] Unexpected error:", err);
    return {
      ok: false,
      errorMessage: "Terjadi gangguan koneksi saat mengirim laporan. Silakan coba kembali.",
    };
  }
}
