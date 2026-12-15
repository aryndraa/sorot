"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Upload,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface AgencyRegionOption {
  id: string;
  name: string;
  type: string;
}

interface ExistingApplication {
  id: string;
  name: string;
  status: string;
  rejectionReason: string | null;
  createdAt: string;
}

const MAX_SK_BYTES = 5 * 1024 * 1024;
const ALLOWED_SK_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

function sanitizeName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-");
}

export function AgencyApplicationForm({
  regions,
}: {
  regions: AgencyRegionOption[];
}) {
  const [activeUser, setActiveUser] = useState<{ id: string; email: string } | null>(null);
  const [existingApp, setExistingApp] = useState<ExistingApplication | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  // Account fields (when unauthenticated)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // OPD fields
  const [name, setName] = useState("");
  const [shortName, setShortName] = useState("");
  const [agencyLevel, setAgencyLevel] = useState<"provinsi" | "kabupaten" | "kota">("provinsi");
  const [regionId, setRegionId] = useState(regions[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [officerName, setOfficerName] = useState("");
  const [officerNip, setOfficerNip] = useState("");
  const [officerTitle, setOfficerTitle] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [serviceHours, setServiceHours] = useState("Senin – Jumat, 08.00 – 16.00 WITA");
  const [address, setAddress] = useState("");
  const [skFile, setSkFile] = useState<File | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedAgencyName, setSubmittedAgencyName] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function checkAuth() {
      try {
        const supabase = createSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!mounted) return;
        if (user) {
          setActiveUser({ id: user.id, email: user.email ?? "" });
          setEmail(user.email ?? "");

          const { data: app } = await supabase
            .from("agencies")
            .select("id, name, status, rejection_reason, created_at")
            .eq("applicant_user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

          if (mounted && app) {
            setExistingApp({
              id: app.id,
              name: app.name,
              status: app.status,
              rejectionReason: app.rejection_reason,
              createdAt: app.created_at,
            });
          }
        }
      } finally {
        if (mounted) setIsCheckingSession(false);
      }
    }
    void checkAuth();
    return () => {
      mounted = false;
    };
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage(null);
    const file = event.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_SK_TYPES.includes(file.type)) {
      setErrorMessage("Dokumen SK harus berformat PDF, JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > MAX_SK_BYTES) {
      setErrorMessage("Ukuran dokumen SK maksimal 5 MB.");
      return;
    }
    setSkFile(file);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    if (name.trim().length < 4 || officerName.trim().length < 3 || address.trim().length < 6) {
      setErrorMessage("Lengkapi nama instansi, nama PPK, dan alamat kantor dengan benar.");
      return;
    }
    if (!skFile) {
      setErrorMessage("Dokumen SK Penunjukan (PDF/Gambar) wajib diunggah.");
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      let userId = activeUser?.id ?? null;
      let agencyEmail = activeUser?.email || email.trim();

      if (!userId) {
        if (!agencyEmail.includes("@")) {
          setErrorMessage("Masukkan email kedinasan yang valid.");
          return;
        }
        if (password.length < 8) {
          setErrorMessage("Kata sandi minimal 8 karakter.");
          return;
        }
        if (password !== confirmPassword) {
          setErrorMessage("Konfirmasi kata sandi tidak cocok.");
          return;
        }

        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: agencyEmail,
          password,
          options: {
            data: { full_name: officerName.trim() },
          },
        });

        if (signUpError || !signUpData.user) {
          setErrorMessage(
            signUpError?.message || "Gagal membuat akun pengaju. Periksa kembali email Anda."
          );
          return;
        }

        if (!signUpData.session) {
          setErrorMessage(
            "Akun berhasil dibuat, namun memerlukan konfirmasi email terlebih dahulu. Silakan konfirmasi email lalu masuk kembali untuk melanjutkan pengajuan."
          );
          return;
        }

        userId = signUpData.user.id;
        agencyEmail = signUpData.user.email ?? agencyEmail;
      }

      const storagePath = `${userId}/sk-${Date.now()}-${sanitizeName(skFile.name)}`;
      const { error: uploadError } = await supabase.storage
        .from("agency-docs")
        .upload(storagePath, skFile, {
          cacheControl: "3600",
          upsert: false,
          contentType: skFile.type,
        });

      if (uploadError) {
        setErrorMessage(`Gagal mengunggah dokumen SK: ${uploadError.message}`);
        return;
      }

      const { error: insertError } = await supabase.from("agencies").insert({
        name: name.trim(),
        short_name: shortName.trim() || name.trim(),
        email: agencyEmail,
        status: "pending",
        agency_level: agencyLevel,
        region_id: regionId || null,
        description: description.trim(),
        officer_name: officerName.trim(),
        officer_nip: officerNip.trim(),
        officer_title: officerTitle.trim() || "Pejabat Pembuat Komitmen (PPK)",
        phone: phone.trim(),
        website: website.trim(),
        service_hours: serviceHours.trim() || "Senin – Jumat, 08.00 – 16.00 WITA",
        address: address.trim(),
        verification_document: storagePath,
        applicant_user_id: userId,
      });

      if (insertError) {
        setErrorMessage(
          insertError.code === "23505"
            ? "Email instansi tersebut sudah terdaftar dalam sistem."
            : `Gagal menyimpan pengajuan instansi: ${insertError.message}`
        );
        return;
      }

      setSubmittedAgencyName(name.trim());
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isCheckingSession) {
    return (
      <div className="flex items-center justify-center py-16 text-sm font-medium text-zinc-600">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" strokeWidth={1.75} />
        Memeriksa status sesi...
      </div>
    );
  }

  if (submittedAgencyName || (existingApp && existingApp.status === "pending")) {
    return (
      <div className="space-y-5 rounded-3xl border border-emerald-200 bg-emerald-50/50 p-6 sm:p-8">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-200 bg-card text-emerald-700">
          {submittedAgencyName ? (
            <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} />
          ) : (
            <Clock className="h-5 w-5" strokeWidth={1.75} />
          )}
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Pengajuan Verifikasi Instansi Sedang Ditinjau
          </h1>
          <p className="mt-2 text-sm font-medium leading-relaxed text-zinc-700">
            Pengajuan untuk{" "}
            <strong className="text-foreground">{submittedAgencyName || existingApp?.name}</strong>{" "}
            telah tercatat dan sedang menunggu verifikasi dokumen SK oleh Super Admin SOROT. Setelah
            disetujui, akun Anda otomatis aktif sebagai Petugas Instansi.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 pt-2">
          <Link
            href="/login"
            className="inline-flex h-10 items-center justify-center rounded-full bg-foreground px-5 text-xs font-bold text-background hover:bg-foreground/90"
          >
            Ke Halaman Masuk
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-card px-5 text-xs font-bold text-foreground hover:bg-secondary"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Kembali ke Halaman Masuk
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground">
          Ajukan Verifikasi Instansi Pemerintah
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          Lengkapi identitas OPD, data Pejabat Pembuat Komitmen (PPK), dan unggah SK Penunjukan untuk
          ditinjau Super Admin.
        </p>
      </div>

      {existingApp && existingApp.status === "rejected" && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800">
          <p className="font-bold">Pengajuan sebelumnya ({existingApp.name}) ditolak:</p>
          <p className="mt-1">{existingApp.rejectionReason || "Dokumen tidak memenuhi syarat."}</p>
          <p className="mt-1 text-red-700">Anda dapat mengajukan ulang dengan data dan dokumen SK terbaru di bawah.</p>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        {!activeUser ? (
          <div className="space-y-3 rounded-2xl border border-border bg-secondary/40 p-4">
            <p className="text-xs font-bold text-foreground">1. Akun Pengaju (Email Kedinasan)</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-foreground">Email Kedinasan</label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="pupr.kabupaten@baliprov.go.id"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">Kata Sandi</label>
                <Input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Konfirmasi Kata Sandi
                </label>
                <Input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi kata sandi"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-secondary/50 px-4 py-3 text-xs font-medium text-zinc-700">
            <Building2 className="h-4 w-4 shrink-0 text-foreground" strokeWidth={1.75} />
            <span>
              Mengajukan menggunakan akun aktif: <strong className="text-foreground">{activeUser.email}</strong>
            </span>
          </div>
        )}

        <div className="space-y-3">
          <p className="text-xs font-bold text-foreground">2. Identitas OPD / Instansi</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-foreground">Nama Resmi Instansi</label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Dinas PUPR Kabupaten Klungkung"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-foreground">Singkatan</label>
              <Input
                required
                value={shortName}
                onChange={(e) => setShortName(e.target.value)}
                placeholder="Contoh: PUPR Klungkung"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-foreground">Tingkat Instansi</label>
              <select
                value={agencyLevel}
                onChange={(e) => setAgencyLevel(e.target.value as "provinsi" | "kabupaten" | "kota")}
                className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm font-medium text-foreground"
              >
                <option value="provinsi">Provinsi</option>
                <option value="kabupaten">Kabupaten</option>
                <option value="kota">Kota</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-foreground">Wilayah Kerja</label>
              <select
                value={regionId}
                onChange={(e) => setRegionId(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm font-medium text-foreground"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-foreground">
                Deskripsi Singkat Tugas Pokok
              </label>
              <textarea
                rows={2}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ringkasan tugas pokok dan fungsi dinas terkait pembangunan daerah..."
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground focus:border-foreground focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold text-foreground">3. Pejabat Penanggung Jawab (PPK) & Kontak</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-foreground">Nama & Gelar PPK</label>
              <Input
                required
                value={officerName}
                onChange={(e) => setOfficerName(e.target.value)}
                placeholder="Ir. I Wayan Sudarma, M.T."
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-foreground">NIP PPK</label>
              <Input
                required
                value={officerNip}
                onChange={(e) => setOfficerNip(e.target.value)}
                placeholder="19750412 200112 1 003"
                className="tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-foreground">Jabatan</label>
              <Input
                required
                value={officerTitle}
                onChange={(e) => setOfficerTitle(e.target.value)}
                placeholder="Pejabat Pembuat Komitmen (PPK)"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-foreground">Telepon Kantor</label>
              <Input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(0361) 222883"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-foreground">Website Resmi</label>
              <Input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://pupr.baliprov.go.id"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-foreground">Jam Layanan</label>
              <Input
                value={serviceHours}
                onChange={(e) => setServiceHours(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-foreground">Alamat Lengkap Kantor</label>
              <Input
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Jl. Beliton No. 2, Denpasar Barat, Bali"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            4. Dokumen SK Penunjukan (PDF/JPG/PNG/WebP, maks 5 MB — Wajib)
          </label>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-secondary/40 px-4 py-4 text-xs font-bold text-foreground transition-colors hover:bg-secondary">
            {skFile ? (
              <>
                <FileText className="h-4 w-4 text-primary" strokeWidth={1.75} />
                <span className="truncate">{skFile.name}</span>
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" strokeWidth={1.75} />
                <span>Pilih Berkas SK Penunjukan</span>
              </>
            )}
            <input
              type="file"
              accept=".pdf,image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full justify-center">
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />}
          {isSubmitting ? "Mengirim Pengajuan..." : "Kirim Pengajuan Verifikasi Instansi"}
        </Button>
      </form>
    </div>
  );
}
