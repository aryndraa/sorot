"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/shared/footer";

export function PublicFooterGate() {
  const pathname = usePathname();

  if (pathname === "/map" || pathname.startsWith("/map/")) {
    return null;
  }

  return <Footer />;
}
