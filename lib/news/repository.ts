import type { NewsArticle, NewsTag } from "./types";
import { directusConfigured, DirectusNewsRepository } from "@/lib/directus";
import { LocalNewsRepository } from "./local-repository";

export interface NewsRepository {
  list(filter?: { tag?: NewsTag; limit?: number }): Promise<NewsArticle[]>;
  getBySlug(slug: string): Promise<NewsArticle | null>;
  listSlugs(): Promise<string[]>;
  listTags(): Promise<NewsTag[]>;
}

let instance: NewsRepository | null = null;

export function getNewsRepository(): NewsRepository {
  instance ??= directusConfigured() ? new DirectusNewsRepository() : new LocalNewsRepository();
  return instance;
}

export function setNewsRepository(repo: NewsRepository): void {
  instance = repo;
}
