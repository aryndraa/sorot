"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  FileText,
  ImagePlus,
  Loader2,
  MapPin,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { GovernmentDatePicker } from "@/components/government/government-date-picker";
import { GovernmentSelect } from "@/components/government/government-select";
import { useGovernmentData } from "@/services/government/use-government-demo";
import {
  BALI_REGIONS,
  PROJECT_CATEGORIES,
  PROJECT_STATUS_LABELS,
} from "@/lib/constants/project-status";
import {
  projectFormSchema,
  type ProjectFormValues,
} from "@/lib/validations/project.schema";
import {
  createGovernmentProjectAsync,
  updateGovernmentProjectAsync,
} from "@/services/government/government.service";
import {
  deleteGovernmentProjectFiles,
  uploadGovernmentProjectFile,
} from "@/services/government/government-storage.service";
import { notifyGovernment } from "@/services/government/government-toast";
import {
  refreshGovernmentStore,
  useGovernmentDemoStore,
} from "@/services/government/use-government-demo";
import type {
  GovernmentProject,
  GovernmentProjectDocument,
} from "@/services/government/government-demo.types";
import type { ProjectStatus } from "@/types/project.types";

const ProjectLocationMapPicker = dynamic(
  () =>
    import("@/components/government/projects/project-location-map-picker").then(
      (mod) => mod.ProjectLocationMapPicker
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-64 w-full rounded-2xl" />,
  }
);

const REGION_CODE_MAP: Record<string, { abbr: string; lat: number; lng: number }> = {
  "Kota Denpasar": { abbr: "DPS", lat: -8.65, lng: 115.2167 },
  "Kabupaten Badung": { abbr: "BDG", lat: -8.5819, lng: 115.1771 },
  "Kabupaten Gianyar": { abbr: "GYR", lat: -8.5449, lng: 115.3255 },
  "Kabupaten Tabanan": { abbr: "TAB", lat: -8.5413, lng: 115.1252 },
  "Kabupaten Buleleng": { abbr: "BLL", lat: -8.112, lng: 115.0882 },
  "Kabupaten Jembrana": { abbr: "JMB", lat: -8.3563, lng: 114.6226 },
  "Kabupaten Bangli": { abbr: "BGL", lat: -8.4543, lng: 115.3549 },
  "Kabupaten Klungkung": { abbr: "KLK", lat: -8.5364, lng: 115.4029 },
  "Kabupaten Karangasem": { abbr: "KRA", lat: -8.4465, lng: 115.6128 },
};

function generateAutoProjectCode(region: string, suffix: string): string {
  const abbr = REGION_CODE_MAP[region]?.abbr ?? "BLI";
  const year = new Date().getFullYear();
  return `BLI-${abbr}-${year}-${suffix}`;
}

type ProjectFormInput = z.input<typeof projectFormSchema>;

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const DOC_TYPES: GovernmentProjectDocument["docType"][] = [
  "Proposal Proyek",
  "Dokumen Kontrak",
  "DED / Teknis",
  "Adendum",
  "Lainnya",
];

function createDocumentId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `doc-${crypto.randomUUID()}`;
  }
  return `doc-${Math.random().toString(36).slice(2, 10)}`;
}

interface ProjectFormInnerProps {
  mode: "create" | "edit";
  initialProject?: GovernmentProject;
}

