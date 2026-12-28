import type { SeoOverrides } from "@/lib/seo";

export type NewsTag = "Vận Hành" | "Sản Phẩm" | "Hoạt Động" | "Sự Kiện" | "Công Nghệ";

export interface NewsImage {
  src: string;
  alt: string;
}

export interface NewsArticle extends SeoOverrides {
  slug: string;
  title: string;
  /** ISO date string, e.g. "2026-11-25". Use this for `<time datetime>` & schema.org. */
  publishedAt: string;
  /** Display date, e.g. "25/11/2026". */
  displayDate: string;
  tag: NewsTag;
  image?: NewsImage;
  images?: NewsImage[];
  excerpt: string;
  /** Plain-text body or HTML. We render `bodyHtml` if present. */
  bodyHtml: string;
  author?: {
    name: string;
    role?: string;
  };
  listingOrder?: number;
}
