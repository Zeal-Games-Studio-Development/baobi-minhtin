import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getProductRepository } from "@/lib/products";
import type { ProductCategory } from "@/lib/products/types";

export default async function CustomerProductGallery({ featured, category, slugs }: { featured?: boolean; category?: ProductCategory; slugs?: readonly string[] }) {
  const listed = await getProductRepository().list({ featured, category });
  const productsBySlug = new Map(listed.map((product) => [product.slug, product]));
  const products = slugs ? slugs.flatMap((slug) => productsBySlug.get(slug) ?? []) : listed;

  return (
    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => {
        const image = product.images[0];

        return (
          <li key={product.slug}>
            <Link
              href={`/san-pham/${product.slug}`}
              className="flex h-full flex-col overflow-hidden rounded-md border border-grayline-200 bg-white transition-colors hover:border-navy-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy-700"
            >
              <div className="relative aspect-square bg-white">
                {image && (
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-contain"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col border-t border-grayline-200 p-5">
                <p className="mb-2 text-xs font-semibold text-navy-700">{product.categoryLabel}</p>
                <h3 className="text-lg font-bold leading-tight text-navy-800">{product.name}</h3>
                <p className="mb-4 mt-2 text-sm leading-relaxed text-grayline-600">{product.shortDescription}</p>
                <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-navy-800">
                  Xem chi tiết <ArrowRight size={16} aria-hidden="true" />
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
