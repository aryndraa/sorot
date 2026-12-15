"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  Database,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  LogOut,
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
import { GovernmentSelect } from "@/components/government/government-select";
import { AgencyStatusBadge } from "@/components/shared/status-badge";
import { formatCurrencyCompact } from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import { resetGovernmentDemoData } from "@/services/government/government-demo.service";
import {
  getGovernmentAgencySkSignedUrl,
  signOutGovernmentSession,
  updateGovernmentAgencyProfileAsync,
} from "@/services/government/government.service";
import { notifyGovernment } from "@/services/government/government-toast";
import {
  refreshGovernmentStore,
  useGovernmentData,
} from "@/services/government/use-government-demo";

export function AgencyProfileView() {
  const router = useRouter();
  const { store, isLiveSupabase } = useGovernmentData();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isOpeningSk, setIsOpeningSk] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [shortName, setShortName] = useState("");
  const [agencyLevel, setAgencyLevel] = useState<"provinsi" | "kabupaten" | "kota">("provinsi");
  const [description, setDescription] = useState("");
  const [officerName, setOfficerName] = useState("");
  const [officerNip, setOfficerNip] = useState("");
  const [officerTitle, setOfficerTitle] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [serviceHours, setServiceHours] = useState("");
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
  const totalBudget = store.projects.reduce((acc, p) => acc + p.budgetCeiling, 0);

  const handleStartEdit = () => {
    setShortName(agency.shortName);
    setAgencyLevel(agency.agencyLevel ?? "provinsi");
    setDescription(agency.description ?? "");
    setOfficerName(agency.officerName);
    setOfficerNip(agency.officerNip ?? "");
    setOfficerTitle(agency.officerTitle);
    setPhone(agency.phone);
    setWebsite(agency.website ?? "");
    setServiceHours(agency.serviceHours ?? "Senin – Jumat, 08.00 – 16.00 WITA");
    setAddress(agency.address);
    setStatusMessage(null);
    setIsEditing(true);
  };

  const handleOpenSk = async () => {
    setIsOpeningSk(true);
    try {
      const signedUrl = await getGovernmentAgencySkSignedUrl(agency.verificationDocument);
      if (!signedUrl) {
        notifyGovernment({
          type: "warning",
          title: "Dokumen SK belum tersedia",
          description: "Berkas SK belum diunggah ke penyimpanan privat agency-docs.",
        });
        return;
      }
      window.open(signedUrl, "_blank", "noopener,noreferrer");
    } finally {
      setIsOpeningSk(false);
    }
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
        shortName,
        agencyLevel,
        description,
        officerName,
        officerNip,
        officerTitle,
        phone,
        website,
        serviceHours,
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
        text: "Profil lengkap instansi berhasil diperbarui di database.",
      });
      notifyGovernment({
        type: "success",
        title: "Profil instansi diperbarui",
        description: `Data ${shortName.trim() || agency.name} berhasil disimpan.`,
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
            Identitas OPD, data Pejabat Pembuat Komitmen (PPK), dokumen SK, dan ringkasan portofolio.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isLiveSupabase && !isEditing && agency.status === "verified" && (
            <Button type="button" variant="dark" size="sm" onClick={handleStartEdit}>
              <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Ubah Profil Instansi</span>
            </Button>
          )}

          {agency.verificationDocument && isLiveSupabase && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isOpeningSk}
              onClick={() => void handleOpenSk()}
            >
              {isOpeningSk ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
              ) : (
                <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>{isOpeningSk ? "Membuka SK..." : "Lihat Dokumen SK"}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Portfolio Mini KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-medium text-zinc-600">Total Paket Proyek</p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-foreground">
            {store.projects.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-medium text-zinc-600">Total Pagu Dikelola</p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-foreground">
            {formatCurrencyCompact(totalBudget)}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-medium text-zinc-600">Laporan & Masukan Warga</p>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-foreground">
            {store.reports.length} / {store.feedbacks.length}
          </p>
        </div>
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
              <p className="mt-0.5 text-xs font-medium text-zinc-600">
                {agency.shortName} · Tingkat{" "}
                <span className="capitalize">{agency.agencyLevel ?? "provinsi"}</span>
                {agency.regionName ? ` · ${agency.regionName}` : ""} · Terverifikasi sejak{" "}
                {formatDateId(agency.verifiedAt)}
              </p>
            </div>
          </div>

          <AgencyStatusBadge status={agency.status} />
        </div>

        {isEditing ? (
          <form onSubmit={(e) => void handleSave(e)} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">
                  Nama Singkat OPD
                </label>
                <Input
                  value={shortName}
                  onChange={(e) => setShortName(e.target.value)}
                  placeholder="Contoh: PUPR Bali"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">
                  Tingkat Instansi
                </label>
                <GovernmentSelect
                  value={agencyLevel}
                  onChange={(value) =>
                    setAgencyLevel(value as "provinsi" | "kabupaten" | "kota")
                  }
                  ariaLabel="Tingkat Instansi"
                  className="w-full"
                  options={[
                    { value: "provinsi", label: "Provinsi" },
                    { value: "kabupaten", label: "Kabupaten" },
                    { value: "kota", label: "Kota" },
                  ]}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">
                  Nama Pejabat PPK
                </label>
                <Input
                  value={officerName}
                  onChange={(e) => setOfficerName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">NIP Pejabat</label>
                <Input
                  value={officerNip}
                  onChange={(e) => setOfficerNip(e.target.value)}
                  placeholder="19750412 200112 1 003"
                  className="tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">
                  Jabatan Pejabat
                </label>
                <Input value={officerTitle} onChange={(e) => setOfficerTitle(e.target.value)} />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">
                  Telepon Kantor
                </label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">
                  Website Resmi
                </label>
                <Input
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://pupr.baliprov.go.id"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">Jam Layanan</label>
                <Input value={serviceHours} onChange={(e) => setServiceHours(e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-foreground">
                  Alamat Kantor
                </label>
                <Input value={address} onChange={(e) => setAddress(e.target.value)} required />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-foreground">
                  Deskripsi Tugas Pokok
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground focus:border-foreground focus:outline-none"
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
                <dt className="text-xs font-medium text-zinc-600">Pejabat Penanggung Jawab (PPK)</dt>
                <dd className="mt-0.5 font-bold text-foreground">{agency.officerName}</dd>
                <dd className="text-xs font-medium text-zinc-600">{agency.officerTitle}</dd>
                {agency.officerNip && (
                  <dd className="mt-0.5 font-mono text-[11px] tabular-nums text-zinc-500">
                    NIP: {agency.officerNip}
                  </dd>
                )}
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
                <dd className="mt-0.5 font-bold tabular-nums text-foreground">{agency.phone}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" strokeWidth={1.75} />
              <div>
                <dt className="text-xs font-medium text-zinc-600">Jam Layanan</dt>
                <dd className="mt-0.5 font-bold text-foreground">
                  {agency.serviceHours || "Senin – Jumat, 08.00 – 16.00 WITA"}
                </dd>
              </div>
            </div>

            {agency.website && (
              <div className="flex items-start gap-3">
                <Globe className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" strokeWidth={1.75} />
                <div>
                  <dt className="text-xs font-medium text-zinc-600">Website Resmi</dt>
                  <dd className="mt-0.5">
                    <a
                      href={agency.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
                    >
                      {agency.website}
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </a>
                  </dd>
                </div>
              </div>
            )}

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

      {!isLiveSupabase && (
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-secondary/45 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-zinc-600" strokeWidth={1.75} />
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Pengaturan Mode Cadangan Lokal
              </h2>
              <p className="mt-0.5 text-xs font-medium text-zinc-600">
                Kembalikan seluruh proyek, riwayat progres, anggaran, dan laporan cadangan lokal ke data awal Provinsi Bali.
              </p>
            </div>
          </div>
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
        </section>
      )}

      {/* Aksi Akun (Logout) */}
      <section
        aria-label="Aksi akun"
        className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6"
      >
        <div className="space-y-1">
          <h2 className="text-base font-bold text-foreground">Aksi Akun</h2>
          <p className="text-xs font-medium text-zinc-600">
            Keluar dari sesi Panel Instansi pada perangkat ini.
          </p>
          {logoutError && (
            <p role="alert" className="pt-1 text-xs font-medium text-primary">
              {logoutError}
            </p>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="default"
          disabled={isSigningOut}
          onClick={async () => {
            setLogoutError(null);
            setIsSigningOut(true);
            try {
              await signOutGovernmentSession();
              router.push("/login");
              router.refresh();
            } catch {
              setLogoutError("Gagal keluar dari sesi. Silakan coba lagi.");
              setIsSigningOut(false);
            }
          }}
          className="shrink-0 self-start text-primary hover:border-primary/40 hover:bg-red-50 hover:text-primary sm:self-auto"
        >
          {isSigningOut ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Keluar...</span>
            </>
          ) : (
            <>
              <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Keluar</span>
            </>
          )}
        </Button>
      </section>
    </div>
  );
}
