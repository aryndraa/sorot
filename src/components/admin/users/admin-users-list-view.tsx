"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Info, Users } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AdminFilterBar } from "@/components/admin/admin-filter-bar";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AdminSelect } from "@/components/admin/admin-select";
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

      <AdminFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama, email, instansi..."
      >
        <AdminSelect
          ariaLabel="Filter peran"
          value={roleFilter}
          onChange={setRoleFilter}
          className="h-9 w-full rounded-xl text-xs sm:w-auto"
          options={[
            { value: "all", label: "Semua Peran" },
            { value: "citizen", label: "Warga" },
            { value: "government", label: "Instansi" },
            { value: "admin", label: "Super Admin" },
          ]}
        />

        <AdminSelect
          ariaLabel="Filter status akun"
          value={statusFilter}
          onChange={setStatusFilter}
          className="h-9 w-full rounded-xl text-xs sm:w-auto"
          options={[
            { value: "all", label: "Semua Status" },
            { value: "active", label: "Aktif" },
            { value: "suspended", label: "Ditangguhkan" },
          ]}
        />

        <AdminSelect
          ariaLabel="Filter instansi"
          value={agencyFilter}
          onChange={setAgencyFilter}
          className="h-9 w-full rounded-xl text-xs sm:w-auto sm:max-w-[200px]"
          options={[
            { value: "all", label: "Semua Instansi" },
            ...verifiedAgencies.map((a) => ({ value: a.id, label: a.name })),
          ]}
        />
      </AdminFilterBar>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <Users className="mx-auto h-8 w-8 text-zinc-400" strokeWidth={1.75} />
          <p className="mt-3 text-sm font-bold text-foreground">Tidak ada pengguna ditemukan</p>
        </div>
      ) : (
        <>
          <Card className="hidden overflow-hidden border-border bg-card md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-border bg-secondary/60 text-left text-xs font-bold text-zinc-700">
                  <tr>
                    <th className="sticky left-0 z-20 min-w-[200px] max-w-[260px] border-r border-border bg-secondary px-4 py-3 text-left">
                      Pengguna
                    </th>
                    <th className="px-4 py-3 text-left">Peran & Instansi</th>
                    <th className="px-4 py-3 text-left">Kontribusi</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginated.map((u) => (
                    <tr key={u.id} className="group align-middle transition-colors hover:bg-secondary/40">
                      <td className="sticky left-0 z-10 min-w-[200px] max-w-[260px] border-r border-border bg-card px-4 py-3.5 shadow-[4px_0_10px_-6px_rgba(0,0,0,0.08)] transition-colors group-hover:bg-zinc-50">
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
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <Link
                          href={`/admin/users/${u.id}`}
                          className={buttonVariants({ variant: "dark", size: "sm" })}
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
