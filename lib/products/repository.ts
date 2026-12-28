import type { Product, ProductCategory } from "./types";
import { directusConfigured, DirectusProductRepository } from "@/lib/directus";
import { LocalProductRepository } from "./local-repository";

export interface ProductRepository {
  list(filter?: {
    category?: ProductCategory;
    featured?: boolean;
    latest?: boolean;
    limit?: number;
  }): Promise<Product[]>;
  getBySlug(slug: string): Promise<Product | null>;
  listSlugs(): Promise<string[]>;
  listCategories(): Promise<ProductCategory[]>;
}

let instance: ProductRepository | null = null;

export function getProductRepository(): ProductRepository {
  instance ??= directusConfigured() ? new DirectusProductRepository() : new LocalProductRepository();
  return instance;
}

/** Test/override helper. */
export function setProductRepository(repo: ProductRepository): void {
  instance = repo;
}
