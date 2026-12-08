import CustomerProductGallery from "@/components/product/CustomerProductGallery";
import Link from "next/link";
import { ArrowRight, BoxSelect } from "lucide-react";
import Reveal from "@/components/Reveal";
import { routes } from "@/lib/site";

export default function ProductsShowcase() {

  return (
    <section id="products" className="bg-offwhite py-24">
      <div className="container-x">
        <Reveal>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="tag-label"><BoxSelect size={14} /> Danh Mục</div>
              <h2 className="mb-2 text-[clamp(1.8rem,3vw,2.8rem)] font-extrabold text-navy-900">
                Sản phẩm chính
              </h2>
              <p className="max-w-xl text-grayline-600">
                Khám phá hai dòng màng nhựa và mẫu túi bao bì mềm nổi bật của Minh Tín.
              </p>
            </div>
            <Link href={routes.products} className="btn-ghost">
              Xem Tất Cả <ArrowRight size={14} />
            </Link>
          </div>
        </Reveal>

        <CustomerProductGallery slugs={["mang-lldpe-3-lop-abc", "mang-pe-stretch", "tui-dung-co-voi"]} />

      </div>
    </section>
  );
}
