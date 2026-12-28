export const mediaCollections = {
  news: { collection: "news_images", kinds: ["cover", "gallery"] },
  products: { collection: "product_images", kinds: ["gallery", "detail"] },
} as const;

export type MediaParent = keyof typeof mediaCollections;

export const imageMimeTypes = {
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
} as const;

export const supportedImageTypes = new Set<string>(Object.values(imageMimeTypes));
