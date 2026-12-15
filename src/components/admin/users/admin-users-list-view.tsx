"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Info, Search, Users } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { UserRoleBadge } from "@/components/shared/status-badge";
import { formatDateId } from "@/lib/helpers/format-date";
import type { AdminUserItem } from "@/services/admin/admin-users.service";

export function AdminUsersListView({
  users,
  verifiedAgencies,
}: {
  users: AdminUserItem[];
  verifiedAgencies: Array<{ id: string; name: string }>;
}) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [agencyFilter, setAgencyFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const ADMIN_USERS_PAGE_SIZE = 8;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (statusFilter !== "all" && u.status !== statusFilter) return false;
      if (agencyFilter !== "all" && u.agencyId !== agencyFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.agencyName ?? "").toLowerCase().includes(q)
      );
    });
  }, [users, roleFilter, statusFilter, agencyFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ADMIN_USERS_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * ADMIN_USERS_PAGE_SIZE,
    safePage * ADMIN_USERS_PAGE_SIZE
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manajemen Pengguna
        </h1>
        <p className="mt-1 text-sm font-medium text-zinc-600">
          Kelola status akun, penetapan petugas instansi terverifikasi, dan pantau aktivitas pengguna.
        </p>
      </div>

      <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-secondary/60 px-4 py-3 text-xs font-medium text-zinc-700">
        <Info className="h-4 w-4 shrink-0 text-foreground" strokeWidth={1.75} />
        <span>Pembuatan akun baru dilakukan melalui pendaftaran atau Supabase Dashboard.</span>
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
            placeholder="Cari nama, email, instansi..."
            className="pl-9"
          />
        </div>

        <select
          aria-label="Filter peran"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-9 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
        >
          <option value="all">Semua Peran</option>
          <option value="citizen">Warga</option>
          <option value="government">Instansi</option>
          <option value="admin">Super Admin</option>
        </select>

        <select
          aria-label="Filter status akun"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
        >
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="suspended">Ditangguhkan</option>
        </select>

        <select
          aria-label="Filter instansi"
          value={agencyFilter}
          onChange={(e) => setAgencyFilter(e.target.value)}
          className="h-9 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-foreground focus:border-foreground focus:outline-none"
        >
          <option value="all">Semua Instansi</option>
          {verifiedAgencies.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <Users className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-bold text-foreground">Tidak ada pengguna ditemukan</p>
        </div>
      ) : (
        <>
          <Card className="hidden overflow-hidden border-border bg-card md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-secondary/60 text-xs font-bold text-zinc-700">
                  <tr>
                    <th className="px-4 py-3">Pengguna</th>
                    <th className="px-4 py-3">Peran & Instansi</th>
                    <th className="px-4 py-3">Kontribusi</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginated.map((u) => (
                    <tr key={u.id} className="transition-colors hover:bg-secondary/40">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-foreground">{u.fullName}</p>
                        <p className="text-xs font-medium text-zinc-600">{u.email}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <UserRoleBadge role={u.role} />
                        {u.agencyName && (
                          <p className="mt-1 text-xs font-medium text-zinc-600">{u.agencyName}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium tabular-nums text-zinc-700">
                        {u.reportCount} laporan · {u.feedbackCount} masukan
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={
                            u.status === "active"
                              ? "rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700"
                              : "rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-medium text-primary"
                          }
                        >
                          {u.status === "active" ? "Aktif" : "Ditangguhkan"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/admin/users/${u.id}`}
                          className={buttonVariants({ variant: "outline", size: "sm" })}
                        >
                          <span>Kelola</span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="space-y-3 md:hidden">
            {paginated.map((u) => (
              <Card key={u.id} className="border-border bg-card">
                <CardContent className="p-4 md:p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-foreground">{u.fullName}</p>
                      <p className="truncate text-xs font-medium text-zinc-600">{u.email}</p>
                    </div>
                    <UserRoleBadge role={u.role} />
                  </div>
                  <p className="mt-2 text-xs font-medium tabular-nums text-zinc-600">
                    {u.reportCount} laporan · {u.feedbackCount} masukan · {formatDateId(u.createdAt)}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                    <span className="text-xs font-medium text-zinc-700">
                      {u.status === "active" ? "Aktif" : "Ditangguhkan"}
                    </span>
                    <Link
                      href={`/admin/users/${u.id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-foreground hover:text-primary"
                    >
                      Kelola
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <AdminPagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={ADMIN_USERS_PAGE_SIZE}
            itemLabel="pengguna"
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
}
