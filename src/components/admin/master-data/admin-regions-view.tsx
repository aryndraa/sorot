"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MapPin, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminActionMenu } from "@/components/admin/admin-action-menu";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { notifyAdmin } from "@/lib/toast/panel-toast";
import { deleteRegionAction, saveRegionAction } from "@/app/admin/regions/actions";
import type { AdminRegionItem, RegionType } from "@/services/admin/admin-master-data.service";

const REGION_TYPE_LABELS: Record<RegionType, string> = {
  province: "Provinsi",
  regency: "Kabupaten",
  city: "Kota",
  district: "Kecamatan",
  village: "Desa/Kelurahan",
};

const REGIONS_PAGE_SIZE = 10;

export function AdminRegionsView({ regions }: { regions: AdminRegionItem[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [isPending, startTransition] = useTransition();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminRegionItem | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [type, setType] = useState<RegionType>("district");
  const [parentId, setParentId] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return regions.filter((r) => {
      if (typeFilter !== "all" && r.type !== typeFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        (r.parentName ?? "").toLowerCase().includes(q)
      );
    });
  }, [regions, typeFilter, search]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setCode("");
    setType("district");
    setParentId("");
    setFormError(null);
    setIsDialogOpen(true);
  };

  const openEdit = (r: AdminRegionItem) => {
    setEditing(r);
    setName(r.name);
    setCode(r.code);
    setType(r.type);
    setParentId(r.parentId ?? "");
    setFormError(null);
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    setFormError(null);
    startTransition(async () => {
      const res = await saveRegionAction({
        id: editing?.id,
        name,
        code,
        type,
        parentId: parentId || null,
      });
      if (!res.success) {
        setFormError(res.message);
        notifyAdmin({ type: "error", title: "Gagal menyimpan", description: res.message });
        return;
      }
      notifyAdmin({ type: "success", title: "Wilayah tersimpan", description: res.message });
      setIsDialogOpen(false);
      router.refresh();
    });
  };

  const handleDelete = async (r: AdminRegionItem) => {
    const res = await deleteRegionAction(r.id);
    if (!res.success) {
      notifyAdmin({ type: "error", title: "Tidak dapat dihapus", description: res.message });
      return;
    }
    notifyAdmin({ type: "success", title: "Wilayah dihapus", description: res.message });
    router.refresh();
  };

  const totalPages = Math.max(1, Math.ceil(filtered.length / REGIONS_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRegions = filtered.slice(
    (safePage - 1) * REGIONS_PAGE_SIZE,
    safePage * REGIONS_PAGE_SIZE
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Master Data Wilayah Bali
          </h1>
          <p className="mt-1 text-sm font-medium text-zinc-600">
            Hierarki wilayah Provinsi Bali, Kabupaten/Kota, hingga Kecamatan yang dipakai lintas panel.
          </p>
        </div>
        <Button type="button" variant="dark" size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Tambah Wilayah</span>
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5">
        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500"
            strokeWidth={1.75}
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau kode wilayah..."
            className="pl-9"
          />
        </div>
        <select
          aria-label="Filter tipe wilayah"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-9 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
        >
          <option value="all">Semua Tingkat</option>
          {(Object.keys(REGION_TYPE_LABELS) as RegionType[]).map((t) => (
            <option key={t} value={t}>
              {REGION_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <MapPin className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-bold text-foreground">Tidak ada wilayah ditemukan</p>
        </div>
      ) : (
        <Card className="overflow-hidden border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-secondary/60 text-xs font-bold text-zinc-700">
                <tr>
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Nama Wilayah</th>
                  <th className="px-4 py-3">Tingkat</th>
                  <th className="px-4 py-3">Induk</th>
                  <th className="px-4 py-3">Proyek</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedRegions.map((r) => (
                  <tr key={r.id} className="transition-colors hover:bg-secondary/40">
                    <td className="px-4 py-3 font-medium tabular-nums text-zinc-600">{r.code}</td>
                    <td className="px-4 py-3 font-bold text-foreground">{r.name}</td>
                    <td className="px-4 py-3 text-xs font-medium text-zinc-700">
                      {REGION_TYPE_LABELS[r.type]}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-zinc-600">
                      {r.parentName ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-xs font-bold tabular-nums text-foreground">
                      {r.projectCount}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex justify-end">
                        <AdminActionMenu
                          triggerLabel={`Aksi wilayah ${r.name}`}
                          isBusy={isPending}
                          items={[
                            {
                              id: "edit",
                              label: "Edit Wilayah",
                              icon: Pencil,
                              onSelect: () => openEdit(r),
                            },
                            {
                              id: "delete",
                              label: "Hapus Wilayah",
                              icon: Trash2,
                              variant: "destructive",
                              confirmTitle: `Hapus wilayah "${r.name}"?`,
                              confirmDescription:
                                r.projectCount > 0
                                  ? `Wilayah ini memiliki ${r.projectCount} proyek terkait. Penghapusan dapat ditolak oleh sistem jika masih terikat relasi proyek atau sub-wilayah.`
                                  : "Tindakan ini akan menghapus data wilayah dari master data secara permanen.",
                              confirmButtonLabel: "Ya, Hapus Wilayah",
                              onSelect: () => handleDelete(r),
                            },
                          ]}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-4">
            <AdminPagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filtered.length}
              pageSize={REGIONS_PAGE_SIZE}
              itemLabel="wilayah"
              onPageChange={setCurrentPage}
            />
          </div>
        </Card>
      )}

      {isDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-[1px]" role="dialog" aria-modal="true">
          <Card className="w-full max-w-md border-border bg-card shadow-xl">
            <CardContent className="p-6 md:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-foreground">
                  {editing ? "Edit Wilayah" : "Tambah Wilayah"}
                </h2>
                <button type="button" onClick={() => setIsDialogOpen(false)} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 hover:bg-secondary">
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-foreground">Nama Wilayah</label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Kecamatan Kuta Utara" className="mt-1" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground">Kode Wilayah (Unik)</label>
                  <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Contoh: 51.03.06" className="mt-1" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground">Tingkat Wilayah</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as RegionType)}
                    className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm font-medium text-foreground focus:border-foreground focus:outline-none"
                  >
                    {(Object.keys(REGION_TYPE_LABELS) as RegionType[]).map((t) => (
                      <option key={t} value={t}>
                        {REGION_TYPE_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground">Wilayah Induk (Opsional)</label>
                  <select
                    value={parentId}
                    onChange={(e) => setParentId(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm font-medium text-foreground focus:border-foreground focus:outline-none"
                  >
                    <option value="">Tidak ada induk</option>
                    {regions
                      .filter((r) => r.id !== editing?.id)
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.code} — {r.name}
                        </option>
                      ))}
                  </select>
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
