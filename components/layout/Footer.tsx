import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail } from "lucide-react";
import { getProductRepository } from "@/lib/products";
import { site, routes } from "@/lib/site";

export default async function Footer() {
  const repo = getProductRepository();
  const [films, packaging] = await Promise.all([
    repo.list({ category: "pe-film" }),
    repo.list({ category: "flexible-packaging", featured: true }),
  ]);

  return (
    <footer className="border-t border-white/5 bg-[#0A1929] px-0 pt-20 pb-7 text-white/60">
      <div className="container-x">
        <div className="mb-14 grid gap-14 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1.5fr]">
          <div>
            <Link href="/" className="mb-5 inline-block">
              <Image src="/images/logo-inverse.svg" alt="Minh Tín Plastics" width={588} height={658} className="h-[60px] w-auto" />
            </Link>
            <p className="max-w-xs text-[0.92rem] leading-relaxed">
              Công ty Cổ phần Bao bì Nhựa Minh Tín sản xuất màng LLDPE thổi 3 lớp ABC dạng cuộn, phục vụ gia công bao bì mềm.
            </p>
          </div>

          <div>
            <h4 className="relative mb-5 pb-3 text-base font-bold text-white after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-8 after:bg-orange-500 after:content-['']">
              Sản phẩm chính
            </h4>
            <nav aria-label="Sản phẩm chính">
              <ul className="space-y-1">
                {[...films, ...packaging.slice(0, 2)].map((product) => (
                  <FooterLi key={product.slug} href={routes.product(product.slug)}>
                    {product.name}
                  </FooterLi>
                ))}
                <FooterLi href={routes.products}>Xem tất cả sản phẩm</FooterLi>
              </ul>
            </nav>
          </div>

          <div>
            <h4 className="relative mb-5 pb-3 text-base font-bold text-white after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-8 after:bg-orange-500 after:content-['']">
              Liên Hệ & Nhà Máy
            </h4>
            <div className="flex flex-col gap-3.5">
              <p className="flex items-center gap-3 text-[0.9rem]">
                <MapPin size={16} className="text-orange-400" /> {site.factoryAddress}
              </p>
              <p className="flex items-center gap-3 text-[0.9rem]">
                <Phone size={16} className="text-orange-400" /> {site.hotline} (Zalo/Call 24/7)
              </p>
              <p className="flex items-center gap-3 text-[0.9rem]">
                <Mail size={16} className="text-orange-400" /> {site.email}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 text-[0.85rem] md:flex-row">
          <p>© 2026 Minh Tín Plastics. All Rights Reserved.</p>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-orange-400">Chính Sách Bảo Mật</Link>
            <Link href="#" className="hover:text-orange-400">Điều Khoản Dịch Vụ</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLi({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="inline-flex min-h-11 items-center rounded-sm py-2 text-base text-white/80 hover:text-orange-400 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400">
        {children}
      </Link>
    </li>
  );
}
