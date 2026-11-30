import Link from "next/link";
import { ArrowLeft, FileSearch } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center gap-5 px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <FileSearch className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
      </div>
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-primary">404</p>
        <h1 className="font-heading text-2xl font-semibold text-foreground">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-sm text-muted-foreground">
          Tautan proyek atau halaman yang Anda tuju belum tersedia atau telah dipindahkan.
        </p>
      </div>
      <Link href="/" className={buttonVariants({ variant: "default" })}>
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span>Kembali ke Beranda</span>
      </Link>
    </div>
  );
}
