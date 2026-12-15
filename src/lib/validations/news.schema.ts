import { z } from "zod";
import { NEWS_CATEGORIES, NEWS_REGIONS } from "@/services/public/news.types";

export const newsFormSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(5, "Judul berita minimal 5 karakter.").max(180),
  slug: z
    .string()
    .trim()
    .min(3, "Slug minimal 3 karakter.")
    .max(180)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung (-)."),
  category: z.enum(NEWS_CATEGORIES, { message: "Pilih kategori berita yang valid." }),
  region: z.enum(NEWS_REGIONS, { message: "Pilih wilayah Bali yang valid." }),
  excerpt: z.string().trim().min(10, "Ringkasan minimal 10 karakter.").max(400),
  content: z.string().trim().min(20, "Isi berita minimal 20 karakter.").max(20000),
  imageUrl: z.string().trim().min(1, "Gambar sampul wajib diunggah."),
  imageCaption: z.string().trim().max(240).optional().default(""),
  authorName: z.string().trim().min(2, "Nama penulis minimal 2 karakter.").max(100),
  isFeatured: z.boolean().default(false),
  projectId: z.string().uuid().nullable().optional().default(null),
  isPublished: z.boolean().default(true),
});

export type NewsFormInput = z.infer<typeof newsFormSchema>;
