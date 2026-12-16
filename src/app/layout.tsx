import type { Metadata } from "next";
import { JetBrains_Mono, Manrope } from "next/font/google";
import { IntroSplash } from "@/components/shared/intro-splash";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SOROT — Platform Transparansi Pembangunan Bali",
    template: "%s | SOROT Bali",
  },
  description:
    "Pantau progres fisik, realisasi anggaran, indikator risiko keterlambatan, serta sampaikan laporan pembangunan publik di seluruh Provinsi Bali.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${manrope.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-background text-foreground">
        <IntroSplash />
        {children}
      </body>
    </html>
  );
}
