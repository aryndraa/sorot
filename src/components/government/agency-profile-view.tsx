"use client";

import { BadgeCheck, Building2, Mail, MapPin, Phone, RotateCcw, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateId } from "@/lib/helpers/format-date";
import { resetGovernmentDemoData } from "@/services/government/government-demo.service";
import { useGovernmentDemoStore } from "@/services/government/use-government-demo";

export function AgencyProfileView() {
  const store = useGovernmentDemoStore();

  if (!store) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  const { agency } = store;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Profil Instansi Pemerintah
        </h1>
        <p className="mt-1.5 text-sm font-medium text-zinc-600">
          Identitas instansi terverifikasi dan pejabat penanggung jawab pembaruan data proyek.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
          <div className="flex items-start gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-foreground text-background">
              <Building2 className="h-6 w-6" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-xl font-bold text-foreground">{agency.name}</h2>
              <p className="mt-0.5 text-sm font-medium text-zinc-600">
                Terverifikasi sejak {formatDateId(agency.verifiedAt)}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <BadgeCheck className="h-4 w-4" strokeWidth={1.75} />
            Instansi Terverifikasi
          </span>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-5 text-sm sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <User className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" strokeWidth={1.75} />
            <div>
              <dt className="text-xs font-medium text-zinc-600">Pejabat Pengelola Akun</dt>
              <dd className="mt-0.5 font-bold text-foreground">{agency.officerName}</dd>
              <dd className="text-xs font-medium text-zinc-600">{agency.officerTitle}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" strokeWidth={1.75} />
            <div>
              <dt className="text-xs font-medium text-zinc-600">Email Resmi Instansi</dt>
              <dd className="mt-0.5 font-bold text-foreground">{agency.email}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" strokeWidth={1.75} />
            <div>
              <dt className="text-xs font-medium text-zinc-600">Telepon Kantor</dt>
              <dd className="mt-0.5 font-bold text-foreground tabular-nums">{agency.phone}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" strokeWidth={1.75} />
            <div>
              <dt className="text-xs font-medium text-zinc-600">Alamat Kantor</dt>
              <dd className="mt-0.5 font-bold text-foreground">{agency.address}</dd>
            </div>
          </div>
        </dl>
      </section>

      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-secondary/45 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-bold text-foreground">Pengaturan Mode Demo</h2>
          <p className="mt-0.5 text-xs font-medium text-zinc-600">
            Kembalikan seluruh proyek, riwayat progres, anggaran, dan laporan ke data awal Provinsi
            Bali.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => resetGovernmentDemoData()}>
          <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
          Reset Data Demo
        </Button>
      </section>
    </div>
  );
}
