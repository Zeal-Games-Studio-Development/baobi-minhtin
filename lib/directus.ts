import "server-only";
import sanitizeHtml from "sanitize-html";
import { LocalProductRepository } from "./products/local-repository";
import { LocalNewsRepository } from "./news/local-repository";
import type { ProductRepository } from "./products/repository";
import type { NewsRepository } from "./news/repository";
import type { Product } from "./products/types";
import type { NewsArticle } from "./news/types";

type Collection = "products" | "news";
const pageSize = 100;

export function directusConfigured() {
  const { DIRECTUS_URL, DIRECTUS_READ_TOKEN } = process.env;
  if (!DIRECTUS_URL && !DIRECTUS_READ_TOKEN) return false;
  if (!DIRECTUS_URL || !DIRECTUS_READ_TOKEN) {
    throw new Error("DIRECTUS_URL and DIRECTUS_READ_TOKEN must be configured together");
  }
  return true;
}

async function readItems<T>(collection: Collection, query: Record<string, string>) {
  const base = process.env.DIRECTUS_URL!.replace(/\/$/, "");
  const url = new URL(base + "/items/" + collection);
  url.search = new URLSearchParams({ "filter[status][_eq]": "published", ...query }).toString();
  const response = await fetch(url, {
    cache: "no-store",
    headers: { Authorization: "Bearer " + process.env.DIRECTUS_READ_TOKEN },
  });
  if (!response.ok) throw new Error("Directus " + collection + " read failed (" + response.status + ")");
  const { data } = (await response.json()) as { data: T[] };
  if (!Array.isArray(data)) throw new Error("Invalid Directus response for " + collection);
  return data;
}

async function listPublished<T>(collection: Collection, fields = "*"): Promise<T[]> {
  const result: T[] = [];
  for (let offset = 0; ; offset += pageSize) {
    const items = await readItems<T>(collection, {
      fields, sort: "id", limit: String(pageSize), offset: String(offset),
    });
    result.push(...items);
    if (items.length < pageSize) return result;
  }
}

async function readPublishedSlug<T>(collection: Collection, slug: string) {
  const [item] = await readItems<T>(collection, { "filter[slug][_eq]": slug, limit: "1" });
  return item ?? null;
}

function cleanContent(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img", "figure", "figcaption"],
    allowedAttributes: { a: ["href", "title"], img: ["src", "alt", "width", "height"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowProtocolRelative: false,
  });
}

export class DirectusProductRepository implements ProductRepository {
  async list(filter?: Parameters<ProductRepository["list"]>[0]) {
    return new LocalProductRepository(await listPublished<Product>("products")).list(filter);
  }

  async getBySlug(slug: string) {
    const product = await readPublishedSlug<Product>("products", slug);
    if (product?.longDescriptionHtml) product.longDescriptionHtml = cleanContent(product.longDescriptionHtml);
    return product;
  }

  async listSlugs() {
    const products = await listPublished<Pick<Product, "slug">>("products", "slug");
    return products.map(({ slug }) => slug);
  }

  async listCategories() {
    return Array.from(new Set((await this.list()).map(({ category }) => category)));
  }
}

export class DirectusNewsRepository implements NewsRepository {
  async list(filter?: Parameters<NewsRepository["list"]>[0]) {
    return new LocalNewsRepository(await listPublished<NewsArticle>("news")).list(filter);
  }

  async getBySlug(slug: string) {
    const article = await readPublishedSlug<NewsArticle>("news", slug);
    if (article) article.bodyHtml = cleanContent(article.bodyHtml ?? "");
    return article;
  }

  async listSlugs() {
    const articles = await listPublished<Pick<NewsArticle, "slug">>("news", "slug");
    return articles.map(({ slug }) => slug);
  }

  async listTags() {
    return Array.from(new Set((await this.list()).map(({ tag }) => tag)));
  }
}
