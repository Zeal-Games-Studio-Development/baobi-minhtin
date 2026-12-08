import CustomerProductGallery from "@/components/product/CustomerProductGallery";
import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { site } from "@/lib/site";

const title = "Màng nhựa và bao bì mềm Minh Tín";
const description = "Khám phá màng LLDPE thổi 3 lớp ABC, màng quấn pallet và các dòng túi bao bì mềm.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/san-pham" },
  openGraph: {
    title,
    description,
    url: `${site.url}/san-pham`,
    type: "website",
    locale: "vi_VN",
    siteName: site.name,
  },
  twitter: { card: "summary", title, description },
};

export default function ProductsPage() {
  return (
    <main>
      <BreadcrumbJsonLd
        items={[
          { name: "Trang Chủ", url: "/" },
          { name: "Sản Phẩm", url: "/san-pham" },
        ]}
      />

      <section className="bg-gradient-to-br from-navy-700 to-navy-900 py-20 text-center text-white">
        <div className="container-x">
          <h1 className="mb-4 text-4xl font-extrabold md:text-5xl">
            {title}
          </h1>
          <p className="text-lg opacity-90">
            {description}
          </p>
        </div>
      </section>

      <section className="bg-offwhite py-16">
        <div className="container-x space-y-14">
          <section>
            <h2 className="mb-6 text-2xl font-bold text-navy-900">Màng nhựa</h2>
            <CustomerProductGallery category="pe-film" />
          </section>
          <section>
            <h2 className="mb-6 text-2xl font-bold text-navy-900">Túi bao bì mềm</h2>
            <CustomerProductGallery category="flexible-packaging" />
          </section>
        </div>
      </section>
    </main>
  );
}
