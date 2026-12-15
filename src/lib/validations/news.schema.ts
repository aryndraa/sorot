import { z } from "zod";

export const newsFormSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(5, "Judul berita minimal 5 karakter.").max(180),
  slug: z
    .string()
    .trim()
    .min(3, "Slug minimal 3 karakter.")
    .max(180)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung (-)."),
  category: z.string().trim().min(2, "Kategori berita wajib diisi.").max(60),
  excerpt: z.string().trim().min(10, "Ringkasan minimal 10 karakter.").max(400),
  content: z.string().trim().min(20, "Isi berita minimal 20 karakter.").max(10000),
  imageUrl: z.string().trim().min(1, "URL gambar wajib diisi."),
  authorName: z.string().trim().min(2, "Nama penulis minimal 2 karakter.").max(100),
  isPublished: z.boolean().default(true),
});

export type NewsFormInput = z.infer<typeof newsFormSchema>;
