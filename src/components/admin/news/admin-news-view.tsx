"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Newspaper,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatDateId } from "@/lib/helpers/format-date";
import { notifyAdmin } from "@/lib/toast/panel-toast";
import {
  deleteNewsAction,
  toggleNewsPublishAction,
} from "@/app/admin/news/actions";
import { NEWS_CATEGORIES } from "@/services/public/news.types";
import type { AdminNewsItem } from "@/services/admin/admin-news.service";

export function AdminNewsView({ news }: { news: AdminNewsItem[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return news.filter((item) => {
      if (statusFilter === "published" && !item.isPublished) return false;
      if (statusFilter === "draft" && item.isPublished) return false;
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q) ||
        item.authorName.toLowerCase().includes(q)
      );
    });
  }, [news, statusFilter, categoryFilter, search]);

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
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Kelola Berita Pembangunan
          </h1>
          <p className="mt-1 text-sm font-medium text-zinc-600">
            Tulis, sunting, dan publikasikan artikel perkembangan pembangunan Provinsi Bali.
          </p>
        </div>

        <Link
          href="/admin/news/create"
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          Tulis Berita Baru
        </Link>
      </div>

      {/* Unified Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5">
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500"
            strokeWidth={1.75}
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul, wilayah, penulis..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter kategori berita"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
          >
            <option value="all">Semua Kategori</option>
            {NEWS_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter status publikasi"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | "published" | "draft")}
            className="h-9 rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
          >
            <option value="all">Semua Status</option>
            <option value="published">Terbit</option>
            <option value="draft">Draf</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <Newspaper className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-bold text-foreground">Belum ada berita ditemukan</p>
          <p className="mt-1 text-xs font-medium text-zinc-600">
            Tulis berita baru atau ubah filter pencarian Anda.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <Card key={item.id} className="border-border bg-card">
              <CardContent className="p-5 md:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="hidden h-20 w-28 shrink-0 rounded-xl border border-border object-cover sm:block"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={
                            item.isPublished
                              ? "rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700"
                              : "rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700"
                          }
                        >
                          {item.isPublished ? "Terbit" : "Draf"}
                        </span>
                        {item.isFeatured && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                            <Star className="h-3 w-3" strokeWidth={1.75} />
                            Berita Utama
                          </span>
                        )}
                        <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
                          {item.category}
                        </span>
                        <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-medium text-zinc-600">
                          {item.region}
                        </span>
                        <span className="text-xs font-medium tabular-nums text-zinc-500">
                          {formatDateId(item.publishedAt)}
                        </span>
                      </div>

                      <h2 className="mt-2 text-base font-bold text-foreground">{item.title}</h2>
                      <p className="mt-1 line-clamp-2 text-xs font-medium leading-relaxed text-zinc-600">
                        {item.excerpt}
                      </p>
                    </div>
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
                    <Link
                      href={`/admin/news/${item.id}/edit`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-700 transition-colors hover:bg-secondary hover:text-foreground"
                      aria-label="Edit berita"
                    >
                      <Pencil className="h-4 w-4" strokeWidth={1.75} />
                    </Link>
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
    </div>
  );
}
