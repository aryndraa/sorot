import Link from "next/link";
import { ArrowLeft, FolderX } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function ProjectNotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center justify-center gap-4 rounded-3xl bg-muted px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card text-foreground shadow-sm">
          <FolderX className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="max-w-md space-y-1.5">
          <h1 className="font-heading text-xl font-bold text-foreground">
            Proyek tidak ditemukan
          </h1>
          <p className="text-sm text-muted-foreground">
            Data proyek yang Anda cari tidak tersedia atau kode proyek tidak valid.
          </p>
        </div>
        <Link href="/projects" className={buttonVariants({ variant: "dark", size: "default" })}>
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Kembali ke Public Projects</span>
        </Link>
      </div>
    </div>
  );
}
