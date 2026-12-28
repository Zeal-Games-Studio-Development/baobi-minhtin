import type { SeoOverrides } from "@/lib/seo";

export type ProductCategory =
  | "flexible-packaging"
  | "pe-film"
  | "carton"
  | "cod-box"
  | "paper-bag"
  | "other";

export interface ProductSpecRow {
  label: string;
  value: string;
}

export interface ProductImage {
  src: string;
  alt: string;
}

export interface ProductCta {
  label: string;
  href: string;
  variant: "primary" | "outline";
  icon?: "paper-plane" | "phone" | "file-invoice";
}

export interface Product extends SeoOverrides {
  slug: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  shortDescription: string;
  longDescriptionHtml?: string;
  priceLabel: string;
  images: ProductImage[];
  detailImages?: ProductImage[];
  specs: ProductSpecRow[];
  ctas: ProductCta[];
  featured?: boolean;
  listingOrder?: number;
  createdAt?: string;
}

export const CATEGORY_LABEL: Record<ProductCategory, string> = {
  "flexible-packaging": "Bao bì mềm",
  "pe-film": "Màng PE / Nilon",
  carton: "Thùng Carton",
  "cod-box": "Hộp COD / Ship",
  "paper-bag": "Túi Giấy B2B",
  other: "Phụ Kiện Khác",
};
