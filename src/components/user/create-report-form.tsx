"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  FilePlus2,
  ImagePlus,
  Info,
  Loader2,
  Lock,
  MapPin,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDateId } from "@/lib/helpers/format-date";
import {
  ALLOWED_REPORT_PHOTO_TYPES,
  createReportSchema,
  MAX_REPORT_PHOTO_SIZE_BYTES,
  MAX_REPORT_PHOTO_SIZE_MB,
  type CreateReportInput,
} from "@/lib/validations/report.schema";
import {
  getCurrentCitizenProfile,
  subscribeToAuthChanges,
} from "@/services/auth/auth.service";
import { submitUserReportToSupabase } from "@/services/user/reports-submit.service";
import { FilterDropdown } from "@/components/shared/filter-dropdown";
import { ReportIncidentDatePicker } from "@/components/user/report-incident-date-picker";
import type { ReportProblemCoordinates } from "@/components/user/report-project-location-map";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { PublicProjectSummary } from "@/types/project.types";

const ReportProjectLocationMap = dynamic(
  () =>
    import("@/components/user/report-project-location-map").then(
      (mod) => mod.ReportProjectLocationMap
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-muted p-4">
        <Skeleton className="h-4 w-40 rounded-full bg-card" />
        <Skeleton className="h-3 w-56 rounded-full bg-card" />
      </div>
    ),
  }
);

interface CreateReportFormProps {
  projects: PublicProjectSummary[];
  lockedProject?: PublicProjectSummary | null;
  blockedPlannedProject?: { code: string; name: string } | null;
}

interface PhotoAttachment {
  file: File;
  fileName: string;
  sizeLabel: string;
  previewUrl: string;
}

const REPORT_ISSUE_CATEGORIES = [
  "Kerusakan Infrastruktur",
  "Kualitas Pembangunan",
  "Keterlambatan Pembangunan",
  "Keselamatan dan Keamanan",
  "Dampak Lingkungan",
  "Gangguan Aktivitas Masyarakat",
  "Lainnya",
] as const;

function hasValidProjectCoordinates(project: PublicProjectSummary | null): boolean {
  return Boolean(
    project && Number.isFinite(project.latitude) && Number.isFinite(project.longitude)
  );
}

