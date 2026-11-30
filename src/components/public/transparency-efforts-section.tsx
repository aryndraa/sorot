import { Camera, FileCheck2, Scale } from "lucide-react";
import { Reveal } from "@/components/public/motion-primitives";

const EFFORTS = [
  {
    number: "01",
    title: "Rincian Pagu & Kontrak Terbuka",
    description:
      "Setiap proyek wajib mencantumkan nilai pagu, sumber dana, pelaksana konstruksi, dan tenggat kontrak yang dapat diperiksa publik sebelum pekerjaan berjalan.",
    label: "Sumber Data Terverifikasi Instansi",
    icon: FileCheck2,
  },
  {
    number: "02",
    title: "Uji Silang Serapan Dana vs Progres Fisik",
    description:
      "Sistem secara otomatis menandai proyek apabila pencairan anggaran melampaui progres fisik lebih dari 25% atau pekerjaan tertinggal minimal 15% dari target jadwal.",
    label: "Deteksi Anomali Otomatis",
    icon: Scale,
  },
  {
    number: "03",
    title: "Pengawasan Bersama Warga & Foto Bukti",
    description:
      "Masyarakat di lokasi proyek dapat mengirimkan laporan kendala beserta dokumentasi foto agar ketidaksesuaian lapangan segera ditindaklanjuti instansi terkait.",
    label: "Tindak Lanjut Tercatat Terbuka",
    icon: Camera,
  },
] as const;

export function TransparencyEffortsSection() {
  return (
    <section className="w-full bg-surface-dark py-16 text-white md:py-20">
      <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6 lg:px-8">
        {/* Split Header (Zero Eyebrow Badge) */}
        <Reveal className="grid grid-cols-1 items-start gap-6 border-b border-white/10 pb-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Upaya Transparansi Anggaran
            </h2>
          </div>

          <div className="lg:col-span-8">
            <p className="font-heading text-xl leading-relaxed tracking-tight sm:text-2xl">
              <span className="font-bold text-white">
                Bagaimana SOROT Menjaga Keterbukaan Penggunaan Dana Publik.{" "}
              </span>
              <span className="font-medium text-zinc-200">
                Setiap rupiah pagu anggaran disandingkan dengan jadwal kontrak dan bukti nyata di
                lapangan.
              </span>
            </p>
          </div>
        </Reveal>

        {/* 3 Elevated Dark Cards with Staggered One-Shot Reveal */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {EFFORTS.map((item, index) => {
            const Icon = item.icon;

            return (
              <Reveal key={item.number} delay={index * 0.08} className="h-full">
                <div className="flex h-full flex-col justify-between gap-8 rounded-2xl border border-white/10 bg-surface-dark-elevated p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-primary tabular-nums">
                        {item.number}
                      </span>
                      <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-primary">
                        <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </div>
                    </div>

                    <h3 className="font-heading text-lg font-bold tracking-tight text-white">
                      {item.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-zinc-200">{item.description}</p>
                  </div>

                  <div className="border-t border-white/10 pt-4">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
