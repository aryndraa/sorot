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
    default: "Beranda — SOROT",
    template: "%s — SOROT",
  },
  description:
    "Pantau progres fisik, realisasi anggaran, indikator risiko keterlambatan, serta sampaikan laporan pembangunan publik di seluruh Provinsi Bali.",
  icons: {
    icon: [{ url: "/assets/images/favicon-sorot.svg", type: "image/svg+xml" }],
    shortcut: "/assets/images/favicon-sorot.svg",
    apple: "/assets/images/favicon-sorot.svg",
  },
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
