"use client";

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  dismissGovernmentToast,
  useGovernmentToasts,
  type GovernmentToastType,
} from "@/services/government/government-toast";

const TOAST_STYLES: Record<
  GovernmentToastType,
  {
    container: string;
    iconWrap: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }
> = {
  success: {
    container: "border-emerald-200 bg-card text-foreground",
    iconWrap: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
  },
  error: {
    container: "border-red-200 bg-card text-foreground",
    iconWrap: "bg-red-50 text-primary border-red-200",
    icon: AlertCircle,
  },
  warning: {
    container: "border-amber-200 bg-card text-foreground",
    iconWrap: "bg-amber-50 text-amber-800 border-amber-200",
    icon: AlertTriangle,
  },
  info: {
    container: "border-border bg-card text-foreground",
    iconWrap: "bg-secondary text-foreground border-border",
    icon: Info,
  },
};

export function GovernmentToastViewport() {
  const toasts = useGovernmentToasts();

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      aria-label="Notifikasi aksi panel instansi"
      className="pointer-events-none fixed top-16 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:top-[4.5rem] sm:right-6"
    >
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.type];
        const Icon = style.icon;

        return (
          <div
            key={toast.id}
            role={toast.type === "error" ? "alert" : "status"}
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-lg transition-all duration-200",
              style.container
            )}
          >
            <span
              className={cn(
                "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border",
                style.iconWrap
              )}
              aria-hidden="true"
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} />
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold leading-snug text-foreground">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 text-xs font-medium leading-relaxed text-zinc-600">
                  {toast.description}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => dismissGovernmentToast(toast.id)}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-500 transition-colors duration-150 hover:bg-secondary hover:text-foreground"
              aria-label="Tutup notifikasi"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
