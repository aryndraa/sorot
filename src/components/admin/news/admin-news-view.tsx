"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Loader2,
  Newspaper,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatDateId } from "@/lib/helpers/format-date";
import { notifyAdmin } from "@/lib/toast/panel-toast";
import {
  deleteNewsAction,
  saveNewsAction,
  toggleNewsPublishAction,
} from "@/app/admin/news/actions";
import { uploadNewsImageToBucket } from "@/services/admin/admin-news-upload.service";
import type { AdminNewsItem } from "@/services/admin/admin-news.service";

const NEWS_CATEGORIES = [
  "Infrastruktur",
  "Transparansi",
  "Partisipasi Publik",
  "Pembangunan",
  "Pengumuman",
] as const;

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function AdminNewsView({ news }: { news: AdminNewsItem[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [isPending, startTransition] = useTransition();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminNewsItem | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<string>(NEWS_CATEGORIES[0]);
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("/assets/images/hero-bali-infra.jpg");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [authorName, setAuthorName] = useState("Redaksi SOROT Bali");
  const [isPublished, setIsPublished] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return news.filter((item) => {
      if (statusFilter === "published" && !item.isPublished) return false;
      if (statusFilter === "draft" && item.isPublished) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.authorName.toLowerCase().includes(q)
      );
    });
  }, [news, statusFilter, search]);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setSlug("");
    setCategory(NEWS_CATEGORIES[0]);
    setExcerpt("");
    setContent("");
    setImageUrl("/assets/images/hero-bali-infra.jpg");
    setAuthorName("Redaksi SOROT Bali");
    setIsPublished(true);
    setFormError(null);
    setIsDialogOpen(true);
  };

  const openEdit = (item: AdminNewsItem) => {
    setEditing(item);
    setTitle(item.title);
    setSlug(item.slug);
    setCategory(item.category);
    setExcerpt(item.excerpt);
    setContent(item.content);
    setImageUrl(item.imageUrl);
    setAuthorName(item.authorName);
    setIsPublished(item.isPublished);
    setFormError(null);
    setIsDialogOpen(true);
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!editing) {
      setSlug(slugify(value));
    }
  };

  const handleImageFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFormError(null);
    setIsUploadingImage(true);
    try {
      const result = await uploadNewsImageToBucket(file);
      if (result.error || !result.publicUrl) {
        const msg = result.error ?? "Gagal mengunggah gambar.";
        setFormError(msg);
        notifyAdmin({ type: "error", title: "Unggah gagal", description: msg });
        return;
      }
      setImageUrl(result.publicUrl);
      notifyAdmin({
        type: "success",
        title: "Gambar diunggah",
        description: "File tersimpan di bucket news-media.",
      });
    } finally {
      setIsUploadingImage(false);
      event.target.value = "";
    }
  };

  const handleSave = () => {
    setFormError(null);
    startTransition(async () => {
      const res = await saveNewsAction({
        id: editing?.id,
        title,
        slug,
        category,
        excerpt,
        content,
        imageUrl,
        authorName,
        isPublished,
      });
      if (!res.success) {
        setFormError(res.message);
        notifyAdmin({ type: "error", title: "Gagal menyimpan berita", description: res.message });
        return;
      }
      notifyAdmin({ type: "success", title: "Berita tersimpan", description: res.message });
      setIsDialogOpen(false);
      router.refresh();
    });
  };

  const handleTogglePublish = (item: AdminNewsItem) => {
    startTransition(async () => {
      const res = await toggleNewsPublishAction(item.id, !item.isPublished);
      if (!res.success) {
        notifyAdmin({ type: "error", title: "Gagal mengubah status", description: res.message });
        return;
      }
      notifyAdmin({ type: "success", title: "Status publikasi diperbarui", description: res.message });
      router.refresh();
    });
  };

  const handleDelete = (item: AdminNewsItem) => {
    startTransition(async () => {
      const res = await deleteNewsAction(item.id);
      if (!res.success) {
        notifyAdmin({ type: "error", title: "Gagal menghapus", description: res.message });
        return;
      }
      notifyAdmin({ type: "success", title: "Berita dihapus", description: res.message });
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Kelola Berita Pembangunan
          </h1>
          <p className="mt-1 text-sm font-medium text-zinc-600">
            Publikasikan kabar perkembangan proyek, transparansi anggaran, dan informasi resmi Bali.
          </p>
        </div>

        <Button type="button" size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          Tambah Berita
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500"
            strokeWidth={1.75}
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul, kategori, penulis..."
            className="pl-9"
          />
        </div>

        <select
          aria-label="Filter status publikasi"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | "published" | "draft")}
          className="h-9 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
        >
          <option value="all">Semua Status</option>
          <option value="published">Terbit</option>
          <option value="draft">Draf</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <Newspaper className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-bold text-foreground">Belum ada berita ditemukan</p>
          <p className="mt-1 text-xs font-medium text-zinc-600">
            Tambahkan berita baru atau ubah filter pencarian Anda.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <Card key={item.id} className="border-border bg-card">
              <CardContent className="p-5 md:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={
                          item.isPublished
                            ? "rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700"
                            : "rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700"
                        }
                      >
                        {item.isPublished ? "Terbit" : "Draf"}
                      </span>
                      <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
                        {item.category}
                      </span>
                      <span className="text-xs font-medium tabular-nums text-zinc-500">
                        {formatDateId(item.publishedAt)}
                      </span>
                    </div>

                    <h2 className="mt-2 text-base font-bold text-foreground">{item.title}</h2>
                    <p className="mt-1 text-xs font-medium leading-relaxed text-zinc-600">
                      {item.excerpt}
                    </p>
                    <p className="mt-2 text-[11px] font-medium text-zinc-500">
                      Penulis: {item.authorName} · /{item.slug}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={isPending}
                      onClick={() => handleTogglePublish(item)}
                      title={item.isPublished ? "Jadikan Draf" : "Publikasikan"}
                      aria-label={item.isPublished ? "Jadikan Draf" : "Publikasikan"}
                    >
                      {item.isPublished ? (
                        <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                      ) : (
                        <Eye className="h-4 w-4" strokeWidth={1.75} />
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => openEdit(item)}
                      aria-label="Edit berita"
                    >
                      <Pencil className="h-4 w-4" strokeWidth={1.75} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={isPending}
                      onClick={() => handleDelete(item)}
                      className="text-zinc-600 hover:bg-red-50 hover:text-primary"
                      aria-label="Hapus berita"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {isDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <Card className="max-h-[90vh] w-full max-w-xl overflow-y-auto border-border bg-card shadow-xl">
            <CardContent className="p-6 md:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-foreground">
                  {editing ? "Edit Berita" : "Tambah Berita Baru"}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsDialogOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 hover:bg-secondary"
                  aria-label="Tutup dialog"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>

              <div className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-foreground">Judul Berita</label>
                  <Input
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Contoh: Progres Jembatan Penghubung Badung–Tabanan Capai 85%"
                    className="mt-1"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-foreground">Slug URL</label>
                    <Input
                      value={slug}
                      onChange={(e) => setSlug(slugify(e.target.value))}
                      placeholder="progres-jembatan-badung-tabanan"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground">Kategori</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm font-medium text-foreground focus:border-foreground focus:outline-none"
                    >
                      {NEWS_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-foreground">Penulis</label>
                    <Input
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-foreground">
                      Unggah Gambar Sampul (JPG/PNG/WebP, maks 5 MB)
                    </label>
                    <label className="mt-1 flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-secondary/40 px-3 text-xs font-bold text-foreground transition-colors hover:bg-secondary">
                      {isUploadingImage ? (
                        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                      ) : (
                        <Upload className="h-4 w-4" strokeWidth={1.75} />
                      )}
                      <span>{isUploadingImage ? "Mengunggah..." : "Pilih File Gambar"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={isUploadingImage}
                        onChange={(e) => void handleImageFileChange(e)}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                {imageUrl && (
                  <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary/40 p-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageUrl}
                      alt="Pratinjau sampul berita"
                      className="h-14 w-20 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-foreground">URL Bucket Tersimpan</p>
                      <p className="truncate text-[11px] font-medium text-zinc-600">{imageUrl}</p>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-foreground">Ringkasan Singkat</label>
                  <textarea
                    rows={2}
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="Ringkasan 1–2 kalimat untuk tampilan kartu berita..."
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground focus:border-foreground focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground">Isi Berita</label>
                  <textarea
                    rows={5}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Tuliskan isi lengkap berita..."
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground focus:border-foreground focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="h-4 w-4 rounded border-border"
                  />
                  Publikasikan langsung ke halaman publik
                </label>

                {formError && <p className="text-xs font-medium text-primary">{formError}</p>}
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  onClick={() => setIsDialogOpen(false)}
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={isPending || isUploadingImage}
                  onClick={handleSave}
                >
                  {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />}
                  Simpan Berita
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
