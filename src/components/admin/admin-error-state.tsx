"use client";

import { useRouter } from "next/navigation";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function AdminErrorState({
  title = "Gagal memuat data",
  message = "Terjadi kendala saat mengambil data dari database. Silakan coba muat ulang.",
}: {
  title?: string;
  message?: string;
}) {
  const router = useRouter();

  return (
    <Card className="border-red-200 bg-red-50/40">
      <CardContent className="flex flex-col items-center justify-center px-6 py-12 md:px-6 md:py-12 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-red-200 bg-card text-primary">
          <AlertTriangle className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <h2 className="mt-4 text-base font-bold text-foreground">{title}</h2>
        <p className="mt-1.5 max-w-md text-sm font-medium text-zinc-600">{message}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => router.refresh()}
          className="mt-5"
        >
          <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
          Coba Muat Ulang
        </Button>
      </CardContent>
    </Card>
  );
}
