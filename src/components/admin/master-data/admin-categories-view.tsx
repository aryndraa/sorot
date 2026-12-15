"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Tags, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminActionMenu } from "@/components/admin/admin-action-menu";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { notifyAdmin } from "@/lib/toast/panel-toast";
import { deleteCategoryAction, saveCategoryAction } from "@/app/admin/regions/actions";
import type { AdminCategoryItem } from "@/services/admin/admin-master-data.service";

export function AdminCategoriesView({ categories }: { categories: AdminCategoryItem[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategoryItem | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setFormError(null);
    setIsDialogOpen(true);
  };

  const openEdit = (c: AdminCategoryItem) => {
    setEditing(c);
    setName(c.name);
    setDescription(c.description ?? "");
    setFormError(null);
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    setFormError(null);
    startTransition(async () => {
      const res = await saveCategoryAction({
        id: editing?.id,
        name,
        description,
      });
      if (!res.success) {
        setFormError(res.message);
        notifyAdmin({ type: "error", title: "Gagal menyimpan", description: res.message });
        return;
      }
      notifyAdmin({ type: "success", title: "Kategori tersimpan", description: res.message });
      setIsDialogOpen(false);
      router.refresh();
    });
  };

  const handleDelete = async (c: AdminCategoryItem) => {
    const res = await deleteCategoryAction(c.id);
    if (!res.success) {
      notifyAdmin({ type: "error", title: "Tidak dapat dihapus", description: res.message });
      return;
    }
    notifyAdmin({ type: "success", title: "Kategori dihapus", description: res.message });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Kategori Proyek Pembangunan
          </h1>
          <p className="mt-1 text-sm font-medium text-zinc-600">
            Kategori ini langsung disinkronkan ke form proyek Panel Instansi dan filter halaman Publik.
          </p>
        </div>
        <Button type="button" variant="dark" size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Tambah Kategori</span>
        </Button>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <Tags className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-bold text-foreground">Belum ada kategori proyek</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {categories.map((cat) => (
            <Card key={cat.id} className="border-border bg-card">
              <CardContent className="flex items-start justify-between gap-3 p-5 md:p-5">
                <div className="min-w-0">
                  <p className="text-base font-bold text-foreground">{cat.name}</p>
                  <p className="mt-1 text-xs font-medium text-zinc-600">
                    {cat.description || "Tanpa deskripsi"}
                  </p>
                  <p className="mt-2.5 text-xs font-bold tabular-nums text-zinc-700">
                    Digunakan oleh {cat.projectCount} proyek
                  </p>
                </div>
                <AdminActionMenu
                  triggerLabel={`Aksi kategori ${cat.name}`}
                  isBusy={isPending}
                  items={[
                    {
                      id: "edit",
                      label: "Edit Kategori",
                      icon: Pencil,
                      onSelect: () => openEdit(cat),
                    },
                    {
                      id: "delete",
                      label: "Hapus Kategori",
                      icon: Trash2,
                      variant: "destructive",
                      confirmTitle: `Hapus kategori "${cat.name}"?`,
                      confirmDescription:
                        cat.projectCount > 0
                          ? `Kategori ini sedang digunakan oleh ${cat.projectCount} proyek. Penghapusan akan ditolak oleh sistem jika masih terikat relasi proyek.`
                          : "Tindakan ini akan menghapus kategori proyek secara permanen.",
                      confirmButtonLabel: "Ya, Hapus Kategori",
                      onSelect: () => handleDelete(cat),
                    },
                  ]}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {isDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-[1px]" role="dialog" aria-modal="true">
          <Card className="w-full max-w-md border-border bg-card shadow-xl">
            <CardContent className="p-6 md:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-foreground">
                  {editing ? "Edit Kategori Proyek" : "Tambah Kategori Proyek"}
                </h2>
                <button type="button" onClick={() => setIsDialogOpen(false)} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 hover:bg-secondary">
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-foreground">Nama Kategori</label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Ruang Terbuka Hijau" className="mt-1" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground">Deskripsi (Opsional)</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Keterangan singkat cakupan kategori..."
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground focus:border-foreground focus:outline-none"
                  />
                </div>
                {formError && <p className="text-xs font-medium text-primary">{formError}</p>}
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" disabled={isPending} onClick={() => setIsDialogOpen(false)}>
                  Batal
                </Button>
                <Button type="button" size="sm" disabled={isPending} onClick={handleSave}>
                  {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />}
                  Simpan
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
