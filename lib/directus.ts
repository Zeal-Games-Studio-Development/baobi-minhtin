import "server-only";
import sanitizeHtml from "sanitize-html";
import { LocalProductRepository } from "./products/local-repository";
import { LocalNewsRepository } from "./news/local-repository";
import type { ProductRepository } from "./products/repository";
import type { NewsRepository } from "./news/repository";
import type { Product } from "./products/types";
import type { NewsArticle } from "./news/types";
import { mediaCollections, supportedImageTypes, type MediaParent } from "./directus-media";
import { plainDescriptionToHtml } from "./products/description";

const pageSize = 100;
const mediaFields = "*,media.id,media.file,media.alt,media.kind,media.sort";
const fileIdPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

type MediaRow = { id: number; file: string | null; alt: string | null; kind: string; sort: number | null };
type WithMedia<T> = T & { media?: MediaRow[] | null; mediaManaged?: boolean };
type StoredProduct = WithMedia<Product> & { longDescription?: string | null };

export function directusConfigured() {
  const { DIRECTUS_URL, DIRECTUS_READ_TOKEN } = process.env;
  if (!DIRECTUS_URL && !DIRECTUS_READ_TOKEN) return false;
  if (!DIRECTUS_URL || !DIRECTUS_READ_TOKEN) {
    throw new Error("DIRECTUS_URL and DIRECTUS_READ_TOKEN must be configured together");
  }
  return true;
}

function directusFetch(path: string, query?: Record<string, string>) {
  const base = process.env.DIRECTUS_URL!.replace(/\/$/, "");
  const url = new URL(base + path);
  if (query) url.search = new URLSearchParams(query).toString();
  return fetch(url, {
    cache: "no-store",
    redirect: "error",
    headers: { Authorization: "Bearer " + process.env.DIRECTUS_READ_TOKEN },
  });
}

async function readItems<T>(collection: MediaParent, query: Record<string, string>) {
  const filters: Record<string, string> = { "filter[status][_eq]": "published", ...query };
  const path = "/items/" + collection;
  let response = await directusFetch(path, filters);
  // Existing installations can serve legacy images during the schema rollout.
  if (query.fields === mediaFields && (response.status === 400 || response.status === 403)) {
    await response.body?.cancel();
    delete filters["deep[media][_limit]"];
    response = await directusFetch(path, { ...filters, fields: "*" });
  }
  if (!response.ok) throw new Error("Directus " + collection + " read failed (" + response.status + ")");
  const { data } = (await response.json()) as { data: T[] };
  if (!Array.isArray(data)) throw new Error("Invalid Directus response for " + collection);
  return data;
}

async function listPublished<T>(collection: MediaParent, fields = mediaFields): Promise<T[]> {
  const result: T[] = [];
  for (let offset = 0; ; offset += pageSize) {
    const items = await readItems<T>(collection, {
      fields, sort: "id", limit: String(pageSize), offset: String(offset),
      ...(fields === mediaFields && { "deep[media][_limit]": "-1" }),
    });
    result.push(...items);
    if (items.length < pageSize) return result;
  }
}

async function readPublishedSlug<T>(collection: MediaParent, slug: string) {
  const [item] = await readItems<T>(collection, {
    fields: mediaFields, "deep[media][_limit]": "-1", "filter[slug][_eq]": slug, limit: "1",
  });
  return item ?? null;
}

function imagesFor(rows: MediaRow[], kind: string, defaultAlt: string) {
  return rows.filter((row) => row.kind === kind && row.file && fileIdPattern.test(row.file))
    .sort((a, b) => (a.sort ?? Number.MAX_SAFE_INTEGER) - (b.sort ?? Number.MAX_SAFE_INTEGER) || a.id - b.id)
    .map(({ file, alt }) => ({ src: "/media/" + file, alt: alt?.trim() || defaultAlt }));
}

function productWithImages({ media, mediaManaged, ...product }: WithMedia<Product>): Product {
  const rows = media ?? [];
  const gallery = imagesFor(rows, "gallery", product.name);
  const detail = imagesFor(rows, "detail", product.name);
  return {
    ...product,
    images: mediaManaged || gallery.length ? gallery : product.images ?? [],
    detailImages: mediaManaged || detail.length ? detail : product.detailImages,
  };
}

function articleWithImages({ media, mediaManaged, ...article }: WithMedia<NewsArticle>): NewsArticle {
  const rows = media ?? [];
  const cover = imagesFor(rows, "cover", article.title)[0];
  const gallery = imagesFor(rows, "gallery", article.title);
  return {
    ...article,
    image: mediaManaged || cover ? cover : article.image,
    images: mediaManaged || gallery.length ? gallery : article.images,
  };
}

export async function fetchPublishedImage(file: string) {
  if (!fileIdPattern.test(file) || !directusConfigured()) return null;
  const links = await Promise.all(Object.values(mediaCollections).map(async ({ collection }) => {
    const response = await directusFetch("/items/" + collection, {
      fields: "id", limit: "1", "filter[file][_eq]": file,
    });
    if (response.status === 403 || response.status === 404) {
      await response.body?.cancel();
      return false;
    }
    if (!response.ok) throw new Error("Directus image reference lookup failed (" + response.status + ")");
    const { data } = (await response.json()) as { data: { id: number }[] };
    return data.length > 0;
  }));
  if (!links.some(Boolean)) return null;

  const asset = await directusFetch("/assets/" + file);
  const mime = asset.headers.get("content-type")?.split(";", 1)[0];
  if (!asset.ok || !asset.body || !mime || !supportedImageTypes.has(mime)) {
    await asset.body?.cancel();
    if (asset.status >= 500) throw new Error("Directus image delivery failed (" + asset.status + ")");
    return null;
  }
  return new Response(asset.body, {
    headers: {
      "Content-Type": mime,
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "X-Content-Type-Options": "nosniff",
    },
  });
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
    const products = await listPublished<WithMedia<Product>>("products");
    return new LocalProductRepository(products.map(productWithImages)).list(filter);
  }

  async getBySlug(slug: string) {
    const stored = await readPublishedSlug<StoredProduct>("products", slug);
    if (!stored) return null;
    const { longDescription, ...product } = stored;
    const richDescription = product.longDescriptionHtml && cleanContent(product.longDescriptionHtml);
    product.longDescriptionHtml = richDescription || (longDescription?.trim() ? plainDescriptionToHtml(longDescription) : undefined);
    return productWithImages(product);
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
    const articles = await listPublished<WithMedia<NewsArticle>>("news");
    return new LocalNewsRepository(articles.map(articleWithImages)).list(filter);
  }

  async getBySlug(slug: string) {
    const article = await readPublishedSlug<WithMedia<NewsArticle>>("news", slug);
    if (!article) return null;
    article.bodyHtml = cleanContent(article.bodyHtml ?? "");
    return articleWithImages(article);
  }

  async listSlugs() {
    const articles = await listPublished<Pick<NewsArticle, "slug">>("news", "slug");
    return articles.map(({ slug }) => slug);
  }

  async listTags() {
    return Array.from(new Set((await this.list()).map(({ tag }) => tag)));
  }
}
