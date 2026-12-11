"use client";

import { useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Database,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  RotateCcw,
  Save,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateId } from "@/lib/helpers/format-date";
import { resetGovernmentDemoData } from "@/services/government/government-demo.service";
import { updateGovernmentAgencyProfileAsync } from "@/services/government/government.service";
import { notifyGovernment } from "@/services/government/government-toast";
import {
  refreshGovernmentStore,
  useGovernmentData,
} from "@/services/government/use-government-demo";

export function AgencyProfileView() {
  const { store, isLiveSupabase } = useGovernmentData();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [officerName, setOfficerName] = useState("");
  const [officerTitle, setOfficerTitle] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  if (!store) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  const { agency } = store;

  const handleStartEdit = () => {
    setOfficerName(agency.officerName);
    setOfficerTitle(agency.officerTitle);
    setPhone(agency.phone);
    setAddress(agency.address);
    setStatusMessage(null);
    setIsEditing(true);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!officerName.trim() || !address.trim()) {
      setStatusMessage({
        type: "error",
        text: "Nama pejabat pengelola dan alamat kantor wajib diisi.",
      });
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);

    try {
      const result = await updateGovernmentAgencyProfileAsync({
        officerName,
        officerTitle,
        phone,
        address,
      });

      if (result.error) {
        setStatusMessage({ type: "error", text: result.error });
        notifyGovernment({
          type: "error",
          title: "Gagal memperbarui profil instansi",
          description: result.error,
        });
        return;
      }

      await refreshGovernmentStore();
      setIsEditing(false);
      setStatusMessage({
        type: "success",
        text: "Profil kontak dan pejabat instansi berhasil diperbarui di database.",
      });
      notifyGovernment({
        type: "success",
        title: "Profil instansi diperbarui",
        description: `Data pejabat ${officerName.trim()} dan kontak kantor berhasil disimpan.`,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Profil Instansi Pemerintah
          </h1>
          <p className="mt-1.5 text-sm font-medium text-zinc-600">
            Identitas instansi terverifikasi dan pejabat penanggung jawab pembaruan data proyek.
          </p>
        </div>

        {isLiveSupabase && !isEditing && (
          <Button type="button" variant="outline" onClick={handleStartEdit}>
            <Pencil className="h-4 w-4" strokeWidth={1.75} />
            Ubah Kontak & Pejabat
          </Button>
        )}
      </div>

      {statusMessage && (
        <div
          role={statusMessage.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium ${
            statusMessage.type === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {statusMessage.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
          <div className="flex items-start gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-foreground text-background">
              <Building2 className="h-6 w-6" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-xl font-bold text-foreground">{agency.name}</h2>
              <p className="mt-0.5 text-sm font-medium text-zinc-600">
                Terverifikasi sejak {formatDateId(agency.verifiedAt)}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <BadgeCheck className="h-4 w-4" strokeWidth={1.75} />
            Instansi Terverifikasi
          </span>
        </div>

        {isEditing ? (
          <form onSubmit={(e) => void handleSave(e)} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">
                  Nama Pejabat Pengelola Akun
                </label>
                <Input
                  value={officerName}
                  onChange={(e) => setOfficerName(e.target.value)}
                  placeholder="Contoh: Ir. I Wayan Sudarma, M.T."
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">
                  Jabatan Pejabat
                </label>
                <Input
                  value={officerTitle}
                  onChange={(e) => setOfficerTitle(e.target.value)}
                  placeholder="Contoh: Pejabat Pembuat Komitmen (PPK)"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">
                  Telepon Kantor
                </label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(0361) 222-883"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">
                  Alamat Kantor
                </label>
                <Input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Jl. Beliton No. 2, Kota Denpasar, Bali"
                  required
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                disabled={isSaving}
                onClick={() => setIsEditing(false)}
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
                Batal
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                ) : (
                  <Save className="h-4 w-4" strokeWidth={1.75} />
                )}
                {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            </div>
          </form>
        ) : (
          <dl className="mt-5 grid grid-cols-1 gap-5 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" strokeWidth={1.75} />
              <div>
                <dt className="text-xs font-medium text-zinc-600">Pejabat Pengelola Akun</dt>
                <dd className="mt-0.5 font-bold text-foreground">{agency.officerName}</dd>
                <dd className="text-xs font-medium text-zinc-600">{agency.officerTitle}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" strokeWidth={1.75} />
              <div>
                <dt className="text-xs font-medium text-zinc-600">Email Resmi Instansi</dt>
                <dd className="mt-0.5 font-bold text-foreground">{agency.email}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" strokeWidth={1.75} />
              <div>
                <dt className="text-xs font-medium text-zinc-600">Telepon Kantor</dt>
                <dd className="mt-0.5 font-bold text-foreground tabular-nums">{agency.phone}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" strokeWidth={1.75} />
              <div>
                <dt className="text-xs font-medium text-zinc-600">Alamat Kantor</dt>
                <dd className="mt-0.5 font-bold text-foreground">{agency.address}</dd>
              </div>
            </div>
          </dl>
        )}
      </section>

      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-secondary/45 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Database className="mt-0.5 h-4 w-4 shrink-0 text-zinc-600" strokeWidth={1.75} />
          <div>
            <h2 className="text-sm font-bold text-foreground">
              {isLiveSupabase ? "Status Penyimpanan Database" : "Pengaturan Mode Cadangan Lokal"}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-zinc-600">
              {isLiveSupabase
                ? "Akun instansi terhubung langsung ke Supabase PostgreSQL dengan isolasi Row Level Security (RLS)."
                : "Kembalikan seluruh proyek, riwayat progres, anggaran, dan laporan cadangan lokal ke data awal Provinsi Bali."}
            </p>
          </div>
        </div>
        {!isLiveSupabase && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              resetGovernmentDemoData();
              notifyGovernment({
                type: "info",
                title: "Data lokal direset",
                description: "Seluruh data cadangan lokal dikembalikan ke kondisi awal.",
              });
            }}
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            Reset Data Lokal
          </Button>
        )}
      </section>
    </div>
  );
}
