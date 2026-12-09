import Link from "next/link";
import { ArrowLeft, Newspaper } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function PublicNewsNotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center gap-4 px-4 py-20 text-center sm:px-6">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Newspaper className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
        Berita Tidak Ditemukan
      </h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Artikel pembangunan yang Anda cari tidak ditemukan atau tautannya telah berubah.
      </p>
      <Link href="/news" className={buttonVariants({ variant: "default" })}>
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span>Kembali ke Halaman Berita</span>
      </Link>
    </div>
  );
}