function ProjectFormInner({ mode, initialProject }: ProjectFormInnerProps) {
  const router = useRouter();
  const { store } = useGovernmentData();
  const categoryOptions =
    store?.availableCategories && store.availableCategories.length > 0
      ? store.availableCategories
      : [...PROJECT_CATEGORIES];
  const regionOptions =
    store?.availableRegions && store.availableRegions.length > 0
      ? store.availableRegions
      : [...BALI_REGIONS];
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [coverImageUrl, setCoverImageUrl] = useState<string>(
    initialProject?.imageUrl ?? "/assets/images/hero-bali-infra.jpg"
  );
  const [coverUploadError, setCoverUploadError] = useState<string | null>(null);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);
  const [codeSuffix] = useState<string>(() =>
    String(Math.floor(1000 + Math.random() * 9000))
  );

  const [supportingDocs, setSupportingDocs] = useState<GovernmentProjectDocument[]>(
    initialProject?.supportingDocuments ?? []
  );
  const [docTitle, setDocTitle] = useState("");
  const [docType, setDocType] =
    useState<GovernmentProjectDocument["docType"]>("Proposal Proyek");
  const [docSummary, setDocSummary] = useState("");
  const [docFileMeta, setDocFileMeta] = useState<{
    name: string;
    sizeLabel: string;
    fileUrl?: string;
    storagePath?: string;
  } | null>(null);
  const [docError, setDocError] = useState<string | null>(null);
  const [sessionUploadedDocPaths, setSessionUploadedDocPaths] = useState<string[]>([]);

  const existingSupervisor =
    initialProject?.stakeholders.find((s) =>
      s.role.toLowerCase().includes("konsultan")
    )?.name ?? "";

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormInput, unknown, ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: initialProject
      ? {
          code: initialProject.code,
          name: initialProject.name,
          category: initialProject.category,
          region: initialProject.region,
          description: initialProject.description,
          contractor: initialProject.contractor,
          supervisorConsultant: existingSupervisor,
          fundingSource: initialProject.fundingSource,
          budgetCeiling: initialProject.budgetCeiling,
          contractNumber: initialProject.contract?.contractNumber ?? "",
          procurementMethod: initialProject.contract?.procurementMethod ?? "",
          addressOrArea: initialProject.locationDetail?.addressOrArea ?? "",
          corridorOrSegment: initialProject.locationDetail?.corridorOrSegment ?? "",
          scopeOfWorkText: initialProject.scopeOfWork.join("\n"),
          startDate: initialProject.startDate,
          endDate: initialProject.endDate,
          latitude: initialProject.latitude,
          longitude: initialProject.longitude,
          status: initialProject.status,
          isPlanned: initialProject.status === "planned",
        }
      : {
          code: generateAutoProjectCode(BALI_REGIONS[0], codeSuffix),
          name: "",
          category: PROJECT_CATEGORIES[0],
          region: BALI_REGIONS[0],
          description: "",
          contractor: "",
          supervisorConsultant: "",
          fundingSource: "APBD Provinsi Bali 2026",
          budgetCeiling: 5_000_000_000,
          contractNumber: "",
          procurementMethod: "Tender Terbuka (LPSE Provinsi Bali)",
          addressOrArea: "",
          corridorOrSegment: "",
          scopeOfWorkText: "",
          startDate: "2026-12-01",
          endDate: "2027-08-31",
          latitude: -8.65,
          longitude: 115.2167,
          status: "ongoing",
          isPlanned: false,
        },
  });

  const watchedRegion = useWatch({ control, name: "region" }) ?? BALI_REGIONS[0];
  const watchedCategory = useWatch({ control, name: "category" }) ?? PROJECT_CATEGORIES[0];
  const watchedStatus = useWatch({ control, name: "status" }) ?? "ongoing";
  const watchedStartDate = useWatch({ control, name: "startDate" }) ?? "";
  const watchedEndDate = useWatch({ control, name: "endDate" }) ?? "";
  const watchedAddress = useWatch({ control, name: "addressOrArea" }) ?? "";
  const watchedLat = Number(useWatch({ control, name: "latitude" }) ?? -8.65);
  const watchedLng = Number(useWatch({ control, name: "longitude" }) ?? 115.2167);

  useEffect(() => {
    if (mode !== "create") return;
    setValue("code", generateAutoProjectCode(watchedRegion, codeSuffix), {
      shouldValidate: true,
    });
    const center = REGION_CODE_MAP[watchedRegion];
    if (center) {
      setValue("latitude", center.lat);
      setValue("longitude", center.lng);
    }
  }, [codeSuffix, mode, setValue, watchedRegion]);

  const handleGeocodeAddress = async () => {
    const query = [watchedAddress.trim(), watchedRegion, "Bali, Indonesia"]
      .filter(Boolean)
      .join(", ");
    setIsGeocoding(true);
    setGeoNotice(null);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&viewbox=114.4,-8.0,115.8,-8.9&bounded=1&q=${encodeURIComponent(query)}`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (res.ok) {
        const items = (await res.json()) as Array<{ lat?: string; lon?: string }>;
        const first = items[0];
        if (first?.lat && first?.lon) {
          setValue("latitude", Number(Number(first.lat).toFixed(6)), { shouldValidate: true });
          setValue("longitude", Number(Number(first.lon).toFixed(6)), { shouldValidate: true });
          setGeoNotice("Titik koordinat berhasil ditemukan di peta.");
          return;
        }
      }
      const fallback = REGION_CODE_MAP[watchedRegion];
      if (fallback) {
        setValue("latitude", fallback.lat, { shouldValidate: true });
        setValue("longitude", fallback.lng, { shouldValidate: true });
        setGeoNotice(`Alamat spesifik tidak ditemukan; diarahkan ke pusat ${watchedRegion}.`);
      }
    } catch {
      const fallback = REGION_CODE_MAP[watchedRegion];
      if (fallback) {
        setValue("latitude", fallback.lat, { shouldValidate: true });
        setValue("longitude", fallback.lng, { shouldValidate: true });
        setGeoNotice(`Gagal menghubungi layanan peta; diarahkan ke pusat ${watchedRegion}.`);
      }
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleCoverFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setCoverUploadError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setCoverUploadError("File harus berupa gambar (JPG, PNG, atau WebP).");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setCoverUploadError("Ukuran foto maksimal 5 MB.");
      return;
    }

    setIsUploadingCover(true);
    try {
      const uploaded = await uploadGovernmentProjectFile(file, "covers");
      if (uploaded.error || !uploaded.data) {
        setCoverUploadError(uploaded.error ?? "Gagal mengunggah foto sampul.");
        return;
      }
      setCoverImageUrl(uploaded.data.publicUrl);
      notifyGovernment({
        type: "success",
        title: "Foto sampul diunggah",
        description: "Foto tersimpan di penyimpanan proyek dan siap digunakan.",
      });
    } finally {
      setIsUploadingCover(false);
      event.target.value = "";
    }
  };

  const handleDocFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setDocError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setDocError("Dokumen proyek wajib berformat PDF (maks. 5 MB).");
      event.target.value = "";
      return;
    }
    if (file.size <= 0) {
      setDocError("Berkas PDF kosong dan tidak dapat diunggah.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setDocError("Ukuran dokumen maksimal 5 MB.");
      event.target.value = "";
      return;
    }

    const previousPendingPath = docFileMeta?.storagePath;
    setIsUploadingDoc(true);
    try {
      const uploaded = await uploadGovernmentProjectFile(file, "documents");
      if (uploaded.error || !uploaded.data) {
        setDocError(uploaded.error ?? "Gagal mengunggah berkas dokumen.");
        return;
      }

      if (previousPendingPath && sessionUploadedDocPaths.includes(previousPendingPath)) {
        setSessionUploadedDocPaths((prev) => prev.filter((p) => p !== previousPendingPath));
        void deleteGovernmentProjectFiles([previousPendingPath]);
      }

      setSessionUploadedDocPaths((prev) =>
        prev.includes(uploaded.data!.storagePath) ? prev : [...prev, uploaded.data!.storagePath]
      );
      setDocFileMeta({
        name: uploaded.data.fileName,
        sizeLabel: uploaded.data.fileSizeLabel,
        fileUrl: uploaded.data.publicUrl,
        storagePath: uploaded.data.storagePath,
      });

      if (!docTitle.trim()) {
        setDocTitle(file.name.replace(/\.[^.]+$/, ""));
      }
      notifyGovernment({
        type: "success",
        title: "Berkas dokumen diunggah",
        description: `${uploaded.data.fileName} berhasil diunggah ke Storage.`,
      });
    } finally {
      setIsUploadingDoc(false);
      event.target.value = "";
    }
  };

  const handleAddDocument = () => {
    setDocError(null);
    if (isUploadingDoc) {
      setDocError("Tunggu hingga proses unggah berkas selesai.");
      return;
    }
    if (!docFileMeta?.fileUrl || !docFileMeta?.storagePath) {
      setDocError("Pilih dan unggah berkas PDF terlebih dahulu sebelum menambahkan dokumen.");
      return;
    }
    if (docTitle.trim().length < 4) {
      setDocError("Judul dokumen minimal 4 karakter.");
      return;
    }

    const newDoc: GovernmentProjectDocument = {
      id: createDocumentId(),
      title: docTitle.trim(),
      docType,
      fileName: docFileMeta.name,
      fileSizeLabel: docFileMeta.sizeLabel,
      fileUrl: docFileMeta.fileUrl,
      storagePath: docFileMeta.storagePath,
      publishedAt: new Date().toISOString().slice(0, 10),
      summary:
        docSummary.trim() ||
        `Dokumen ${docType.toLowerCase()} resmi yang diunggah instansi untuk transparansi publik.`,
    };

    setSupportingDocs((prev) => [newDoc, ...prev]);
    setDocTitle("");
    setDocSummary("");
    setDocFileMeta(null);
    notifyGovernment({
      type: "info",
      title: "Dokumen pendukung ditambahkan",
      description: `"${newDoc.title}" siap disimpan bersama data proyek.`,
    });
  };

  const handleRemoveDocument = (docId: string) => {
    const target = supportingDocs.find((item) => item.id === docId);
    setSupportingDocs((prev) => prev.filter((item) => item.id !== docId));
    if (target?.storagePath && sessionUploadedDocPaths.includes(target.storagePath)) {
      const targetPath = target.storagePath;
      setSessionUploadedDocPaths((prev) => prev.filter((p) => p !== targetPath));
      void deleteGovernmentProjectFiles([targetPath]);
    }
    if (target) {
      notifyGovernment({
        type: "info",
        title: "Dokumen pendukung dihapus",
        description: `"${target.title}" dihapus dari daftar dokumen proyek.`,
      });
    }
  };

  const onSubmit = async (rawValues: ProjectFormValues) => {
    setSubmitError(null);
    setSubmitMessage(null);

    if (isUploadingCover || isUploadingDoc) {
      setSubmitError("Tunggu hingga seluruh proses unggah berkas selesai sebelum menyimpan.");
      return;
    }

    let docsToSave = supportingDocs;
    if (docFileMeta?.fileUrl && docFileMeta?.storagePath) {
      const pendingTitle =
        docTitle.trim().length >= 4
          ? docTitle.trim()
          : docFileMeta.name.replace(/\.[^.]+$/, "");
      const pendingDoc: GovernmentProjectDocument = {
        id: createDocumentId(),
        title: pendingTitle,
        docType,
        fileName: docFileMeta.name,
        fileSizeLabel: docFileMeta.sizeLabel,
        fileUrl: docFileMeta.fileUrl,
        storagePath: docFileMeta.storagePath,
        publishedAt: new Date().toISOString().slice(0, 10),
        summary:
          docSummary.trim() ||
          `Dokumen ${docType.toLowerCase()} resmi yang diunggah instansi untuk transparansi publik.`,
      };
      docsToSave = [pendingDoc, ...supportingDocs];
      setSupportingDocs(docsToSave);
      setDocTitle("");
      setDocSummary("");
      setDocFileMeta(null);
    }

    const values: ProjectFormValues = {
      ...rawValues,
      isPlanned: rawValues.status === "planned",
    };

    const extras = {
      imageUrl: coverImageUrl,
      supportingDocuments: docsToSave,
    };

    if (mode === "create") {
      const result = await createGovernmentProjectAsync(values, extras);
      if (result.error || !result.data) {
        if (sessionUploadedDocPaths.length > 0) {
          const orphanPaths = [...sessionUploadedDocPaths];
          setSessionUploadedDocPaths([]);
          void deleteGovernmentProjectFiles(orphanPaths);
        }
        const message = result.error ?? "Gagal menambahkan proyek baru.";
        setSubmitError(message);
        notifyGovernment({
          type: "error",
          title: "Gagal menambahkan proyek",
          description: message,
        });
        return;
      }
      setSessionUploadedDocPaths([]);
      await refreshGovernmentStore();
      setSubmitMessage("Proyek baru berhasil ditambahkan ke database instansi.");
      notifyGovernment({
        type: "success",
        title: "Proyek baru berhasil ditambahkan",
        description: `${values.code.toUpperCase()} — ${values.name}`,
      });
      router.push(`/government/projects/${result.data.id}`);
      return;
    }

    if (initialProject) {
      const result = await updateGovernmentProjectAsync(
        initialProject.id,
        values,
        extras
      );
      if (result.error || !result.data) {
        if (sessionUploadedDocPaths.length > 0) {
          const orphanPaths = [...sessionUploadedDocPaths];
          setSessionUploadedDocPaths([]);
          void deleteGovernmentProjectFiles(orphanPaths);
        }
        const message = result.error ?? "Gagal menyimpan perubahan data proyek.";
        setSubmitError(message);
        notifyGovernment({
          type: "error",
          title: "Gagal memperbarui proyek",
          description: message,
        });
        return;
      }
      setSessionUploadedDocPaths([]);
      await refreshGovernmentStore();
      setSubmitMessage("Perubahan data proyek berhasil disimpan.");
      notifyGovernment({
        type: "success",
        title: "Data proyek berhasil diperbarui",
        description: `${values.code.toUpperCase()} — ${values.name}`,
      });
      router.push(`/government/projects/${initialProject.id}`);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {submitError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
          <span>{submitError}</span>
        </div>
      )}

      {submitMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>{submitMessage}</span>
        </div>
      )}

      {/* 1. Informasi Utama & Foto Sampul */}
      <section
        data-tutorial-target="gov-project-basic"
        className="rounded-2xl border border-border bg-card p-5 sm:p-6"
      >
        <h2 className="text-base font-bold text-foreground">Informasi Utama &amp; Foto Proyek</h2>
        <p className="mt-1 text-xs font-medium text-zinc-600">
          Identitas resmi paket pekerjaan dan foto sampul yang tampil di portal transparansi publik.
        </p>

        {/* Cover Image Upload */}
        <div className="mt-5 flex flex-col gap-4 rounded-xl border-2 border-dashed border-border bg-secondary/30 p-4 sm:flex-row sm:items-center">
          <div className="aspect-[16/10] w-44 shrink-0 overflow-hidden rounded-xl border border-border bg-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverImageUrl}
              alt="Preview foto sampul proyek"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex-1 space-y-2">
            <p className="text-xs font-bold text-foreground">Foto Utama Proyek</p>
            <p className="text-xs font-medium text-zinc-600">
              Unggah foto kondisi lokasi atau papan proyek (JPG/PNG/WebP, maks 5 MB).
            </p>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary">
              <ImagePlus className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{isUploadingCover ? "Mengunggah..." : "Unggah Foto Proyek"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverFileChange}
                className="sr-only"
              />
            </label>
            {coverUploadError && (
              <p className="text-xs font-medium text-primary">{coverUploadError}</p>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="code" className="mb-1.5 block text-xs font-bold text-foreground">
              Kode Proyek
            </label>
            <Input
              id="code"
              readOnly
              className="bg-secondary/60 font-mono tabular-nums"
              {...register("code")}
            />
            <p className="mt-1 text-[11px] font-medium text-zinc-500">
              Kode proyek dibuat otomatis mengikuti wilayah & tahun anggaran.
            </p>
            {errors.code && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.code.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="category" className="mb-1.5 block text-xs font-bold text-foreground">
              Kategori Pembangunan
            </label>
            <GovernmentSelect
              value={watchedCategory}
              onChange={(value) => setValue("category", value, { shouldValidate: true })}
              ariaLabel="Kategori Pembangunan"
              className="w-full"
              options={categoryOptions.map((category) => ({
                value: category,
                label: category,
              }))}
            />
            {errors.category && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.category.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="name" className="mb-1.5 block text-xs font-bold text-foreground">
              Nama Paket Proyek
            </label>
            <Input
              id="name"
              placeholder="Contoh: Rehabilitasi Saluran Drainase Jl. Gatot Subroto Timur"
              {...register("name")}
            />
            {errors.name && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="region" className="mb-1.5 block text-xs font-bold text-foreground">
              Wilayah Kabupaten/Kota Bali
            </label>
            <GovernmentSelect
              value={watchedRegion}
              onChange={(value) => setValue("region", value, { shouldValidate: true })}
              ariaLabel="Wilayah Kabupaten/Kota Bali"
              className="w-full"
              options={regionOptions.map((region) => ({
                value: region,
                label: region,
              }))}
            />
            {errors.region && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.region.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="addressOrArea" className="mb-1.5 block text-xs font-bold text-foreground">
              Alamat / Area Lokasi Proyek
            </label>
            <Input
              id="addressOrArea"
              placeholder="Contoh: Jl. Imam Bonjol KM 1,5 s.d. Simpang Teuku Umar"
              {...register("addressOrArea")}
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="corridorOrSegment"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Koridor / Segmen Pekerjaan (Opsional)
            </label>
            <Input
              id="corridorOrSegment"
              placeholder="Contoh: Segmen Utara — Selatan (2,4 km)"
              {...register("corridorOrSegment")}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="description" className="mb-1.5 block text-xs font-bold text-foreground">
              Deskripsi Ringkas Proyek
            </label>
            <textarea
              id="description"
              rows={3}
              placeholder="Uraikan tujuan dan manfaat utama proyek bagi masyarakat Bali..."
              {...register("description")}
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-primary">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="scopeOfWorkText"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Poin Lingkup Pekerjaan (1 baris = 1 poin, tampil di halaman publik)
            </label>
            <textarea
              id="scopeOfWorkText"
              rows={4}
              placeholder={"Pembersihan sedimentasi saluran sepanjang 2,4 km\nPemasangan precast U-ditch bertulang\nPengembalian trotoar dan bahu jalan"}
              {...register("scopeOfWorkText")}
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            />
          </div>
        </div>
      </section>

      {/* 2. Kontrak, Pihak Terlibat, Anggaran & Jadwal */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-base font-bold text-foreground">
          Kontrak, Pihak Terlibat, Anggaran &amp; Jadwal
        </h2>
        <p className="mt-1 text-xs font-medium text-zinc-600">
          Selaras dengan tab Ringkasan Akuntabilitas di portal publik dan perhitungan risiko otomatis.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contractor" className="mb-1.5 block text-xs font-bold text-foreground">
              Kontraktor Pelaksana
            </label>
            <Input
              id="contractor"
              placeholder="Contoh: PT Bali Karya Infrastruktur"
              {...register("contractor")}
            />
            {errors.contractor && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.contractor.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="supervisorConsultant"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Konsultan Pengawas (Opsional)
            </label>
            <Input
              id="supervisorConsultant"
              placeholder="Contoh: PT Cipta Engineering Bali"
              {...register("supervisorConsultant")}
            />
          </div>

          <div>
            <label
              htmlFor="contractNumber"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Nomor Kontrak Resmi
            </label>
            <Input
              id="contractNumber"
              placeholder="Contoh: 600.2/KTR-PUPR/DPS/2026/004"
              className="font-mono"
              {...register("contractNumber")}
            />
          </div>

          <div>
            <label
              htmlFor="procurementMethod"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Metode Pengadaan
            </label>
            <Input
              id="procurementMethod"
              placeholder="Contoh: Tender Terbuka (LPSE Provinsi Bali)"
              {...register("procurementMethod")}
            />
          </div>

          <div>
            <label
              htmlFor="budgetCeiling"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Pagu / Nilai Kontrak (Rp)
            </label>
            <Input
              id="budgetCeiling"
              type="number"
              step={1000000}
              className="tabular-nums"
              {...register("budgetCeiling")}
            />
            {errors.budgetCeiling && (
              <p className="mt-1 text-xs font-medium text-primary">
                {errors.budgetCeiling.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="fundingSource"
              className="mb-1.5 block text-xs font-bold text-foreground"
            >
              Sumber Pendanaan
            </label>
            <Input
              id="fundingSource"
              placeholder="Contoh: APBD Provinsi Bali 2026"
              {...register("fundingSource")}
            />
            {errors.fundingSource && (
              <p className="mt-1 text-xs font-medium text-primary">
                {errors.fundingSource.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="startDate" className="mb-1.5 block text-xs font-bold text-foreground">
              Tanggal Mulai Kontrak
            </label>
            <GovernmentDatePicker
              id="startDate"
              value={watchedStartDate}
              onChange={(nextDate) =>
                setValue("startDate", nextDate, { shouldValidate: true })
              }
              placeholder="Pilih tanggal mulai kontrak..."
              hasError={Boolean(errors.startDate)}
            />
            {errors.startDate && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.startDate.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="endDate" className="mb-1.5 block text-xs font-bold text-foreground">
              Target Tanggal Selesai
            </label>
            <GovernmentDatePicker
              id="endDate"
              value={watchedEndDate}
              onChange={(nextDate) =>
                setValue("endDate", nextDate, { shouldValidate: true })
              }
              placeholder="Pilih target tanggal selesai..."
              hasError={Boolean(errors.endDate)}
            />
            {errors.endDate && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.endDate.message}</p>
            )}
          </div>

          <div
            data-tutorial-target="gov-project-location"
            className="sm:col-span-2 space-y-3 rounded-2xl border border-border bg-secondary/30 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <MapPin className="h-4 w-4 text-primary" strokeWidth={1.75} />
                <span>Peta Lokasi Proyek (Klik atau geser pin merah)</span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isGeocoding}
                onClick={() => void handleGeocodeAddress()}
                className="h-8 text-xs"
              >
                {isGeocoding ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                ) : (
                  <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                Cari Alamat di Peta
              </Button>
            </div>

            {geoNotice && (
              <p className="text-xs font-medium text-zinc-700">{geoNotice}</p>
            )}

            <ProjectLocationMapPicker
              latitude={watchedLat}
              longitude={watchedLng}
              onChangeCoordinates={(lat, lng) => {
                setValue("latitude", lat, { shouldValidate: true });
                setValue("longitude", lng, { shouldValidate: true });
              }}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="latitude" className="mb-1.5 block text-xs font-bold text-foreground">
                  Koordinat Lintang (Bali: -9.0 s.d. -7.9)
                </label>
                <Input
                  id="latitude"
                  type="number"
                  step="0.000001"
                  className="tabular-nums"
                  {...register("latitude")}
                />
                {errors.latitude && (
                  <p className="mt-1 text-xs font-medium text-primary">{errors.latitude.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="longitude" className="mb-1.5 block text-xs font-bold text-foreground">
                  Koordinat Bujur (Bali: 114.3 s.d. 115.8)
                </label>
                <Input
                  id="longitude"
                  type="number"
                  step="0.000001"
                  className="tabular-nums"
                  {...register("longitude")}
                />
                {errors.longitude && (
                  <p className="mt-1 text-xs font-medium text-primary">{errors.longitude.message}</p>
                )}
              </div>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="status" className="mb-1.5 block text-xs font-bold text-foreground">
              Status Pelaksanaan
            </label>
            <GovernmentSelect
              value={watchedStatus}
              onChange={(value) => {
                const nextStatus = value as ProjectStatus;
                setValue("status", nextStatus, { shouldValidate: true });
                setValue("isPlanned", nextStatus === "planned");
              }}
              ariaLabel="Status Pelaksanaan"
              className="w-full"
              options={(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map(
                (statusKey) => ({
                  value: statusKey,
                  label: PROJECT_STATUS_LABELS[statusKey],
                })
              )}
            />
            <p className="mt-1 text-[11px] font-medium text-zinc-500">
              Memilih status &quot;Direncanakan&quot; otomatis menandai proyek sebagai Rencana Proyek (Pra-Konstruksi).
            </p>
          </div>
        </div>
      </section>

      {/* 3. Dokumen Pendukung (Proposal Proyek, Kontrak, DED) */}
      <section
        data-tutorial-target="gov-project-docs"
        className="rounded-2xl border border-border bg-card p-5 sm:p-6"
      >
        <h2 className="text-base font-bold text-foreground">
          Dokumen Pendukung Proyek (Proposal, Kontrak, DED)
        </h2>
        <p className="mt-1 text-xs font-medium text-zinc-600">
          Unggah dokumen pendukung yang dapat diakses publik pada bagian Dokumen Pendukung proyek.
        </p>

        <div className="mt-4 rounded-xl border border-border bg-secondary/40 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="docTitle" className="mb-1 block text-xs font-bold text-foreground">
                Judul Dokumen
              </label>
              <Input
                id="docTitle"
                value={docTitle}
                onChange={(event) => setDocTitle(event.target.value)}
                placeholder="Contoh: Proposal Teknis & KAK Proyek 2026"
              />
            </div>

            <div>
              <label htmlFor="docType" className="mb-1 block text-xs font-bold text-foreground">
                Jenis Dokumen
              </label>
              <GovernmentSelect
                value={docType}
                onChange={(value) =>
                  setDocType(value as GovernmentProjectDocument["docType"])
                }
                ariaLabel="Jenis Dokumen"
                className="w-full"
                options={DOC_TYPES.map((typeOption) => ({
                  value: typeOption,
                  label: typeOption,
                }))}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="docSummary" className="mb-1 block text-xs font-bold text-foreground">
                Ringkasan Isi Dokumen (Opsional)
              </label>
              <Input
                id="docSummary"
                value={docSummary}
                onChange={(event) => setDocSummary(event.target.value)}
                placeholder="Ringkasan singkat isi proposal, kontrak, atau dokumen teknis..."
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <label
                className={`inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors duration-150 ${
                  isUploadingDoc ? "cursor-wait opacity-70" : "cursor-pointer hover:bg-secondary"
                }`}
              >
                <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>
                  {isUploadingDoc ? "Mengunggah PDF..." : "Pilih Berkas (PDF, maks 5 MB)"}
                </span>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  disabled={isUploadingDoc}
                  onChange={handleDocFileChange}
                  className="sr-only"
                />
              </label>
              {docFileMeta && (
                <span className="text-xs font-medium text-zinc-700">
                  {docFileMeta.name} ({docFileMeta.sizeLabel})
                </span>
              )}
            </div>

            <Button
              type="button"
              variant="dark"
              size="sm"
              disabled={isUploadingDoc || !docFileMeta?.fileUrl}
              onClick={handleAddDocument}
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
              Tambahkan Dokumen
            </Button>
          </div>

          {docError && <p className="mt-2 text-xs font-medium text-primary">{docError}</p>}
        </div>

        {/* Attached Documents List */}
        {supportingDocs.length === 0 ? (
          <p className="mt-4 text-xs font-medium text-zinc-600">
            Belum ada dokumen pendukung dilampirkan pada proyek ini.
          </p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {supportingDocs.map((doc) => (
              <li
                key={doc.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background p-3.5 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-primary">
                    <FileText className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-foreground">{doc.title}</p>
                      <span className="rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-zinc-700">
                        {doc.docType}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-zinc-600">
                      {doc.fileName} · {doc.fileSizeLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  {doc.fileUrl && (
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs font-bold text-foreground hover:bg-secondary"
                    >
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Lihat Dokumen
                    </a>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveDocument(doc.id)}
                    className="text-primary hover:bg-red-50 hover:text-primary"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Hapus
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Form Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link
          href={
            initialProject
              ? `/government/projects/${initialProject.id}`
              : "/government/projects"
          }
          className={buttonVariants({ variant: "outline" })}
        >
          Batal
        </Link>
        <Button type="submit" disabled={isSubmitting || isUploadingCover || isUploadingDoc}>
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
          ) : (
            <Save className="h-4 w-4" strokeWidth={1.75} />
          )}
          {isSubmitting
            ? "Menyimpan..."
            : mode === "create"
              ? "Simpan Proyek Baru"
              : "Simpan Perubahan"}
        </Button>
      </div>
    </form>
  );
}

export function ProjectForm({
  mode,
  projectId,
}: {
  mode: "create" | "edit";
  projectId?: string;
}) {
  const store = useGovernmentDemoStore();

  if (!store) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  const initialProject =
    mode === "edit" && projectId
      ? store.projects.find((project) => project.id === projectId)
      : undefined;

  if (mode === "edit" && !initialProject) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <h1 className="text-lg font-bold text-foreground">Proyek tidak ditemukan</h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          Data proyek yang ingin Anda sunting tidak tersedia pada instansi ini.
        </p>
        <Link
          href="/government/projects"
          className={buttonVariants({ variant: "outline", className: "mt-4" })}
        >
          Kembali ke Daftar Proyek
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={
            initialProject
              ? `/government/projects/${initialProject.id}`
              : "/government/projects"
          }
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 transition-colors duration-150 hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          {initialProject ? "Kembali ke Detail Proyek" : "Kembali ke Daftar Proyek"}
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
          {mode === "create" ? "Tambah Proyek Pembangunan Baru" : "Edit Data Proyek"}
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          {mode === "create"
            ? "Lengkapi profil proyek, informasi kontrak, foto utama, dan dokumen pendukung."
            : `Memperbarui data lengkap paket ${initialProject?.code}.`}
        </p>
      </div>

      <ProjectFormInner
        key={initialProject?.id ?? "create"}
        mode={mode}
        initialProject={initialProject}
      />
    </div>
  );
}
