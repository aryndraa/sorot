import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function UserReportNotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-foreground">
        <FileText className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="space-y-1.5">
        <h1 className="font-heading text-xl font-bold text-foreground">
          Laporan Tidak Ditemukan
        </h1>
        <p className="text-sm text-muted-foreground">
          Data laporan yang Anda cari tidak tersedia atau tautannya sudah tidak berlaku.
        </p>
      </div>
      <Link href="/user/reports" className={buttonVariants({ variant: "default" })}>
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span>Kembali ke Laporan Saya</span>
      </Link>
    </div>
  );
}
