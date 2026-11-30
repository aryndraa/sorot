"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center gap-5 px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-red-200 bg-red-50 text-primary">
        <AlertTriangle className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
      </div>
      <div className="space-y-1.5">
        <h2 className="font-heading text-xl font-semibold text-foreground">
          Terjadi Kendala Saat Memuat Halaman
        </h2>
        <p className="text-sm text-muted-foreground">
          Sistem mengalami gangguan sementara. Silakan coba muat ulang halaman beberapa saat lagi.
        </p>
      </div>
      <Button type="button" onClick={reset} variant="default">
        <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span>Coba Lagi</span>
      </Button>
    </div>
  );
}
