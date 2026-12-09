"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import {
  hasSupabasePublicConfig,
  signInWithGoogle,
} from "@/services/auth/auth.service";

interface GoogleAuthButtonProps {
  label?: string;
  disabled?: boolean;
  nextPath?: string;
  onError?: (message: string) => void;
  onDemoSuccess?: () => void;
}

export function GoogleAuthButton({
  label = "Lanjutkan dengan Google",
  disabled = false,
  nextPath = "/",
  onError,
  onDemoSuccess,
}: GoogleAuthButtonProps) {
  const [isLoading, setIsLoading] = React.useState(false);
  const isSupabaseConfigured = hasSupabasePublicConfig();

  async function handleClick() {
    if (isLoading || disabled) return;
    setIsLoading(true);

    if (isSupabaseConfigured) {
      const result = await signInWithGoogle(nextPath);
      if (!result.success) {
        setIsLoading(false);
        onError?.(result.message);
      }
      // On success, browser redirects to Google OAuth consent screen.
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 650));
    setIsLoading(false);
    onDemoSuccess?.();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || isLoading}
      className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-foreground/30 hover:bg-muted/60 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60"
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} aria-hidden="true" />
          <span>
            {isSupabaseConfigured
              ? "Menghubungkan ke Google..."
              : "Menghubungkan Google (Demo)..."}
          </span>
        </>
      ) : (
        <>
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.95H1.29v3.1A12 12 0 0 0 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.3 14.28A7.2 7.2 0 0 1 4.92 12c0-.79.14-1.56.38-2.28v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l4.01-3.1Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l4.01 3.1c.94-2.84 3.58-4.95 6.7-4.95Z"
            />
          </svg>
          <span>{label}</span>
          {!isSupabaseConfigured && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              Demo
            </span>
          )}
        </>
      )}
    </button>
  );
}
