"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertTriangle,
  ArrowLeft,
  Calculator,
  CheckCircle2,
  ExternalLink,
  FileText,
  History,
  Loader2,
  Plus,
  Receipt,
  Trash2,
  Upload,
  Wallet,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { GovernmentSelect } from "@/components/government/government-select";
import {
  formatCurrencyFull,
  formatPercentage,
} from "@/lib/helpers/format-currency";
import { formatDateId } from "@/lib/helpers/format-date";
import {
  budgetExpenditureSchema,
  projectBudgetSchema,
  type BudgetExpenditureValues,
  type ProjectBudgetValues,
} from "@/lib/validations/project.schema";
import {
  addGovernmentBudgetDocumentAsync,
  addGovernmentBudgetExpenditureAsync,
  removeGovernmentBudgetDocumentAsync,
  removeGovernmentBudgetExpenditureAsync,
  updateGovernmentProjectBudgetAsync,
} from "@/services/government/government.service";
import { uploadGovernmentProjectFile } from "@/services/government/government-storage.service";
import { notifyGovernment } from "@/services/government/government-toast";
import {
  refreshGovernmentStore,
  useGovernmentDemoStore,
} from "@/services/government/use-government-demo";
import type { GovernmentProject } from "@/services/government/government-demo.types";
import type { BudgetAllocationCategory } from "@/types/project.types";

type BudgetFormInput = z.input<typeof projectBudgetSchema>;
type ExpenditureFormInput = z.input<typeof budgetExpenditureSchema>;

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const BUDGET_DOC_TYPES = ["RAB", "DPA", "Laporan Realisasi", "Adendum Anggaran", "SP2D / BAPP"];

function sumCategoryAllocated(items: BudgetAllocationCategory[]): number {
  return items.reduce((acc, item) => acc + Math.max(0, Number(item.allocated) || 0), 0);
}

