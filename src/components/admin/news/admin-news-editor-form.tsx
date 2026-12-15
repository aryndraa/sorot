"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bold,
  Eye,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  PenLine,
  Quote,
  Save,
  Send,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MarkdownArticleContent } from "@/components/shared/markdown-article-content";
import { notifyAdmin } from "@/lib/toast/panel-toast";
import { saveNewsAction } from "@/app/admin/news/actions";
import { uploadNewsImageToBucket } from "@/services/admin/admin-news-upload.service";
import {
  NEWS_CATEGORIES,
  NEWS_REGIONS,
  type NewsCategory,
  type NewsRegion,
} from "@/services/public/news.types";
import type {
  AdminNewsItem,
  AdminNewsProjectOption,
} from "@/services/admin/admin-news.service";
import { cn } from "@/lib/utils";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function AdminNewsEditorForm({
  initialNews,
  projects,
}: {
  initialNews?: AdminNewsItem | null;
  projects: AdminNewsProjectOption[];
}) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [isPending, startTransition] = useTransition();
  const [editorMode, setEditorMode] = useState<"write" | "preview">("write");

  const [title, setTitle] = useState(initialNews?.title ?? "");
  const [slug, setSlug] = useState(initialNews?.slug ?? "");
  const [category, setCategory] = useState<NewsCategory>(
    initialNews?.category ?? NEWS_CATEGORIES[0]
  );
  const [region, setRegion] = useState<NewsRegion>(initialNews?.region ?? NEWS_REGIONS[0]);
  const [excerpt, setExcerpt] = useState(initialNews?.excerpt ?? "");
  const [content, setContent] = useState(initialNews?.content ?? "");
  const [imageUrl, setImageUrl] = useState(
    initialNews?.imageUrl ?? "/assets/images/hero-bali-infra.jpg"
  );
  const [imageCaption, setImageCaption] = useState(initialNews?.imageCaption ?? "");
  const [authorName, setAuthorName] = useState(initialNews?.authorName ?? "Redaksi SOROT Bali");
  const [isFeatured, setIsFeatured] = useState(initialNews?.isFeatured ?? false);
  const [projectId, setProjectId] = useState(initialNews?.projectId ?? "");

  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isUploadingInline, setIsUploadingInline] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!initialNews) {
      setSlug(slugify(value));
    }
  };

  const insertAtCursor = (prefix: string, suffix = "", placeholder = "") => {
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => `${prev}${prefix}${placeholder}${suffix}`);
      return;
    }
    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const selected = content.slice(start, end) || placeholder;
    const next = `${content.slice(0, start)}${prefix}${selected}${suffix}${content.slice(end)}`;
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + prefix.length + selected.length + suffix.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setIsUploadingCover(true);
    try {
      const res = await uploadNewsImageToBucket(file);
      if (res.error || !res.publicUrl) {
        setFormError(res.error ?? "Gagal mengunggah gambar sampul.");
        notifyAdmin({ type: "error", title: "Unggah gagal", description: res.error });
        return;
      }
      setImageUrl(res.publicUrl);
      notifyAdmin({ type: "success", title: "Gambar sampul diunggah", description: "Tersimpan di bucket news-media." });
    } finally {
      setIsUploadingCover(false);
      e.target.value = "";
    }
  };

  const handleInlineImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setIsUploadingInline(true);
    try {
      const res = await uploadNewsImageToBucket(file);
      if (res.error || !res.publicUrl) {
        setFormError(res.error ?? "Gagal mengunggah gambar konten.");
        notifyAdmin({ type: "error", title: "Unggah gagal", description: res.error });
        return;
      }
      const caption = file.name.replace(/\.[^.]+$/, "");
      insertAtCursor(`\n\n![${caption}](${res.publicUrl})\n\n`);
      notifyAdmin({ type: "success", title: "Gambar disisipkan", description: "Sintaks gambar disisipkan ke editor." });
    } finally {
      setIsUploadingInline(false);
      e.target.value = "";
    }
  };

  const handleSubmit = (publish: boolean) => {
    setFormError(null);
    startTransition(async () => {
      const res = await saveNewsAction({
        id: initialNews?.id,
        title,
        slug,
        category,
        region,
        excerpt,
        content,
        imageUrl,
        imageCaption,
        authorName,
        isFeatured,
        projectId: projectId || null,
        isPublished: publish,
      });

      if (!res.success) {
        setFormError(res.message);
        notifyAdmin({ type: "error", title: "Gagal menyimpan berita", description: res.message });
        return;
      }

      notifyAdmin({
        type: "success",
        title: publish ? "Berita diterbitkan" : "Draf disimpan",
        description: res.message,
      });
      router.push("/admin/news");
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link
            href="/admin/news"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            Kembali ke Kelola Berita
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            {initialNews ? "Sunting Berita Pembangunan" : "Tulis Berita Baru"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPending || isUploadingCover || isUploadingInline}
            onClick={() => handleSubmit(false)}
          >
            <Save className="h-4 w-4" strokeWidth={1.75} />
            Simpan sebagai Draf
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={isPending || isUploadingCover || isUploadingInline}
            onClick={() => handleSubmit(true)}
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
            ) : (
              <Send className="h-4 w-4" strokeWidth={1.75} />
            )}
            Terbitkan Berita
          </Button>
        </div>
      </div>

      {formError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
        >
          {formError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Editor Workspace */}
        <div className="space-y-4 lg:col-span-8">
          <Card className="border-border bg-card">
            <CardContent className="space-y-4 p-5 md:p-6">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">Judul Berita</label>
                <Input
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Contoh: Percepatan Normalisasi Drainase Primer Kota Denpasar"
                  className="text-base font-bold"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">Ringkasan (Excerpt)</label>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Ringkasan singkat 1–2 kalimat yang tampil di kartu berita publik..."
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-foreground focus:border-foreground focus:outline-none"
                />
              </div>

              {/* Editor Mode Switch + Rich Markdown Toolbar */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold text-foreground">Konten Artikel (Markdown)</label>
                  <div className="inline-flex rounded-full border border-border bg-secondary p-0.5">
                    <button
                      type="button"
                      onClick={() => setEditorMode("write")}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-colors",
                        editorMode === "write"
                          ? "bg-foreground text-background"
                          : "text-zinc-700 hover:text-foreground"
                      )}
                    >
                      <PenLine className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Mode Tulis
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorMode("preview")}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-colors",
                        editorMode === "preview"
                          ? "bg-foreground text-background"
                          : "text-zinc-700 hover:text-foreground"
                      )}
                    >
                      <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Pratinjau Artikel
                    </button>
                  </div>
                </div>

                {editorMode === "write" ? (
                  <div className="overflow-hidden rounded-2xl border border-border bg-background">
                    <div className="flex flex-wrap items-center gap-1 border-b border-border bg-secondary/50 px-2.5 py-2">
                      <button type="button" onClick={() => insertAtCursor("\n\n## ", "", "Subjudul Bagian")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-700 hover:bg-secondary hover:text-foreground" title="Heading 2">
                        <Heading2 className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                      <button type="button" onClick={() => insertAtCursor("\n\n### ", "", "Subjudul Kecil")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-700 hover:bg-secondary hover:text-foreground" title="Heading 3">
                        <Heading3 className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                      <button type="button" onClick={() => insertAtCursor("**", "**", "teks tebal")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-700 hover:bg-secondary hover:text-foreground" title="Tebal">
                        <Bold className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                      <button type="button" onClick={() => insertAtCursor("*", "*", "teks miring")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-700 hover:bg-secondary hover:text-foreground" title="Miring">
                        <Italic className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                      <button type="button" onClick={() => insertAtCursor("\n- ", "", "Poin daftar")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-700 hover:bg-secondary hover:text-foreground" title="Daftar Poin">
                        <List className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                      <button type="button" onClick={() => insertAtCursor("\n1. ", "", "Langkah pertama")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-700 hover:bg-secondary hover:text-foreground" title="Daftar Nomor">
                        <ListOrdered className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                      <button type="button" onClick={() => insertAtCursor("\n\n> ", "", "Kutipan resmi pejabat")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-700 hover:bg-secondary hover:text-foreground" title="Kutipan">
                        <Quote className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                      <button type="button" onClick={() => insertAtCursor("[", "](https://sorot.bali.go.id)", "Teks tautan")} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-700 hover:bg-secondary hover:text-foreground" title="Tautan">
                        <Link2 className="h-4 w-4" strokeWidth={1.75} />
                      </button>

                      <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />

                      <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-bold text-foreground hover:bg-secondary">
                        {isUploadingInline ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
                        ) : (
                          <ImagePlus className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} />
                        )}
                        <span>{isUploadingInline ? "Mengunggah..." : "Unggah & Sisipkan Gambar"}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={isUploadingInline}
                          onChange={(e) => void handleInlineImageUpload(e)}
                          className="sr-only"
                        />
                      </label>
                    </div>

                    <textarea
                      ref={textareaRef}
                      rows={16}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Tulis isi artikel berita di sini. Pisahkan paragraf dengan baris kosong, atau gunakan toolbar di atas..."
                      className="w-full resize-y bg-background p-4 text-sm font-medium leading-relaxed text-foreground focus:outline-none"
                    />
                  </div>
                ) : (
                  <div className="min-h-[380px] rounded-2xl border border-border bg-card p-6">
                    <h2 className="text-2xl font-bold tracking-tight text-foreground">
                      {title || "Pratinjau Judul Berita"}
                    </h2>
                    {excerpt && (
                      <p className="mt-2 text-sm font-medium text-zinc-600">{excerpt}</p>
                    )}
                    <div className="mt-5 border-t border-border pt-5">
                      <MarkdownArticleContent content={content} />
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Metadata Sidebar */}
        <div className="space-y-4 lg:col-span-4">
          <Card className="border-border bg-card">
            <CardContent className="space-y-4 p-5 md:p-5">
              <p className="text-sm font-bold text-foreground">Gambar Sampul Utama</p>
              {imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageUrl}
                  alt="Pratinjau sampul berita"
                  className="h-40 w-full rounded-xl border border-border object-cover"
                />
              )}
              <label className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-secondary/40 px-3 text-xs font-bold text-foreground hover:bg-secondary">
                {isUploadingCover ? (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                ) : (
                  <Upload className="h-4 w-4" strokeWidth={1.75} />
                )}
                <span>{isUploadingCover ? "Mengunggah..." : "Unggah Gambar Sampul (Maks 5 MB)"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={isUploadingCover}
                  onChange={(e) => void handleCoverUpload(e)}
                  className="sr-only"
                />
              </label>

              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Keterangan Gambar Sampul
                </label>
                <Input
                  value={imageCaption}
                  onChange={(e) => setImageCaption(e.target.value)}
                  placeholder="Contoh: Pemasangan box culvert di Denpasar"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card">
            <CardContent className="space-y-3.5 p-5 md:p-5">
              <p className="text-sm font-bold text-foreground">Metadata Publikasi</p>

              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">Slug URL</label>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  className="font-mono text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">Kategori</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as NewsCategory)}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm font-medium text-foreground"
                >
                  {NEWS_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">Wilayah Bali</label>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value as NewsRegion)}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm font-medium text-foreground"
                >
                  {NEWS_REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">
                  Proyek Terkait (Opsional)
                </label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground"
                >
                  <option value="">Tidak ditautkan ke proyek</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-foreground">Penulis / Redaksi</label>
                <Input value={authorName} onChange={(e) => setAuthorName(e.target.value)} />
              </div>

              <label className="flex items-center gap-2 pt-1 text-xs font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-border accent-foreground"
                />
                Jadikan Berita Utama (Featured)
              </label>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
