import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AgencyApplicationForm } from "@/components/auth/agency-application-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ajukan Verifikasi Instansi — SOROT",
  description:
    "Formulir pengajuan verifikasi akun instansi pemerintah (OPD) di lingkungan Provinsi Bali.",
};

export default async function RegisterAgencyPage() {
  let regions: Array<{ id: string; name: string; type: string }> = [];
  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from("regions")
      .select("id, name, type")
      .in("type", ["province", "regency", "city"])
      .order("code", { ascending: true });
    regions = data ?? [];
  } catch {
    regions = [];
  }

  return <AgencyApplicationForm regions={regions} />;
}
