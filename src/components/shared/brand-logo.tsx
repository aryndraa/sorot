import Image from "next/image";
import { cn } from "@/lib/utils";

export type BrandTone = "light" | "dark";
export type BrandSize = "sm" | "md" | "lg";

interface BrandLogoProps {
  /**
   * Background tone where the brand lockup is placed:
   * - "light": light background -> dark Bali icon + black "SOROT" + gray "Bali"
   * - "dark": dark background -> light Bali icon + white "SOROT" + light gray "Bali"
   */
  tone?: BrandTone;
  size?: BrandSize;
  className?: string;
}

const SIZE_STYLES: Record<
  BrandSize,
  {
    wrapperGap: string;
    logoHeight: string;
    wordmark: string;
    baliText: string;
  }
> = {
  sm: {
    wrapperGap: "gap-2",
    logoHeight: "h-7",
    wordmark: "text-sm",
    baliText: "text-[11px]",
  },
  md: {
    wrapperGap: "gap-2.5",
    logoHeight: "h-8",
    wordmark: "text-base",
    baliText: "text-xs",
  },
  lg: {
    wrapperGap: "gap-3",
    logoHeight: "h-9",
    wordmark: "text-lg",
    baliText: "text-xs",
  },
};

export function BrandLogo({
  tone = "light",
  size = "md",
  className,
}: BrandLogoProps) {
  const styles = SIZE_STYLES[size];
  const isDarkBg = tone === "dark";

  return (
    <span className={cn("inline-flex items-center", styles.wrapperGap, className)}>
      <Image
        src={isDarkBg ? "/assets/images/logo-black-bg.svg" : "/assets/images/Logo-white-bg.svg"}
        alt=""
        width={800}
        height={isDarkBg ? 440 : 476}
        unoptimized
        aria-hidden="true"
        className={cn(styles.logoHeight, "w-auto shrink-0 object-contain")}
      />

      <span className="flex flex-col items-start text-left">
        <span
          className={cn(
            "font-heading font-bold leading-none tracking-tight",
            styles.wordmark,
            isDarkBg ? "text-white" : "text-foreground"
          )}
        >
          SOROT
        </span>

        <span
          className={cn(
            "mt-0.5 font-semibold leading-none tracking-wide",
            styles.baliText,
            isDarkBg ? "text-zinc-300" : "text-muted-foreground"
          )}
        >
          Bali
        </span>
      </span>
    </span>
  );
}
