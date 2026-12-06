"use client";

import { useRouter } from "next/navigation";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProjectsErrorStateProps {
  message: string;
}

export function ProjectsErrorState({ message }: ProjectsErrorStateProps) {
  const router = useRouter();

  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-red-200 bg-red-50/70 px-6 py-14 text-center"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card text-primary shadow-sm">
        <AlertCircle className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="max-w-md space-y-1.5">
        <h2 className="font-heading text-lg font-bold text-foreground">
          Gagal Memuat Data Proyek
        </h2>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
      <Button type="button" variant="dark" size="default" onClick={() => router.refresh()}>
        <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        <span>Coba Lagi</span>
      </Button>
    </div>
  );
}
