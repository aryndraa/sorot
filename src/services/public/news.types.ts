export const NEWS_CATEGORIES = [
  "Infrastruktur",
  "Konstruksi",
  "Transportasi",
  "Fasilitas Publik",
] as const;

export type NewsCategory = (typeof NEWS_CATEGORIES)[number];

export const NEWS_REGIONS = [
  "Denpasar",
  "Badung",
  "Gianyar",
  "Tabanan",
  "Buleleng",
  "Jembrana",
  "Bangli",
  "Klungkung",
  "Karangasem",
] as const;

export type NewsRegion = (typeof NEWS_REGIONS)[number];

export interface PublicNewsArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  bodyParagraphs: string[];
  markdownContent?: string;
  category: NewsCategory;
  region: NewsRegion;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
  image: string;
  imageCaption: string;
  isFeatured: boolean;
  isSimulated: boolean;
}

export interface NewsFilterParams {
  q?: string;
  category?: string;
  region?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedNewsResult {
  items: PublicNewsArticle[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}
