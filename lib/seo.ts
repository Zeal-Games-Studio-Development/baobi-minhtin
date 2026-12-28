export interface SeoOverrides {
  seoTitle?: string | null;
  seoDescription?: string | null;
  seo?: { title?: string; description?: string };
}

export function nonBlankSeoText(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export function getSeo(content: SeoOverrides, defaultTitle: string, defaultDescription: string) {
  const title = content.seoTitle === undefined ? content.seo?.title : content.seoTitle;
  const description = content.seoDescription === undefined ? content.seo?.description : content.seoDescription;

  return {
    title: nonBlankSeoText(title) ?? defaultTitle,
    description: nonBlankSeoText(description) ?? defaultDescription,
  };
}