function BudgetFormInner({ project }: { project: GovernmentProject }) {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isMutatingExtra, setIsMutatingExtra] = useState(false);
  const [categories, setCategories] = useState<BudgetAllocationCategory[]>(
    project.budgetData.categories
  );
  const [newCategoryName, setNewCategoryName] = useState("");

  // Budget document local form state
  const [bDocTitle, setBDocTitle] = useState("");
  const [bDocType, setBDocType] = useState("RAB");
  const [bDocSummary, setBDocSummary] = useState("");
  const [isUploadingBDoc, setIsUploadingBDoc] = useState(false);
  const [bDocFileMeta, setBDocFileMeta] = useState<{
    format: string;
    sizeLabel: string;
    fileUrl: string;
    storagePath: string;
  } | null>(null);
  const [bDocError, setBDocError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BudgetFormInput, unknown, ProjectBudgetValues>({
    resolver: zodResolver(projectBudgetSchema),
    defaultValues: {
      budgetCeiling: project.budgetCeiling,
      realization: project.realization,
      notes: "",
    },
  });

  // Sinkronkan realisasi otomatis dari perubahan pencairan termin di database
  useEffect(() => {
    setValue("realization", project.realization, { shouldValidate: true });
  }, [project.realization, setValue]);

  const {
    register: registerExp,
    control: controlExp,
    setValue: setValueExp,
    handleSubmit: handleSubmitExp,
    reset: resetExp,
    formState: { errors: expErrors, isSubmitting: isSubmittingExp },
  } = useForm<ExpenditureFormInput, unknown, BudgetExpenditureValues>({
    resolver: zodResolver(budgetExpenditureSchema),
    defaultValues: {
      title: "",
      date: new Date().toISOString().slice(0, 10),
      amount: 500_000_000,
      categoryId: project.budgetData.categories[0]?.id ?? "cat-main",
      vendor: project.contractor,
      description: "",
      documentTitle: "",
      documentType: "BAPP",
    },
  });

  const watchedExpCategoryId =
    useWatch({ control: controlExp, name: "categoryId" }) ??
    categories[0]?.id ??
    "cat-main";
  const watchedCeiling = Number(useWatch({ control, name: "budgetCeiling" })) || 0;
  const watchedRealization = Number(useWatch({ control, name: "realization" })) || 0;
  const absorptionRate =
    watchedCeiling > 0 ? (watchedRealization / watchedCeiling) * 100 : 0;
  const isOverrun = watchedCeiling > 0 && watchedRealization > watchedCeiling;
  const budgetDifference = watchedCeiling - watchedRealization;
  const hasMismatch =
    watchedCeiling > 0 && absorptionRate - project.progress >= 25;

  const totalCategoryAllocated = categories.reduce((acc, item) => acc + item.allocated, 0);
  const totalCategoryRealized = categories.reduce((acc, item) => acc + item.realized, 0);

  const handleCategoryChange = (
    catId: string,
    field: "name" | "allocated" | "realized",
    value: string
  ) => {
    const nextCategories = categories.map((cat) => {
      if (cat.id !== catId) return cat;
      if (field === "name") return { ...cat, name: value };
      return { ...cat, [field]: Math.max(0, Number(value) || 0) };
    });
    setCategories(nextCategories);
    if (field === "allocated") {
      setValue("budgetCeiling", sumCategoryAllocated(nextCategories), {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    const nextCategories: BudgetAllocationCategory[] = [
      ...categories,
      {
        id: `cat-${Date.now()}`,
        name: newCategoryName.trim(),
        allocated: 0,
        realized: 0,
      },
    ];
    setCategories(nextCategories);
    setNewCategoryName("");
    setValue("budgetCeiling", sumCategoryAllocated(nextCategories), {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const handleRemoveCategory = (catId: string) => {
    if (categories.length <= 1) return;
    const nextCategories = categories.filter((cat) => cat.id !== catId);
    setCategories(nextCategories);
    setValue("budgetCeiling", sumCategoryAllocated(nextCategories), {
      shouldValidate: true,
      shouldDirty: true,
    });
    if (watchedExpCategoryId === catId && nextCategories[0]) {
      setValueExp("categoryId", nextCategories[0].id, { shouldValidate: true });
    }
  };

  const handleSyncFromCategories = () => {
    setValue("budgetCeiling", sumCategoryAllocated(categories), {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const onSubmitBudget = async (values: ProjectBudgetValues) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    const computedCeiling =
      categories.length > 0 ? sumCategoryAllocated(categories) : values.budgetCeiling;
    const payloadValues: ProjectBudgetValues = {
      ...values,
      budgetCeiling: computedCeiling,
    };

    const result = await updateGovernmentProjectBudgetAsync(
      project.id,
      payloadValues,
      categories
    );
    if (result.error) {
      setErrorMessage(result.error);
      notifyGovernment({
        type: "error",
        title: "Gagal memperbarui anggaran",
        description: result.error,
      });
      return;
    }

    const savedCeiling = result.data?.budgetCeiling ?? computedCeiling;
    const savedRealization = result.data?.realization ?? payloadValues.realization;
    setValue("budgetCeiling", savedCeiling, { shouldValidate: true });
    setValue("realization", savedRealization, { shouldValidate: true });
    await refreshGovernmentStore();
    setSuccessMessage(
      "Pagu, realisasi anggaran, dan rincian alokasi per kategori berhasil diperbarui di database."
    );
    notifyGovernment(
      savedRealization > savedCeiling
        ? {
            type: "warning",
            title: "Anggaran diperbarui (Realisasi melebihi pagu)",
            description:
              "Data tersimpan. Proyek ditandai sebagai anomali pembengkakan anggaran.",
          }
        : {
            type: "success",
            title: "Pagu & kategori anggaran diperbarui",
            description: `Realisasi tercatat ${formatCurrencyFull(savedRealization)} dari pagu ${formatCurrencyFull(savedCeiling)}.`,
          }
    );
  };

  const onSubmitExpenditure = async (values: BudgetExpenditureValues) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    const result = await addGovernmentBudgetExpenditureAsync(
      project.id,
      values,
      true
    );
    if (result.error) {
      setErrorMessage(result.error);
      notifyGovernment({
        type: "error",
        title: "Gagal mencatat pencairan termin",
        description: result.error,
      });
      return;
    }

    const nextCategories = categories.map((cat) =>
      cat.id === values.categoryId
        ? { ...cat, realized: cat.realized + values.amount }
        : cat
    );
    setCategories(nextCategories);
    setValue("realization", watchedRealization + values.amount, {
      shouldValidate: true,
    });
    await refreshGovernmentStore();

    setSuccessMessage(
      `Catatan pencairan "${values.title}" berhasil ditambahkan dan realisasi anggaran diperbarui.`
    );
    notifyGovernment({
      type: "success",
      title: "Pencairan termin dicatat",
      description: `${values.title} (${formatCurrencyFull(values.amount)}).`,
    });
    resetExp({
      title: "",
      date: new Date().toISOString().slice(0, 10),
      amount: 500_000_000,
      categoryId: nextCategories[0]?.id ?? "cat-main",
      vendor: project.contractor,
      description: "",
      documentTitle: "",
      documentType: "BAPP",
    });
  };

  const handleRemoveExpenditure = async (expenditureId: string) => {
    const target = project.budgetData.expenditures.find(
      (item) => item.id === expenditureId
    );
    setIsMutatingExtra(true);
    setErrorMessage(null);
    try {
      const result = await removeGovernmentBudgetExpenditureAsync(
        project.id,
        expenditureId
      );
      if (result.error) {
        setErrorMessage(result.error);
        notifyGovernment({
          type: "error",
          title: "Gagal menghapus pencairan",
          description: result.error,
        });
        return;
      }
      if (target) {
        setCategories((prev) =>
          prev.map((cat) =>
            cat.id === target.categoryId
              ? { ...cat, realized: Math.max(0, cat.realized - target.amount) }
              : cat
          )
        );
        setValue("realization", Math.max(0, watchedRealization - target.amount), {
          shouldValidate: true,
        });
      }
      await refreshGovernmentStore();
      notifyGovernment({
        type: "success",
        title: "Catatan pencairan dihapus",
        description: target
          ? `"${target.title}" telah dihapus dan realisasi disesuaikan.`
          : "Catatan pencairan berhasil dihapus.",
      });
    } finally {
      setIsMutatingExtra(false);
    }
  };

  const handleBudgetDocFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setBDocError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setBDocError("Dokumen anggaran (RAB/DPA/SP2D) wajib berformat PDF.");
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setBDocError("Ukuran dokumen anggaran maksimal 5 MB.");
      return;
    }

    setIsUploadingBDoc(true);
    try {
      const uploaded = await uploadGovernmentProjectFile(file, "budget");
      if (uploaded.error || !uploaded.data) {
        setBDocError(uploaded.error ?? "Gagal mengunggah dokumen PDF.");
        return;
      }

      setBDocFileMeta({
        format: "PDF",
        sizeLabel: uploaded.data.fileSizeLabel,
        fileUrl: uploaded.data.publicUrl,
        storagePath: uploaded.data.storagePath,
      });

      if (!bDocTitle.trim()) {
        setBDocTitle(file.name.replace(/\.[^.]+$/, ""));
      }
      notifyGovernment({
        type: "success",
        title: "File PDF diunggah",
        description: `${uploaded.data.fileName} berhasil disimpan di Storage.`,
      });
    } finally {
      setIsUploadingBDoc(false);
      event.target.value = "";
    }
  };

  const handleAddBudgetDoc = async () => {
    setBDocError(null);
    setErrorMessage(null);
    if (bDocTitle.trim().length < 4) {
      setBDocError("Judul dokumen anggaran minimal 4 karakter.");
      return;
    }
    if (!bDocFileMeta?.fileUrl) {
      setBDocError("Pilih dan unggah berkas PDF terlebih dahulu sebelum menyimpan.");
      return;
    }

    setIsMutatingExtra(true);
    try {
      const result = await addGovernmentBudgetDocumentAsync(project.id, {
        title: bDocTitle.trim(),
        docType: bDocType,
        format: bDocFileMeta.format,
        sizeLabel: bDocFileMeta.sizeLabel,
        fileUrl: bDocFileMeta.fileUrl,
        storagePath: bDocFileMeta.storagePath,
        summary:
          bDocSummary.trim() ||
          `Dokumen ${bDocType} resmi yang diterbitkan untuk transparansi anggaran proyek.`,
      });

      if (result.error) {
        setBDocError(result.error);
        notifyGovernment({
          type: "error",
          title: "Gagal menambahkan dokumen anggaran",
          description: result.error,
        });
        return;
      }

      const addedTitle = bDocTitle.trim();
      await refreshGovernmentStore();
      setBDocTitle("");
      setBDocSummary("");
      setBDocFileMeta(null);
      setSuccessMessage("Dokumen anggaran berhasil ditambahkan.");
      notifyGovernment({
        type: "success",
        title: "Dokumen anggaran ditambahkan",
        description: `${bDocType} — "${addedTitle}".`,
      });
    } finally {
      setIsMutatingExtra(false);
    }
  };

  const handleRemoveBudgetDoc = async (docId: string) => {
    const target = project.budgetData.documents.find((item) => item.id === docId);
    setIsMutatingExtra(true);
    setErrorMessage(null);
    try {
      const result = await removeGovernmentBudgetDocumentAsync(project.id, docId);
      if (result.error) {
        setErrorMessage(result.error);
        notifyGovernment({
          type: "error",
          title: "Gagal menghapus dokumen anggaran",
          description: result.error,
        });
        return;
      }
      await refreshGovernmentStore();
      notifyGovernment({
        type: "success",
        title: "Dokumen anggaran dihapus",
        description: target
          ? `"${target.title}" telah dihapus dari daftar dokumen anggaran.`
          : "Dokumen anggaran berhasil dihapus.",
      });
    } finally {
      setIsMutatingExtra(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{successMessage}</span>
          </div>
        )}

        {/* 1. Pagu, Realisasi & Alokasi Kategori */}
        <form
          data-tutorial-target="gov-budget-summary"
          onSubmit={handleSubmit(onSubmitBudget)}
          className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6"
          noValidate
        >
          <div>
            <h2 className="text-base font-bold text-foreground">
              Pagu, Realisasi &amp; Rincian Alokasi per Kategori
            </h2>
            <p className="mt-1 text-xs font-medium text-zinc-600">
              Selaras dengan tab Anggaran &amp; Serapan di halaman publik. Perubahan pagu otomatis
              dicatat pada Riwayat Revisi Pagu.
            </p>
          </div>

          {isOverrun && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm font-medium text-red-900"
            >
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                strokeWidth={1.75}
              />
              <div>
                <p className="font-bold text-red-900">
                  Peringatan Anomali: Realisasi Melebihi Pagu (Budget Overrun)
                </p>
                <p className="mt-0.5 text-xs font-medium text-red-800 tabular-nums">
                  Realisasi melebihi pagu sebesar{" "}
                  <span className="font-bold">
                    {formatCurrencyFull(Math.abs(budgetDifference))}
                  </span>{" "}
                  ({formatPercentage(absorptionRate, 1)}). Proyek akan otomatis ditandai Risiko
                  Tinggi di portal publik.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="budgetCeiling"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Pagu Anggaran Total (Rp)
              </label>
              <Input
                id="budgetCeiling"
                type="number"
                step={1000000}
                className="font-bold tabular-nums"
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
                htmlFor="realization"
                className="mb-1.5 block text-xs font-bold text-foreground"
              >
                Realisasi Anggaran Total (Rp)
              </label>
              <Input
                id="realization"
                type="number"
                readOnly
                className="bg-secondary/60 font-bold tabular-nums"
                {...register("realization")}
              />
              <p className="mt-1 text-[11px] font-medium text-zinc-500">
                Realisasi dihitung otomatis dari riwayat pencairan termin di bawah.
              </p>
              {errors.realization && (
                <p className="mt-1 text-xs font-medium text-primary">
                  {errors.realization.message}
                </p>
              )}
            </div>
          </div>

          {/* Editor Rincian Kategori */}
          <div
            data-tutorial-target="gov-budget-categories"
            className="space-y-3 rounded-xl border border-border bg-secondary/40 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-foreground">
                  Rincian Pos Belanja / Kategori Anggaran
                </p>
                <p className="text-[11px] font-medium text-zinc-600 tabular-nums">
                  Jumlah alokasi: {formatCurrencyFull(totalCategoryAllocated)} · Jumlah realisasi:{" "}
                  {formatCurrencyFull(totalCategoryRealized)}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSyncFromCategories}
              >
                <Calculator className="h-3.5 w-3.5" strokeWidth={1.75} />
                Hitung Total dari Kategori
              </Button>
            </div>

            <div className="space-y-2.5">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="grid grid-cols-1 gap-2 rounded-xl border border-border bg-card p-3 sm:grid-cols-12 sm:items-center"
                >
                  <div className="sm:col-span-5">
                    <label className="mb-1 block text-[11px] font-medium text-zinc-600">
                      Nama Pos Anggaran
                    </label>
                    <Input
                      value={cat.name}
                      onChange={(event) =>
                        handleCategoryChange(cat.id, "name", event.target.value)
                      }
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-[11px] font-medium text-zinc-600">
                      Alokasi (Rp)
                    </label>
                    <Input
                      type="number"
                      step={1000000}
                      value={cat.allocated}
                      onChange={(event) =>
                        handleCategoryChange(cat.id, "allocated", event.target.value)
                      }
                      className="h-9 text-xs tabular-nums"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-[11px] font-medium text-zinc-600">
                      Realisasi (Rp)
                    </label>
                    <Input
                      type="number"
                      step={1000000}
                      value={cat.realized}
                      onChange={(event) =>
                        handleCategoryChange(cat.id, "realized", event.target.value)
                      }
                      className="h-9 text-xs tabular-nums"
                    />
                  </div>
                  <div className="flex justify-end sm:col-span-1 sm:pt-4">
                    <button
                      type="button"
                      onClick={() => handleRemoveCategory(cat.id)}
                      disabled={categories.length <= 1}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors duration-150 hover:bg-red-50 hover:text-primary disabled:opacity-40"
                      aria-label={`Hapus kategori ${cat.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 pt-1 sm:flex-row">
              <Input
                value={newCategoryName}
                onChange={(event) => setNewCategoryName(event.target.value)}
                placeholder="Tambah pos kategori anggaran baru..."
                className="h-9 bg-card text-xs"
              />
              <Button type="button" variant="dark" size="sm" onClick={handleAddCategory}>
                <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                Tambah Pos
              </Button>
            </div>
          </div>

          <div>
            <label htmlFor="notes" className="mb-1.5 block text-xs font-bold text-foreground">
              Catatan Pembaruan / Alasan Revisi Pagu
            </label>
            <textarea
              id="notes"
              rows={3}
              placeholder="Contoh: Penyesuaian serapan termin ke-3 sesuai Berita Acara Pemeriksaan Pekerjaan (BAPP)..."
              {...register("notes")}
              className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            />
            {errors.notes && (
              <p className="mt-1 text-xs font-medium text-primary">{errors.notes.message}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
            <Link
              href={`/government/projects/${project.id}`}
              className={buttonVariants({ variant: "outline" })}
            >
              Kembali
            </Link>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
              ) : (
                <Wallet className="h-4 w-4" strokeWidth={1.75} />
              )}
              {isSubmitting ? "Menyimpan..." : "Simpan Pagu & Kategori"}
            </Button>
          </div>
        </form>

        {/* 2. Catatan Pencairan / Pengeluaran Termin */}
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div>
            <h2 className="text-base font-bold text-foreground">
              Catatan Pencairan &amp; Pengeluaran Termin
            </h2>
            <p className="mt-1 text-xs font-medium text-zinc-600">
              Setiap pencairan yang ditambahkan akan otomatis memperbarui total realisasi dan
              tampil pada rincian pengeluaran publik.
            </p>
          </div>

          <form
            onSubmit={handleSubmitExp(onSubmitExpenditure)}
            className="space-y-3 rounded-xl border border-border bg-secondary/40 p-4"
            noValidate
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Judul Pencairan / Termin
                </label>
                <Input
                  placeholder="Contoh: Pencairan Termin III Pekerjaan U-Ditch Segmen Timur"
                  {...registerExp("title")}
                />
                {expErrors.title && (
                  <p className="mt-1 text-xs font-medium text-primary">
                    {expErrors.title.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Tanggal Pencairan
                </label>
                <Input type="date" {...registerExp("date")} />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Nominal Pencairan (Rp)
                </label>
                <Input
                  type="number"
                  step={1000000}
                  className="tabular-nums"
                  {...registerExp("amount")}
                />
                {expErrors.amount && (
                  <p className="mt-1 text-xs font-medium text-primary">
                    {expErrors.amount.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Pos Kategori Anggaran
                </label>
                <GovernmentSelect
                  value={watchedExpCategoryId}
                  onChange={(value) =>
                    setValueExp("categoryId", value, { shouldValidate: true })
                  }
                  ariaLabel="Pos Kategori Anggaran"
                  className="w-full"
                  options={categories.map((cat) => ({
                    value: cat.id,
                    label: cat.name,
                  }))}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Penerima / Vendor
                </label>
                <Input placeholder="Nama penyedia jasa" {...registerExp("vendor")} />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Nomor / Judul Bukti Pencairan (Opsional)
                </label>
                <Input
                  placeholder="Contoh: SP2D No. 0421 / BAPP Termin III"
                  {...registerExp("documentTitle")}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Jenis Bukti
                </label>
                <Input placeholder="Contoh: BAPP / SP2D" {...registerExp("documentType")} />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Keterangan Pencairan
                </label>
                <textarea
                  rows={2}
                  placeholder="Uraikan lingkup pekerjaan yang dibayarkan pada termin ini..."
                  {...registerExp("description")}
                  className="w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                />
                {expErrors.description && (
                  <p className="mt-1 text-xs font-medium text-primary">
                    {expErrors.description.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="dark" size="sm" disabled={isSubmittingExp}>
                {isSubmittingExp ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                ) : (
                  <Receipt className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                {isSubmittingExp ? "Menyimpan..." : "Catat Pencairan Termin"}
              </Button>
            </div>
          </form>

          {project.budgetData.expenditures.length === 0 ? (
            <p className="text-xs font-medium text-zinc-600">
              Belum ada catatan pencairan termin pada proyek ini.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {project.budgetData.expenditures.map((exp) => (
                <li
                  key={exp.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-start"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-foreground">{exp.title}</p>
                      <span className="rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-zinc-700">
                        {exp.categoryName}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-zinc-600">
                      {formatDateId(exp.date)} · {exp.vendor ?? project.contractor}
                      {exp.documentTitle ? ` · ${exp.documentTitle}` : ""}
                    </p>
                    <p className="mt-1 text-xs font-medium text-zinc-700">{exp.description}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 self-end sm:self-start">
                    <span className="font-mono text-sm font-bold text-foreground tabular-nums">
                      {formatCurrencyFull(exp.amount)}
                    </span>
                    <button
                      type="button"
                      disabled={isMutatingExtra}
                      onClick={() => void handleRemoveExpenditure(exp.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition-colors duration-150 hover:bg-red-50 hover:text-primary disabled:opacity-50"
                      aria-label={`Hapus pencairan ${exp.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 3. Dokumen Anggaran (DPA, Laporan Realisasi, Adendum) */}
        <section
          data-tutorial-target="gov-budget-docs"
          className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6"
        >
          <div>
            <h2 className="text-base font-bold text-foreground">
              Dokumen Anggaran (DPA, Laporan Realisasi, Adendum)
            </h2>
            <p className="mt-1 text-xs font-medium text-zinc-600">
              Unggah berkas dokumen anggaran resmi yang tampil pada bagian Transparansi Anggaran
              publik.
            </p>
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-secondary/40 p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Judul Dokumen Anggaran
                </label>
                <Input
                  value={bDocTitle}
                  onChange={(event) => setBDocTitle(event.target.value)}
                  placeholder="Contoh: Laporan Realisasi Triwulan IV Tahun 2026"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Jenis Dokumen
                </label>
                <GovernmentSelect
                  value={bDocType}
                  onChange={setBDocType}
                  ariaLabel="Jenis Dokumen"
                  className="w-full"
                  options={BUDGET_DOC_TYPES.map((typeOption) => ({
                    value: typeOption,
                    label: typeOption,
                  }))}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Ringkasan Dokumen (Opsional)
                </label>
                <Input
                  value={bDocSummary}
                  onChange={(event) => setBDocSummary(event.target.value)}
                  placeholder="Ringkasan singkat isi DPA, laporan realisasi, atau adendum..."
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary">
                  <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Pilih Berkas (PDF/XLSX, maks 5 MB)</span>
                  <input
                    type="file"
                    accept=".pdf,.xls,.xlsx,.doc,.docx"
                    onChange={handleBudgetDocFileChange}
                    className="sr-only"
                  />
                </label>
                {bDocFileMeta && (
                  <span className="text-xs font-medium text-zinc-700">
                    {bDocFileMeta.format} · {bDocFileMeta.sizeLabel}
                  </span>
                )}
              </div>

              <Button
                type="button"
                variant="dark"
                size="sm"
                disabled={isMutatingExtra || isUploadingBDoc}
                onClick={() => void handleAddBudgetDoc()}
              >
                {isMutatingExtra ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                ) : (
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                Tambah Dokumen Anggaran
              </Button>
            </div>
            {bDocError && <p className="text-xs font-medium text-primary">{bDocError}</p>}
          </div>

          {project.budgetData.documents.length === 0 ? (
            <p className="text-xs font-medium text-zinc-600">
              Belum ada dokumen anggaran yang dilampirkan.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {project.budgetData.documents.map((doc) => (
                <li
                  key={doc.id}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-border bg-background p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-primary">
                      <FileText className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground">{doc.title}</p>
                      <p className="mt-0.5 text-xs font-medium text-zinc-600">
                        {doc.docType} · {doc.format} ({doc.sizeLabel}) ·{" "}
                        {formatDateId(doc.publishedAt)}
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
                      disabled={isMutatingExtra}
                      onClick={() => void handleRemoveBudgetDoc(doc.id)}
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
      </div>

      {/* Sidebar Live Absorption Preview & Revisions */}
      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-medium text-zinc-600">Simulasi Serapan Anggaran</p>
          <p
            className={
              isOverrun
                ? "mt-1 text-3xl font-bold text-primary tabular-nums"
                : "mt-1 text-3xl font-bold text-foreground tabular-nums"
            }
          >
            {formatPercentage(absorptionRate, 1)}
          </p>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className={
                isOverrun
                  ? "h-full rounded-full bg-primary"
                  : "h-full rounded-full bg-foreground"
              }
              style={{ width: `${Math.min(absorptionRate, 100)}%` }}
            />
          </div>

          <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs font-medium text-zinc-700 tabular-nums">
            <div className="flex justify-between gap-2">
              <span className="text-zinc-600">Pagu</span>
              <span className="font-bold text-foreground">
                {formatCurrencyFull(watchedCeiling)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-zinc-600">Realisasi</span>
              <span className="font-bold text-foreground">
                {formatCurrencyFull(watchedRealization)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-zinc-600">
                {isOverrun ? "Kelebihan Pagu" : "Sisa Pagu"}
              </span>
              <span className={isOverrun ? "font-bold text-primary" : "font-bold text-foreground"}>
                {formatCurrencyFull(Math.abs(budgetDifference))}
              </span>
            </div>
            <div className="flex justify-between gap-2 border-t border-border pt-2">
              <span className="text-zinc-600">Progres Fisik Saat Ini</span>
              <span className="font-bold text-foreground">{project.progress}%</span>
            </div>
          </div>

          {hasMismatch && !isOverrun && (
            <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
              Serapan anggaran lebih tinggi &ge; 25% dibanding progres fisik ({project.progress}%).
              Indikator ketidakseimbangan serapan akan aktif.
            </p>
          )}
        </div>

        {/* Riwayat Revisi Pagu */}
        {project.budgetData.revisions.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-zinc-600" strokeWidth={1.75} />
              <h3 className="text-sm font-bold text-foreground">Riwayat Revisi Pagu</h3>
            </div>
            <ul className="mt-3 space-y-2.5 text-xs">
              {project.budgetData.revisions.map((rev) => (
                <li key={rev.id} className="rounded-xl border border-border bg-background p-3">
                  <p className="font-medium text-zinc-600">{formatDateId(rev.revisionDate)}</p>
                  <p className="mt-1 font-bold text-foreground tabular-nums">
                    {formatCurrencyFull(rev.previousCeiling)} →{" "}
                    {formatCurrencyFull(rev.revisedCeiling)}
                  </p>
                  <p className="mt-1 text-zinc-700">{rev.reason}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}

export function ProjectBudgetForm({ projectId }: { projectId: string }) {
  const store = useGovernmentDemoStore();

  if (!store) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  const project = store.projects.find((item) => item.id === projectId);

  if (!project) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <h1 className="text-lg font-bold text-foreground">Proyek tidak ditemukan</h1>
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
          href={`/government/projects/${project.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 transition-colors duration-150 hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Kembali ke Detail Proyek
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
          Kelola Anggaran, Serapan &amp; Dokumen Keuangan
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          {project.code} — {project.name}
        </p>
      </div>

      <BudgetFormInner project={project} />
    </div>
  );
}