export function CreateReportForm({
  projects,
  lockedProject = null,
  blockedPlannedProject = null,
}: CreateReportFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [projectSearch, setProjectSearch] = React.useState(lockedProject?.name ?? "");
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = React.useState(false);
  const [highlightedIndex, setHighlightedIndex] = React.useState(0);
  const [problemPin, setProblemPin] = React.useState<ReportProblemCoordinates | null>(() =>
    lockedProject && hasValidProjectCoordinates(lockedProject)
      ? {
          latitude: lockedProject.latitude,
          longitude: lockedProject.longitude,
          isCustomPin: false,
        }
      : null
  );
  const [latInput, setLatInput] = React.useState(() =>
    lockedProject && hasValidProjectCoordinates(lockedProject)
      ? lockedProject.latitude.toFixed(5)
      : ""
  );
  const [lngInput, setLngInput] = React.useState(() =>
    lockedProject && hasValidProjectCoordinates(lockedProject)
      ? lockedProject.longitude.toFixed(5)
      : ""
  );
  const [coordError, setCoordError] = React.useState<string | null>(null);

  const [photo, setPhoto] = React.useState<PhotoAttachment | null>(null);
  const [photoError, setPhotoError] = React.useState<string | null>(null);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [isSubmittedSuccess, setIsSubmittedSuccess] = React.useState(false);
  const [submittedTitle, setSubmittedTitle] = React.useState("");
  const [submittedReportId, setSubmittedReportId] = React.useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const comboboxRef = React.useRef<HTMLDivElement | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateReportInput>({
    resolver: zodResolver(createReportSchema),
    defaultValues: {
      projectId: lockedProject?.id ?? "",
      title: "",
      category: "",
      location: "",
      incidentDate: "",
      description: "",
    },
  });

  // Redirect immediately if user logs out while page is open
  React.useEffect(() => {
    let isMounted = true;
    const checkSession = async () => {
      const profile = await getCurrentCitizenProfile();
      if (!isMounted) return;
      if (!profile) {
        const search = searchParams.toString();
        const currentUrl = search ? `${pathname}?${search}` : pathname;
        router.replace(`/login?next=${encodeURIComponent(currentUrl)}`);
      }
    };

    const unsubscribe = subscribeToAuthChanges(() => {
      void checkSession();
    });
    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [pathname, router, searchParams]);

  const liveValues = useWatch({ control });

  const filteredProjects = React.useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.agency.toLowerCase().includes(q)
    );
  }, [projectSearch, projects]);

  const selectedProject = React.useMemo(
    () => lockedProject ?? projects.find((item) => item.id === liveValues.projectId) ?? null,
    [liveValues.projectId, lockedProject, projects]
  );

  // Close project dropdown on outside click or Escape
  React.useEffect(() => {
    if (!isProjectDropdownOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (comboboxRef.current && !comboboxRef.current.contains(event.target as Node)) {
        setIsProjectDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProjectDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProjectDropdownOpen]);

  React.useEffect(() => {
    return () => {
      if (photo?.previewUrl) {
        URL.revokeObjectURL(photo.previewUrl);
      }
    };
  }, [photo]);

  const syncPinAndInputs = (nextPin: ReportProblemCoordinates | null) => {
    setProblemPin(nextPin);
    setCoordError(null);
    if (nextPin) {
      setLatInput(nextPin.latitude.toFixed(5));
      setLngInput(nextPin.longitude.toFixed(5));
    } else {
      setLatInput("");
      setLngInput("");
    }
  };

  const handleManualCoordChange = (field: "lat" | "lng", rawValue: string) => {
    const nextLatStr = field === "lat" ? rawValue : latInput;
    const nextLngStr = field === "lng" ? rawValue : lngInput;
    if (field === "lat") setLatInput(rawValue);
    else setLngInput(rawValue);

    const trimmedLat = nextLatStr.trim();
    const trimmedLng = nextLngStr.trim();
    if (!trimmedLat && !trimmedLng) {
      setCoordError(null);
      return;
    }

    if (!trimmedLat || !trimmedLng) {
      setCoordError(null);
      return;
    }

    const parsedLat = Number(trimmedLat);
    const parsedLng = Number(trimmedLng);
    if (
      !Number.isFinite(parsedLat) ||
      !Number.isFinite(parsedLng) ||
      parsedLat < -90 ||
      parsedLat > 90 ||
      parsedLng < -180 ||
      parsedLng > 180
    ) {
      setCoordError("Koordinat tidak valid. Latitude harus -90 s.d. 90 dan Longitude -180 s.d. 180.");
      return;
    }

    setCoordError(null);
    setProblemPin({
      latitude: parsedLat,
      longitude: parsedLng,
      isCustomPin: true,
    });
  };

  const handleSelectProject = (project: PublicProjectSummary) => {
    if (lockedProject) return;
    setValue("projectId", project.id, { shouldValidate: true });
    setProjectSearch(project.name);
    setIsProjectDropdownOpen(false);
    setHighlightedIndex(0);

    if (hasValidProjectCoordinates(project)) {
      syncPinAndInputs({
        latitude: project.latitude,
        longitude: project.longitude,
        isCustomPin: false,
      });
    } else {
      syncPinAndInputs(null);
    }
  };

  const handleClearProject = () => {
    if (lockedProject) return;
    setValue("projectId", "", { shouldValidate: true });
    setProjectSearch("");
    syncPinAndInputs(null);
    setHighlightedIndex(0);
    setIsProjectDropdownOpen(true);
  };

  const handleResetPinToProject = () => {
    if (!selectedProject || !hasValidProjectCoordinates(selectedProject)) return;
    syncPinAndInputs({
      latitude: selectedProject.latitude,
      longitude: selectedProject.longitude,
      isCustomPin: false,
    });
  };

  const handleComboboxKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isProjectDropdownOpen && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      setIsProjectDropdownOpen(true);
      return;
    }

    if (!isProjectDropdownOpen || filteredProjects.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % filteredProjects.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + filteredProjects.length) % filteredProjects.length);
    } else if (event.key === "Enter") {
      const target = filteredProjects[highlightedIndex];
      if (target) {
        event.preventDefault();
        handleSelectProject(target);
      }
    }
  };

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    if (
      !ALLOWED_REPORT_PHOTO_TYPES.includes(file.type as (typeof ALLOWED_REPORT_PHOTO_TYPES)[number])
    ) {
      setPhotoError("Format foto harus JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_REPORT_PHOTO_SIZE_BYTES) {
      setPhotoError(`Ukuran foto maksimal ${MAX_REPORT_PHOTO_SIZE_MB} MB.`);
      event.target.value = "";
      return;
    }

    if (photo?.previewUrl) {
      URL.revokeObjectURL(photo.previewUrl);
    }

    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    setPhoto({
      file,
      fileName: file.name,
      sizeLabel: `${sizeMb} MB`,
      previewUrl: URL.createObjectURL(file),
    });
  };

  const handleRemovePhoto = () => {
    if (photo?.previewUrl) {
      URL.revokeObjectURL(photo.previewUrl);
    }
    setPhoto(null);
    setPhotoError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const onSubmit = async (values: CreateReportInput) => {
    if (isSubmitting) return;
    if (coordError) {
      setSubmitError(coordError);
      return;
    }
    setSubmitError(null);

    const effectiveProjectId = lockedProject ? lockedProject.id : values.projectId;
    const trimmedLocation = values.location.trim();
    const hasEmbeddedCoords = /(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/.test(trimmedLocation);
    const parsedLat = Number(latInput.trim());
    const parsedLng = Number(lngInput.trim());
    const hasManualCoords =
      latInput.trim().length > 0 &&
      lngInput.trim().length > 0 &&
      Number.isFinite(parsedLat) &&
      Number.isFinite(parsedLng) &&
      parsedLat >= -90 &&
      parsedLat <= 90 &&
      parsedLng >= -180 &&
      parsedLng <= 180;
    const activeCoords = hasManualCoords
      ? { latitude: parsedLat, longitude: parsedLng }
      : problemPin
        ? { latitude: problemPin.latitude, longitude: problemPin.longitude }
        : null;

    const formattedLocation =
      activeCoords && !hasEmbeddedCoords
        ? `${trimmedLocation} (${activeCoords.latitude.toFixed(5)}, ${activeCoords.longitude.toFixed(5)})`
        : trimmedLocation;

    const result = await submitUserReportToSupabase({
      projectId: effectiveProjectId,
      title: values.title,
      category: values.category,
<<<<<<< HEAD
      location: values.location,
      latitude: problemPin?.latitude ?? null,
      longitude: problemPin?.longitude ?? null,
=======
      location: formattedLocation,
>>>>>>> user
      description: values.description,
      photoFile: photo?.file ?? null,
    });

    if (!result.ok) {
      if (result.isUnauthenticated) {
        const search = searchParams.toString();
        const currentUrl = search ? `${pathname}?${search}` : pathname;
        router.replace(`/login?next=${encodeURIComponent(currentUrl)}`);
        return;
      }
      setSubmitError(result.errorMessage);
      return;
    }

    setSubmittedTitle(values.title);
    setSubmittedReportId(result.reportId);
    setIsSubmittedSuccess(true);
    router.refresh();
    router.push(`/user/reports/${result.reportId}?submitted=1`);
  };

  const handleCreateAnother = () => {
    reset({
      projectId: lockedProject?.id ?? "",
      title: "",
      category: "",
      location: "",
      incidentDate: "",
      description: "",
    });
    setProjectSearch(lockedProject?.name ?? "");
    setIsProjectDropdownOpen(false);
    syncPinAndInputs(
      lockedProject && hasValidProjectCoordinates(lockedProject)
        ? {
            latitude: lockedProject.latitude,
            longitude: lockedProject.longitude,
            isCustomPin: false,
          }
        : null
    );
    handleRemovePhoto();
    setSubmitError(null);
    setSubmittedReportId(null);
    setIsSubmittedSuccess(false);
    setSubmittedTitle("");
  };

  if (isSubmittedSuccess) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-emerald-200 bg-card p-6 sm:p-8">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <h1 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
                Laporan Berhasil Dikirim
              </h1>
              <p className="text-sm text-muted-foreground">
                Laporan{" "}
                <span className="font-semibold text-foreground">&ldquo;{submittedTitle}&rdquo;</span>{" "}
                telah tersimpan di sistem dan sedang menunggu verifikasi instansi terkait.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {submittedReportId && (
              <Link
                href={`/user/reports/${submittedReportId}`}
                className={buttonVariants({ variant: "default", size: "default" })}
              >
                Lihat Detail Laporan
              </Link>
            )}
            <Link
              href="/user/reports"
              className={buttonVariants({ variant: "outline", size: "default" })}
            >
              Daftar Laporan Saya
            </Link>
            <Button type="button" variant="ghost" size="default" onClick={handleCreateAnother}>
              <FilePlus2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Buat Laporan Lain</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <header className="space-y-3">
        <Link
          href="/user/reports"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>Kembali ke Laporan Saya</span>
        </Link>

        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Buat Laporan
          </h1>
          <p className="text-sm text-muted-foreground">
            Sampaikan kendala pelaksanaan atau kondisi lapangan proyek pembangunan aktif di Bali
            kepada instansi terkait.
          </p>
        </div>
      </header>

      {blockedPlannedProject && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-xs text-amber-950 sm:flex-row sm:items-center"
        >
          <div className="space-y-0.5">
            <p className="font-bold">
              Proyek &ldquo;{blockedPlannedProject.name}&rdquo; masih dalam tahap perencanaan
            </p>
            <p className="text-amber-900/90">
              Proyek perencanaan belum dapat dilaporkan kendala konstruksinya, tetapi Anda dapat
              menyampaikan masukan atau memilih proyek aktif lain di bawah ini.
            </p>
          </div>
          <Link
            href={`/projects/${encodeURIComponent(blockedPlannedProject.code)}?feedback=open`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "shrink-0 bg-card")}
          >
            Berikan Masukan
          </Link>
        </div>
      )}

      {/* 2. Short Reporting Guidelines */}
      <section
        aria-label="Petunjuk pelaporan"
        className="rounded-2xl border border-border bg-card p-4 sm:p-5"
      >
        <div className="flex items-start gap-3">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-primary"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div className="space-y-2">
            <h2 className="text-xs font-bold text-foreground">Panduan Singkat Pelaporan</h2>
            <ul className="grid grid-cols-1 gap-x-6 gap-y-1 text-xs text-muted-foreground sm:grid-cols-2">
              <li>• Cari dan pilih proyek pembangunan yang relevan pada kolom pencarian.</li>
              <li>• Sesuaikan titik lokasi masalah pada peta bila diperlukan.</li>
              <li>• Tentukan tanggal kejadian dan uraikan kendala secara objektif.</li>
              <li>• Sertakan foto kondisi lapangan bila tersedia.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Form + Sticky Summary Grid */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
      >
        {/* Left: Form Inputs */}
        <div className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:col-span-7">
          {/* A. Unified Searchable Project Combobox or Locked Project */}
          <div ref={comboboxRef} className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="report-project-search" className="block text-xs font-bold text-foreground">
                Proyek Terkait <span className="text-primary">*</span>
              </label>
              {lockedProject && (
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  <Lock className="h-2.5 w-2.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Otomatis terpilih</span>
                </span>
              )}
            </div>

            <input type="hidden" {...register("projectId")} />

            {lockedProject ? (
              <div
                aria-label="Proyek terkait terkunci"
                className="flex min-h-10 items-center gap-3 rounded-xl border border-border bg-muted/50 px-3.5 py-2 text-sm font-medium text-foreground"
              >
                <Building2
                  className="h-4 w-4 shrink-0 text-muted-foreground"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-foreground">{lockedProject.name}</p>
                  <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {lockedProject.code} · {lockedProject.region}
                  </p>
                </div>
              </div>
            ) : (
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <Input
                id="report-project-search"
                type="text"
                role="combobox"
                aria-expanded={isProjectDropdownOpen}
                aria-controls="report-project-listbox"
                aria-autocomplete="list"
                aria-invalid={Boolean(errors.projectId)}
                value={projectSearch}
                onFocus={() => setIsProjectDropdownOpen(true)}
                onKeyDown={handleComboboxKeyDown}
                onChange={(e) => {
                  const nextText = e.target.value;
                  setProjectSearch(nextText);
                  setHighlightedIndex(0);
                  setIsProjectDropdownOpen(true);
                  if (selectedProject && nextText !== selectedProject.name) {
                    setValue("projectId", "", { shouldValidate: false });
                    setProblemPin(null);
                  }
                }}
                placeholder="Cari & pilih proyek (nama proyek, kode, atau kabupaten)..."
                className={cn(
                  "h-10 pr-16 pl-9 text-sm",
                  errors.projectId && "border-destructive focus-visible:ring-destructive"
                )}
              />

              <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1">
                {(projectSearch || selectedProject) && (
                  <button
                    type="button"
                    onClick={handleClearProject}
                    aria-label="Hapus pilihan proyek"
                    className="flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsProjectDropdownOpen((prev) => !prev)}
                  aria-label="Buka daftar proyek"
                  className="flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform duration-150",
                      isProjectDropdownOpen && "rotate-180"
                    )}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* Searchable Dropdown Options */}
              {isProjectDropdownOpen && (
                <ul
                  id="report-project-listbox"
                  role="listbox"
                  aria-label="Daftar proyek pembangunan"
                  className="absolute z-40 mt-1.5 max-h-64 w-full overflow-y-auto rounded-2xl border border-border bg-card p-1.5 shadow-xl"
                >
                  {filteredProjects.length === 0 ? (
                    <li className="px-3 py-4 text-center text-xs text-muted-foreground">
                      Tidak ada proyek yang cocok dengan pencarian &ldquo;{projectSearch}&rdquo;.
                    </li>
                  ) : (
                    filteredProjects.map((project, index) => {
                      const isSelected = selectedProject?.id === project.id;
                      const isHighlighted = highlightedIndex === index;

                      return (
                        <li
                          key={project.id}
                          role="option"
                          aria-selected={isSelected}
                        >
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onMouseEnter={() => setHighlightedIndex(index)}
                            onClick={() => handleSelectProject(project)}
                            className={cn(
                              "flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors",
                              isSelected
                                ? "bg-foreground text-background"
                                : isHighlighted
                                  ? "bg-muted text-foreground"
                                  : "text-foreground hover:bg-muted/70"
                            )}
                          >
                            <div className="min-w-0 space-y-0.5">
                              <p className="line-clamp-1 text-xs font-bold">{project.name}</p>
                              <p
                                className={cn(
                                  "text-[11px]",
                                  isSelected ? "text-zinc-200" : "text-muted-foreground"
                                )}
                              >
                                <span className="font-mono">{project.code}</span> · {project.region}
                              </p>
                            </div>
                            {isSelected && (
                              <Check
                                className="mt-0.5 h-4 w-4 shrink-0"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              )}
            </div>
            )}

            {errors.projectId && (
              <p className="text-xs font-medium text-destructive">{errors.projectId.message}</p>
            )}
          </div>

          {/* B. Interactive Map: Lokasi Proyek & Titik Permasalahan */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <MapPin className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                <span>Lokasi Masalah di Peta</span>
              </div>

              {selectedProject && problemPin?.isCustomPin && (
                <button
                  type="button"
                  onClick={handleResetPinToProject}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RotateCcw className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                  <span>Reset ke posisi proyek</span>
                </button>
              )}
            </div>

            <div className="relative h-56 w-full overflow-hidden rounded-2xl border border-border bg-muted sm:h-64">
              <ReportProjectLocationMap
                projectName={selectedProject?.name ?? null}
                projectRegion={selectedProject?.region ?? null}
                projectCenter={
                  selectedProject && hasValidProjectCoordinates(selectedProject)
                    ? {
                        latitude: selectedProject.latitude,
                        longitude: selectedProject.longitude,
                      }
                    : null
                }
                pinPosition={problemPin}
                onPinPositionChange={syncPinAndInputs}
              />

              {!selectedProject && (
                <div className="pointer-events-none absolute inset-x-3 bottom-3 z-[400] flex justify-center">
                  <span className="rounded-full border border-border bg-card/95 px-3 py-1.5 text-[11px] font-medium text-foreground shadow-sm backdrop-blur-sm">
                    Pilih proyek di atas untuk melihat referensi lokasi proyek di peta.
                  </span>
                </div>
              )}
            </div>

            {/* Coordinate Inputs (auto-filled on map click & editable manually) */}
            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="report-latitude" className="block text-xs font-bold text-foreground">
                  Latitude (Lintang)
                </label>
                <Input
                  id="report-latitude"
                  type="text"
                  inputMode="decimal"
                  value={latInput}
                  onChange={(e) => handleManualCoordChange("lat", e.target.value)}
                  placeholder="Contoh: -8.67046"
                  aria-invalid={Boolean(coordError)}
                  className={cn(
                    "font-mono text-xs tabular-nums",
                    coordError && "border-destructive focus-visible:ring-destructive"
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="report-longitude" className="block text-xs font-bold text-foreground">
                  Longitude (Bujur)
                </label>
                <Input
                  id="report-longitude"
                  type="text"
                  inputMode="decimal"
                  value={lngInput}
                  onChange={(e) => handleManualCoordChange("lng", e.target.value)}
                  placeholder="Contoh: 115.21263"
                  aria-invalid={Boolean(coordError)}
                  className={cn(
                    "font-mono text-xs tabular-nums",
                    coordError && "border-destructive focus-visible:ring-destructive"
                  )}
                />
              </div>
            </div>
            {coordError ? (
              <p className="text-xs font-medium text-destructive">{coordError}</p>
            ) : (
              <p className="text-[11px] text-muted-foreground">
                Klik langsung pada peta untuk mengisi koordinat titik masalah secara otomatis, atau ketik manual.
              </p>
            )}

            {/* Required Text Location Input (matches public.reports.location) */}
            <div className="space-y-1.5 pt-1">
              <label htmlFor="report-location" className="block text-xs font-bold text-foreground">
                Lokasi Masalah (Teks) <span className="text-primary">*</span>
              </label>
              <Input
                id="report-location"
                placeholder="Contoh: Jl. Imam Bonjol No. 118, Denpasar Barat (depan simpang pertokoan)"
                aria-invalid={Boolean(errors.location)}
                className={cn(errors.location && "border-destructive focus-visible:ring-destructive")}
                {...register("location")}
              />
              {errors.location ? (
                <p className="text-xs font-medium text-destructive">{errors.location.message}</p>
              ) : (
                <p className="text-[11px] text-muted-foreground">
                  Tuliskan nama jalan, desa/kelurahan, kecamatan, atau patokan lokasi yang mudah dikenali.
                </p>
              )}
            </div>
          </div>

          {/* C. Judul Laporan, Kategori & D. Tanggal Kejadian (Date Picker) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="report-title" className="block text-xs font-bold text-foreground">
                Judul Laporan <span className="text-primary">*</span>
              </label>
              <Input
                id="report-title"
                placeholder="Contoh: Penutup galian saluran bergeser di depan simpang"
                aria-invalid={Boolean(errors.title)}
                className={cn(errors.title && "border-destructive focus-visible:ring-destructive")}
                {...register("title")}
              />
              {errors.title && (
                <p className="text-xs font-medium text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="report-category" className="block text-xs font-bold text-foreground">
                Kategori Laporan <span className="text-primary">*</span>
              </label>
              <input type="hidden" {...register("category")} />
              <FilterDropdown
                id="report-category"
                ariaLabel="Kategori laporan"
                value={liveValues.category ?? ""}
                defaultValue=""
                placeholder="Pilih kategori..."
                hasError={Boolean(errors.category)}
                options={REPORT_ISSUE_CATEGORIES.map((category) => ({
                  value: category,
                  label: category,
                }))}
                onChange={(nextCategory) =>
                  setValue("category", nextCategory, { shouldValidate: true })
                }
                triggerClassName="h-10 bg-card"
              />
              {errors.category && (
                <p className="text-xs font-medium text-destructive">{errors.category.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="report-incident-date"
                className="block text-xs font-bold text-foreground"
              >
                Tanggal Kejadian (Opsional)
              </label>
              <input type="hidden" {...register("incidentDate")} />
              <ReportIncidentDatePicker
                id="report-incident-date"
                value={liveValues.incidentDate ?? ""}
                hasError={Boolean(errors.incidentDate)}
                onChange={(nextIsoDate) =>
                  setValue("incidentDate", nextIsoDate, { shouldValidate: true })
                }
              />
              {errors.incidentDate && (
                <p className="text-xs font-medium text-destructive">{errors.incidentDate.message}</p>
              )}
            </div>
          </div>

          {/* E. Uraian Permasalahan */}
          <div className="space-y-1.5">
            <label
              htmlFor="report-description"
              className="block text-xs font-bold text-foreground"
            >
              Uraian Permasalahan <span className="text-primary">*</span>
            </label>

            <textarea
              id="report-description"
              rows={5}
              placeholder="Contoh: Pelat baja penutup galian saluran di depan Jl. Imam Bonjol No. 118 bergeser sekitar 20 cm setelah hujan deras sehingga berisiko bagi pengendara motor."
              aria-invalid={Boolean(errors.description)}
              className={cn(
                "w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                errors.description && "border-destructive focus-visible:ring-destructive"
              )}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs font-medium text-destructive">{errors.description.message}</p>
            )}
          </div>

          {/* F. Foto Bukti */}
          <div className="space-y-2">
            <label htmlFor="report-photo" className="block text-xs font-bold text-foreground">
              Foto Bukti (Opsional)
            </label>

            {!photo ? (
              <label
                htmlFor="report-photo"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 px-4 py-6 text-center transition-colors hover:bg-muted/70"
              >
                <ImagePlus
                  className="h-6 w-6 text-muted-foreground"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-foreground">
                    Pilih foto kondisi lapangan
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Format JPG, PNG, atau WebP · Maksimal {MAX_REPORT_PHOTO_SIZE_MB} MB
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  id="report-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />
              </label>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-border bg-muted/40">
                <div className="relative aspect-[16/10] w-full bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.previewUrl}
                    alt="Pratinjau foto bukti laporan"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{photo.fileName}</p>
                    <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                      {photo.sizeLabel}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRemovePhoto}
                    className="shrink-0 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>Hapus Foto</span>
                  </Button>
                </div>
              </div>
            )}

            {photoError && <p className="text-xs font-medium text-destructive">{photoError}</p>}
          </div>
        </div>

        {/* Right: Sticky Live Project & Report Summary + Submit */}
        <aside
          aria-label="Ringkasan proyek dan laporan"
          className="space-y-4 rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-20 lg:col-span-5 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto"
        >
          <div className="border-b border-border pb-3">
            <h2 className="font-heading text-base font-bold text-foreground">
              Ringkasan Proyek &amp; Laporan
            </h2>
            <p className="text-xs text-muted-foreground">
              Mengikuti pratinjau proyek serta rincian laporan yang Anda isi sebelum dikirim.
            </p>
          </div>

          <dl className="space-y-3 text-xs">
            {/* Selected Project Card */}
            <div className="rounded-xl bg-muted/60 p-3">
              <dt className="text-[11px] font-medium text-muted-foreground">Proyek Terkait</dt>
              {selectedProject ? (
                <dd className="mt-1 space-y-1">
                  <p className="font-bold leading-snug text-foreground">{selectedProject.name}</p>
                  <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {selectedProject.code} · {selectedProject.region}
                  </p>
                  <p className="text-[11px] text-muted-foreground">{selectedProject.agency}</p>
                </dd>
              ) : (
                <dd className="mt-1 font-medium text-muted-foreground">Belum dipilih</dd>
              )}
            </div>

            <div>
              <dt className="text-muted-foreground">Lokasi Masalah</dt>
              <dd className="mt-0.5 font-semibold text-foreground">
                {liveValues.location?.trim() || "Belum diisi"}
              </dd>
            </div>

            <div>
              <dt className="text-muted-foreground">Judul Laporan</dt>
              <dd className="mt-0.5 font-semibold text-foreground">
                {liveValues.title?.trim() || "Belum diisi"}
              </dd>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-muted-foreground">Kategori</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {liveValues.category || "Belum dipilih"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Tanggal Kejadian</dt>
                <dd className="mt-0.5 font-mono font-semibold text-foreground tabular-nums">
                  {liveValues.incidentDate ? formatDateId(liveValues.incidentDate) : "Belum dipilih"}
                </dd>
              </div>
            </div>

            <div>
              <dt className="text-muted-foreground">Uraian Permasalahan</dt>
              <dd className="mt-0.5 line-clamp-4 leading-relaxed text-foreground">
                {liveValues.description?.trim() || "Belum diisi"}
              </dd>
            </div>

            <div>
              <dt className="text-muted-foreground">Foto Bukti</dt>
              <dd className="mt-1">
                {photo ? (
                  <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/40 p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.previewUrl}
                      alt="Miniatur foto bukti"
                      className="h-10 w-14 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">{photo.fileName}</p>
                      <p className="font-mono text-[10px] text-muted-foreground tabular-nums">
                        {photo.sizeLabel}
                      </p>
                    </div>
                  </div>
                ) : (
                  <span className="font-medium text-muted-foreground">
                    Tidak ada foto dilampirkan
                  </span>
                )}
              </dd>
            </div>
          </dl>

          <div className="space-y-2.5 border-t border-border pt-4">
            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50/80 px-3 py-2.5 text-xs text-red-900"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p className="leading-relaxed font-medium">{submitError}</p>
              </div>
            )}

            <Button
              type="submit"
              variant="default"
              size="default"
              disabled={isSubmitting}
              className="w-full"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Mengirim Laporan...</span>
                </>
              ) : (
                <span>Kirim Laporan</span>
              )}
            </Button>
            <p className="text-center text-[11px] text-muted-foreground">
              Laporan akan diteruskan ke instansi terkait untuk diverifikasi.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
