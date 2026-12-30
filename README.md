# Minh Tín Plastics — Website B2B

Website marketing cho **Minh Tín Plastics (MTP)** — nhà sản xuất bao bì B2B: màng PE, thùng carton, hộp ship COD, túi giấy.

Toàn bộ copy là tiếng Việt (`<html lang="vi">`). Được migrate từ static HTML/CSS/JS sang **Next.js 15 App Router + TypeScript + Tailwind CSS**.

---

## 0. Changelog gần đây

### Đợt 1 — News domain + SEO nâng cao (mới làm)

Mục tiêu: hoàn thiện 2 yêu cầu của khách:
1. "Sản phẩm và bài viết load API từ server" → đảm bảo **News có repository pattern** giống Products (sẵn sàng cắm API).
2. "Tối ưu SEO cho cả sản phẩm và bài viết" → thêm structured data, canonical URL, per-item OG image.

**Files mới tạo:**

| File | Vai trò |
|---|---|
| `lib/news/types.ts` | `NewsArticle`, `NewsTag`, `NewsImage` — đầy đủ field cho SEO |
| `lib/news/repository.ts` | Interface `NewsRepository` + `getNewsRepository()` (singleton) |
| `lib/news/local-repository.ts` | Implementation đọc từ `data/news.ts` |
| `lib/news/index.ts` | Re-export gọn |
| `app/news/[slug]/page.tsx` | Route động cho từng bài viết, có `generateStaticParams` + `generateMetadata` |
| `components/seo/JsonLd.tsx` | 5 component JSON-LD: Organization, WebSite, Product, NewsArticle, BreadcrumbList |

**Files được mở rộng:**

| File | Thay đổi |
|---|---|
| `data/news.ts` | Đổi schema sang `NewsArticle` mới: thêm `publishedAt` (ISO), `excerpt`, `bodyHtml` (rich content), `author`, `seo` overrides |
| `app/news/page.tsx` | Đọc qua `getNewsRepository()`, link card về `/news/[slug]`, thêm canonical + OG + breadcrumb JSON-LD |
| `app/products/[slug]/page.tsx` | Per-item canonical, per-item OG image (lấy ảnh sản phẩm), Twitter card, gắn `<ProductJsonLd>` + `<BreadcrumbJsonLd>` |
| `app/products/page.tsx` | Thêm canonical + OG cho listing, gắn `<BreadcrumbJsonLd>` |
| `app/contact/page.tsx` | Thêm canonical |
| `app/layout.tsx` | Inject `<OrganizationJsonLd>` + `<WebSiteJsonLd>` toàn site, thêm canonical root |
| `app/sitemap.ts` | Liệt kê thêm 3 news slugs với `lastModified = publishedAt` |

**SEO checklist sau Đợt 1:**

| Hạng mục | Products | News | Notes |
|---|---|---|---|
| `generateMetadata` per-item | ✅ | ✅ | title, description từ field `seo` (override) hoặc fallback |
| URL slug rõ ràng | ✅ | ✅ | `/products/<slug>`, `/news/<slug>` |
| Canonical URL | ✅ | ✅ | `alternates.canonical` mọi page |
| Per-item OG image | ✅ | ✅ | Lấy ảnh chính của sản phẩm/bài viết |
| Twitter `summary_large_image` | ✅ | ✅ | |
| Sitemap include detail | ✅ | ✅ | `app/sitemap.ts` đọc qua repository |
| JSON-LD Schema.org | ✅ Product | ✅ NewsArticle | Có cả Organization + WebSite + Breadcrumb toàn site |
| `<time dateTime>` chuẩn HTML5 | n/a | ✅ | News card + detail header |
| `lang="vi"` + `inLanguage: "vi-VN"` | ✅ | ✅ | |

**Repository pattern — sẵn sàng cắm API:**

```
Page → getNewsRepository() → LocalNewsRepository → đọc data/news.ts
```

Khi có endpoint backend, chỉ cần:
1. Tạo `lib/news/api-repository.ts` implement `NewsRepository`.
2. Đổi 1 dòng trong `lib/news/repository.ts` → instance = ApiNewsRepository(...).
3. Pages, sitemap, generateStaticParams, JSON-LD **không sửa 1 chữ**.

(Phần code adapter HTTP cụ thể đợi endpoint shape từ backend mới viết — xem mục **Đợt 2** ở section 3.5.)

**Build output sau Đợt 1:**

```
22 routes total (tăng từ 19):
├ /news/nang-cap-10-day-chuyen-be-dap-2026
└ /news/chung-nhan-than-thien-moi-truong-2026
```

Tất cả SSG. SEO crawler không cần JS để đọc nội dung.

---

## 1. Lịch sử migration

### Trước khi migrate (phiên bản cũ)

- Trang tĩnh HTML/CSS/JS thuần, không có build system.
- Root `index.html` render full-screen `<iframe>` trỏ vào `styles/blue/index.html` (theme-shell pattern).
- 8 trang HTML riêng lẻ trong `styles/blue/`: `index.html`, `products.html`, 4 file `product-detail-*.html` (mỗi file 1 sản phẩm), `news.html`, `contact.html`.
- 1 file `styles.css` (40K) dùng chung, 1 file `script.js` (4.1K) với hero slider, mobile menu, FAQ accordion, header scroll, IntersectionObserver fill.
- Dùng CDN: Font Awesome 6.4.0, AOS 2.3.1, Google Fonts (Be Vietnam Pro).
- Ảnh ở `assets/images/` tham chiếu bằng path tương đối `../../assets/images/...`.

### Sau lần migrate sang Next.js

- **Next.js 15 App Router + TypeScript + Tailwind CSS**.
- Bỏ iframe shell — Next.js là shell luôn.
- Gộp 4 file `product-detail-*.html` thành 1 route động `/products/[slug]`.
- **Products dùng repository pattern** để sau này cắm CMS dễ: page chỉ gọi `getProductRepository()`, đổi implementation = đổi 1 dòng.
- Bỏ CDN: dùng `next/font` (Be Vietnam Pro), `lucide-react` thay Font Awesome, component `<Reveal>` tự viết thay AOS.
- Mọi ảnh dùng `next/image` (auto AVIF/WebP, lazy-load).
- SEO động: `app/sitemap.ts` tự liệt kê 10 product slugs, `app/robots.ts`, `generateMetadata` từng trang.
- Xoá hết: `index.html` (root), `styles/`, `assets/`, `robots.txt` cũ, `sitemap.xml` cũ.

### Build output

Image chạy Next.js standalone. Các trang nội dung và sitemap đọc Directus lúc chạy.

---

## 2. Cấu trúc thư mục

```
baobi-minhtin/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout: <html lang="vi">, font, Header, Footer, TopBar, FloatingButtons
│   ├── page.tsx                  # Trang chủ (compose 10 section)
│   ├── globals.css               # Tailwind + CSS vars + keyframes + component classes (@layer components)
│   ├── not-found.tsx             # 404
│   ├── sitemap.ts                # Dynamic sitemap (liệt kê cả product slugs)
│   ├── robots.ts                 # robots.txt
│   ├── san-pham/
│   │   ├── page.tsx              # Danh sách sản phẩm
│   │   └── [slug]/page.tsx       # Chi tiết sản phẩm, JSON-LD Product
│   ├── tin-tuc/
│   │   ├── page.tsx              # Danh sách bài viết
│   │   └── [slug]/page.tsx       # Chi tiết bài viết, JSON-LD NewsArticle
│   └── lien-he/page.tsx          # Trang liên hệ
│
├── components/
│   ├── Reveal.tsx                # Thay AOS: IntersectionObserver + animation
│   ├── seo/
│   │   └── JsonLd.tsx            # 5 component: Organization, WebSite, Product, Article, Breadcrumb
│   ├── layout/
│   │   ├── Header.tsx            # Sticky nav + mega-menu (client — usePathname)
│   │   ├── HeaderScrollWatcher.tsx  # Gắn class .scrolled khi scrollY > 60
│   │   ├── MobileMenu.tsx        # Drawer (client)
│   │   ├── TopBar.tsx            # Thanh trust indicators + email + hotline (ẩn trên mobile)
│   │   ├── Footer.tsx
│   │   └── FloatingButtons.tsx   # Phone / Zalo / Messenger
│   ├── home/
│   │   ├── HeroSlider.tsx        # 5 slide auto-rotate 4s (client)
│   │   ├── StatsBar.tsx          # 4 stats: 10+ năm / 500+ KH / 5M+ đvị / ISO
│   │   ├── AboutSection.tsx      # Asymmetric 2-col + badge 10+
│   │   ├── WhyUsBento.tsx        # Bento grid 5 card
│   │   ├── ProductsShowcase.tsx  # Đọc repo.list({ featured: true })
│   │   ├── MachineryScroll.tsx   # Horizontal scroll 4 máy
│   │   ├── ProcessTimeline.tsx   # 6 bước + IntersectionObserver fill (client)
│   │   ├── PartnersMarquee.tsx   # Infinite marquee
│   │   ├── FaqAccordion.tsx      # Single-open accordion (client)
│   │   └── ContactMap.tsx        # Google Maps embed
│   └── product/
│       ├── ProductCard.tsx
│       ├── ProductGallery.tsx    # Thumbnails + main (client, useState)
│       └── SpecsTable.tsx
│
├── lib/
│   ├── site.ts                   # Company info (tên, hotline, email, địa chỉ, map embed)
│   ├── products/
│   │   ├── types.ts              # Product, ProductCategory, ProductSpecRow, ...
│   │   ├── repository.ts         # ProductRepository interface + getProductRepository()
│   │   ├── local-repository.ts   # Impl default — đọc từ data/products.ts
│   │   └── index.ts              # Re-export gọn
│   └── news/
│       ├── types.ts              # NewsArticle, NewsTag, NewsImage
│       ├── repository.ts         # NewsRepository interface + getNewsRepository()
│       ├── local-repository.ts   # Impl default — đọc từ data/news.ts
│       └── index.ts              # Re-export gọn
│
├── data/
│   ├── products.ts               # 10 seed product (sẽ thay bằng CMS)
│   └── news.ts                   # 3 seed article (đầy đủ bodyHtml, excerpt, author, seo)
│
├── public/
│   └── images/                   # 24 ảnh (logo, banner, sản phẩm, máy móc, proc icons)
│
├── tailwind.config.ts            # Design tokens: navy-*, orange-*, shadows, keyframes
├── postcss.config.js
├── next.config.mjs
├── tsconfig.json
├── package.json
├── next-env.d.ts
├── LICENSE
└── README.md                     # (file này)
```

---

## 3. Hướng dẫn cho người mới

### 3.1. Yêu cầu

- Node.js 22 LTS.
- pnpm 11.1.3 và lockfile `pnpm-lock.yaml`.
- Editor: VS Code + extension Tailwind CSS IntelliSense + ESLint.

### 3.2. Chạy lần đầu

```bash
git clone <repo>
cd baobi-minhtin
pnpm install --frozen-lockfile
pnpm dev
# Mở http://localhost:3000
```

Các lệnh chính:

| Lệnh            | Mục đích                                                   |
|-----------------|------------------------------------------------------------|
| `pnpm dev`   | Dev server (hot reload) trên :3000                         |
| `pnpm build` | Build production (standalone) ra `.next/`                         |
| `pnpm start` | Chạy bản đã build (production local)                       |
| `pnpm exec tsc --noEmit`  | Kiểm tra TypeScript                                                |

### 3.3. Cách làm việc với codebase

#### Edit copy / text tiếng Việt

- Phần lớn text nằm ngay trong các file `components/home/*.tsx` (vì mỗi section có riêng string). Ctrl-F search text tiếng Việt là thấy.
- Thông tin công ty (hotline, email, địa chỉ, bản đồ...) tập trung ở `lib/site.ts` — sửa 1 chỗ áp dụng toàn site.
- FAQ: `components/home/FaqAccordion.tsx` (mảng `faqs`).
- Hero slides: `components/home/HeroSlider.tsx` (mảng `slides`).
- Stats: `components/home/StatsBar.tsx` (mảng `stats`).
- Máy móc: `components/home/MachineryScroll.tsx` (mảng `machines`).
- 6 bước quy trình: `components/home/ProcessTimeline.tsx` (mảng `steps`).

#### Thêm/sửa sản phẩm (khi chưa có CMS)

Sửa file `data/products.ts`. Mỗi sản phẩm là 1 object theo interface `Product` (xem `lib/products/types.ts`):

```ts
{
  slug: "...",                 // URL: /products/<slug>
  name: "Tên đầy đủ",
  category: "pe-film" | "carton" | "cod-box" | "paper-bag" | "other",
  categoryLabel: "Màng PE / Nilon",
  shortDescription: "...",      // hiển thị trên card
  longDescriptionHtml: "...",   // Mô tả chi tiết dạng rich text
  priceLabel: "Liên Hệ Báo Giá Xưởng",
  images: [{ src: "/images/xxx.png", alt: "..." }],
  specs: [{ label: "...", value: "..." }, ...],
  featured: true,               // true → hiện ở "Sản Phẩm Nổi Bật" home
  listingOrder: 1,              // thứ tự trên /products
  seo: { title: "...", description: "..." }
}
```

Sau khi sửa, rebuild (hoặc dev server tự reload). Sitemap đọc dữ liệu từ repository.

Nút **Yêu cầu báo giá** trên trang chi tiết dẫn đến `/lien-he`. Với CMS cũ, sau khi cập nhật web, chạy `pnpm cms:init --remove-product-ctas` để xóa trường `products.ctas` cùng bản dịch của trường trong Studio.

Trường **Thông số kỹ thuật** có thể để trống hoặc nhập `[]`. Trang chi tiết chỉ hiển thị mục này khi có thông số. Lệnh `pnpm cms:init` tự cập nhật trường này thành tùy chọn trên Directus đã khởi tạo.

#### Thêm/sửa bài viết tin tức (khi chưa có CMS)

Sửa file `data/news.ts`. Mỗi bài là 1 object theo interface `NewsArticle` (xem `lib/news/types.ts`):

```ts
{
  slug: "ten-bai-viet-thang-khong-dau",   // URL: /news/<slug>
  title: "Tiêu đề bài viết",
  publishedAt: "2026-11-25",              // ISO date — dùng cho <time> + JSON-LD
  displayDate: "25/11/2026",              // Hiển thị cho user
  tag: "Vận Hành",                         // | "Sản Phẩm" | "Hoạt Động" | "Sự Kiện" | "Công Nghệ"
  image: {
    src: "/images/xxx.png",
    alt: "Mô tả ảnh",
    width: 1200, height: 630,             // Optional, dùng cho OG share
  },
  excerpt: "Tóm tắt 1-2 câu, hiện trên card và meta description fallback.",
  bodyHtml: `<p>...</p><h3>...</h3><ul><li>...</li></ul>`,
  author: { name: "Phòng Truyền Thông MTP", role: "Editor" },
  listingOrder: 1,
  seo: {                                   // Optional override
    title: "SEO title (≤60 chars)",
    description: "SEO description (≤160 chars)",
  },
}
```

Sau khi sửa:
- Route `/news/<slug>` tự sinh khi build.
- Sitemap tự cập nhật với `lastModified = publishedAt`.
- JSON-LD `NewsArticle` tự render trong `<head>`.
- OG image cho Facebook/Zalo share = `image.src`.

#### Thêm ảnh

- Copy file vào `public/images/`.
- Reference bằng absolute path: `/images/xxx.png` (không có `/public`).
- Ưu tiên `.png` hoặc `.svg` nếu là logo; Next sẽ tự serve AVIF/WebP qua `next/image`.

#### Thêm route / page mới

Tạo file `app/<tên>/page.tsx`:

```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tiêu đề",
  description: "Mô tả SEO",
};

export default function MyPage() {
  return <main className="container-x py-20">Hello</main>;
}
```

Nếu muốn link xuất hiện trên nav, sửa `components/layout/Header.tsx` (desktop) + `components/layout/MobileMenu.tsx` (mobile).

Nếu muốn route xuất hiện trên sitemap, thêm vào `app/sitemap.ts` (phần `staticRoutes`).

#### Server Component vs Client Component

Mặc định mọi component là **Server Component** (render trên server, nhẹ hơn). Chỉ thêm `"use client"` ở đầu file khi:

- Có `useState`, `useEffect`, `useRef`, `useContext`.
- Có event handler (`onClick`, `onChange`, ...).
- Gọi API browser (`window`, `localStorage`, `IntersectionObserver`).

Các file đã `"use client"` trong project:
- `HeroSlider`, `ProcessTimeline`, `FaqAccordion`, `MobileMenu`, `Header`, `HeaderScrollWatcher`, `Reveal`, `ProductGallery`.

### 3.4. Design tokens & Tailwind

Màu + shadow + radius đã map vào Tailwind theme ở `tailwind.config.ts`:

| Token             | Tailwind class                   | Giá trị         |
|-------------------|----------------------------------|-----------------|
| Navy primary      | `bg-navy-700`                    | `#1A3C5B`       |
| Navy darkest      | `bg-navy-900`                    | `#0A1929`       |
| Orange accent     | `text-orange-500` / `bg-orange-500` | `#F46F22`    |
| Off-white bg      | `bg-offwhite`                    | `#F8FAFC`       |
| Shadow navy       | `shadow-navy`                    | big drop shadow |
| Shadow glow       | `shadow-glow`                    | orange glow     |
| Radius sm/md/lg   | `rounded-sm` / `rounded-md` / ... | 8/16/24/36 px   |

Class component tái sử dụng (trong `app/globals.css` `@layer components`):
- `.container-x` — container chính max-width 1280px, padding 24px.
- `.tag-label` — tag chữ nhỏ cam (dùng trên đầu mỗi section).
- `.btn`, `.btn-primary`, `.btn-outline`, `.btn-ghost` — nút bấm.

### 3.5. Nội dung trong Directus

Sản phẩm và tin tức được quản lý trong Directus Studio. Website dùng token chỉ đọc và lấy các mục đã xuất bản cho trang chủ, danh sách, trang chi tiết và sitemap. Khi chạy local với cả `DIRECTUS_URL` và `DIRECTUS_READ_TOKEN` để trống, website dùng seed trong `data/`.

Studio mặc định dùng tiếng Việt cho biểu mẫu **Sản phẩm**, **Tin tức** và các trường ảnh. Mỗi tài khoản có thể chọn ngôn ngữ riêng trong hồ sơ. Với Directus đang có dữ liệu, chạy `pnpm cms:init --studio-vi` để cập nhật nhãn và ngôn ngữ mặc định.

Mỗi mục có một slug duy nhất trong collection. Giữ slug khi sửa nội dung để các liên kết cũ tiếp tục hoạt động.

Trong Studio, mở mục tin tức hoặc sản phẩm, tìm trường **Ảnh từ thư viện** rồi thêm dòng ảnh. Chọn ảnh đã có trong File Library hoặc tải ảnh mới, chọn loại ảnh và điền mô tả thay thế. Kéo các dòng để đổi thứ tự. Với tin tức, dòng **Ảnh bìa** đầu tiên là ảnh trên danh sách và đầu bài viết, còn các dòng **Bộ ảnh** vào carousel. Với sản phẩm, ảnh đầu của **Bộ ảnh** là ảnh đại diện và **Ảnh chi tiết** hiển thị ở phần riêng.

`pnpm cms:init` tạo quan hệ ảnh và chuyển các ảnh cũ có sẵn trong `public/images` lên thư mục **Ảnh website** của Directus. Với CMS đang có dữ liệu, dùng `pnpm cms:init --media-only` để chuyển ảnh của các mục hiện có mà không nhập lại nội dung mẫu. Các URL cũ bên ngoài vẫn hiển thị cho tới khi được thay bằng ảnh từ thư viện. Web phục vụ ảnh liên kết với nội dung đã xuất bản qua `/media/<id>`, dùng token ở phía server để đọc file trong Directus.

### 3.5.4. SEO & Structured Data (JSON-LD)

Trong mục **Tin tức** và **Sản phẩm** của Directus, nhập **Tiêu đề SEO** và **Mô tả SEO** nếu muốn dùng nội dung riêng cho metadata hoặc bản xem trước khi chia sẻ. Hai ô nằm ngay dưới trường nội dung tương ứng. Tin tức dùng tiêu đề và đoạn tóm tắt khi để trống. Sản phẩm dùng tên và phần văn bản của **Mô tả chi tiết**, hoặc mô tả ngắn nếu chưa nhập ô này. Chạy `pnpm cms:init --skip-seed` để nâng cấp CMS hiện có, chuyển SEO JSON cũ sang hai ô mới và chuyển mô tả dài dạng văn bản sang rich text.

File `components/seo/JsonLd.tsx` export 5 component server-side (render thành `<script type="application/ld+json">`):

| Component | Dùng ở đâu | Schema.org type |
|---|---|---|
| `<OrganizationJsonLd />` | `app/layout.tsx` (toàn site) | `Organization` |
| `<WebSiteJsonLd />` | `app/layout.tsx` (toàn site) | `WebSite` |
| `<ProductJsonLd product={...} />` | `app/products/[slug]/page.tsx` | `Product` + `Offer` + `PropertyValue` |
| `<ArticleJsonLd article={...} />` | `app/news/[slug]/page.tsx` | `NewsArticle` |
| `<BreadcrumbJsonLd items={[...]} />` | `/products`, `/products/[slug]`, `/news`, `/news/[slug]` | `BreadcrumbList` |

**Lợi ích:** Google Search hiển thị **Rich Results** (giá + brand + đánh giá trên kết quả tìm kiếm cho Product; ngày + tác giả + thumbnail nổi bật cho Article; breadcrumb trong SERP).

**Kiểm tra sau khi deploy:**
- [Google Rich Results Test](https://search.google.com/test/rich-results) — dán URL để xem Google nhận dạng được schema không.
- [Schema.org Validator](https://validator.schema.org/) — validate JSON-LD hợp lệ.
- Share URL lên Facebook / Zalo → kiểm tra ảnh + title đúng (phần OG).

**Khi nào cần thêm JSON-LD mới:**
- Page FAQ → thêm `FAQPage` type.
- Page danh sách sản phẩm theo category → thêm `ItemList`.
- Contact page → thêm `LocalBusiness` (có giờ mở cửa, toạ độ).
- Video trong bài viết → thêm `VideoObject`.

Pattern: thêm function mới vào `components/seo/JsonLd.tsx`, dùng `JsonLdScript` helper có sẵn.

### 3.6. Deploy bằng Docker Compose

Cần Docker Engine và Docker Compose. Máy chạy lệnh khởi tạo CMS cần Node.js 22 và pnpm 11.1.3. Có thể chạy `docker build -t baobi-minhtin:local .` độc lập với Directus và bí mật triển khai. Lệnh Compose cần các biến bên dưới để đọc cấu hình dịch vụ.

#### Cấu hình biến

Dùng [mẫu biến](.env.example) làm danh sách để cấu hình từng biến qua shell hoặc hệ thống quản lý bí mật. Đặt giá trị riêng cho mật khẩu PostgreSQL, mật khẩu quản trị, secret Directus và token đọc. Compose nhận từng biến qua `environment:`. Với PowerShell, đặt biến bằng `$env:TEN_BIEN = 'gia-tri'`; với Bash, dùng `export TEN_BIEN='gia-tri'`. Bật `COMPOSE_DISABLE_ENV_FILE=1` để Compose bỏ qua tệp `.env` mặc định.

Khi chạy local, mặc định web ở <http://web.localhost> và Studio ở <http://cms.localhost/admin>. Nếu hệ điều hành không phân giải hai tên này, thêm `127.0.0.1 web.localhost cms.localhost` vào file hosts để Node.js truy cập được CMS. Nếu chọn cổng HTTP khác, thêm cổng vào `SITE_URL` và `DIRECTUS_PUBLIC_URL`.

#### Chạy HTTP local

```bash
docker compose -f compose.yaml -f compose.local.yaml build web
docker compose -f compose.yaml -f compose.local.yaml up -d --wait --no-build
pnpm install --frozen-lockfile
pnpm cms:init
```

Nếu chuyển một project đang chạy production sang HTTP local, dừng connector trước bằng `docker compose stop cloudflared`. Dùng lại cùng project để giữ dữ liệu PostgreSQL và file upload.

Sau khi Compose khởi động, lệnh `pnpm cms:init` đăng nhập bằng tài khoản quản trị, tạo collection và cấp quyền cho tài khoản đọc. Seed nhập 10 sản phẩm và 2 bài viết. Chạy lại sẽ cập nhật cấu hình CMS, bổ sung slug còn thiếu và giữ dữ liệu đã chỉnh trong Studio. Dùng trạng thái `published` để hiển thị nội dung lên web.

Stack ghim Directus 11.17.4 cho chính sách đọc theo trạng thái. Khi nâng cấp lên Directus 12, kiểm tra license có hỗ trợ custom permission rules trước khi chuyển dữ liệu. [Directus self-hosting](https://directus.com/docs/self-hosting/overview)

Để dùng GHCR khi test local, đặt `WEB_IMAGE` thành `ghcr.io/zeal-games-studio-development/baobi-minhtin:v1.2.3` rồi chạy:

```bash
docker compose -f compose.yaml -f compose.local.yaml pull
docker compose -f compose.yaml -f compose.local.yaml up -d --wait --no-build
```

Package GHCR riêng tư yêu cầu đăng nhập trước khi pull. GitHub Actions publish khi push tag số như `v1.2.3`. Tag dài có dạng `v1.2.3-<commit-sha>-<run-id>.<run-attempt>`. `latest` trỏ tới image được push với tag đó gần nhất. Có thể ghim tag dài trong `WEB_IMAGE` để truy vết hoặc quay lại đúng build cũ.

#### Production qua Cloudflare Tunnel

Trong Cloudflare Dashboard, vào **Networking → Tunnels** và tạo tunnel `baobi-minhtin`. Lưu connector token vào biến `CLOUDFLARE_TUNNEL_TOKEN` trong shell hoặc `.env` local được Git bỏ qua. Nếu dùng `.env`, đặt `COMPOSE_DISABLE_ENV_FILE=0` để Compose đọc các giá trị. [Thiết lập Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/get-started/)

Đặt `WEB_HOST=minhtinjsc.com`, `CMS_HOST=cms.minhtinjsc.com`, `SITE_URL=https://minhtinjsc.com` và `DIRECTUS_PUBLIC_URL=https://cms.minhtinjsc.com`. Sau khi build hoặc pull web image, chạy trên cùng project Compose để dùng lại dữ liệu:

```bash
docker compose up -d --wait --no-build
docker compose logs --tail=30 cloudflared
```

Tunnel đi ra Cloudflare qua TCP `7844`. Nginx nhận HTTP trong mạng Docker và Cloudflare phục vụ HTTPS cho khách truy cập. Docker không publish cổng `80/443` trong chế độ này và Nginx không cần chứng chỉ origin.

Khi Dashboard báo connector **Healthy**, lưu bản ghi DNS cũ để có thể khôi phục. Trong tab **Routes**, thêm hai **Published application routes** sau và thay các bản ghi DNS origin trùng tên bằng bản ghi proxied của Tunnel. [Định tuyến Tunnel](https://developers.cloudflare.com/tunnel/concepts/routing/)

| Hostname | Service | HTTP Host Header |
|---|---|---|
| `minhtinjsc.com` | `http://nginx:80` | `minhtinjsc.com` |
| `cms.minhtinjsc.com` | `http://nginx:80` | `cms.minhtinjsc.com` |

Đặt bản ghi `www` là CNAME **Proxied** trỏ đến `minhtinjsc.com`. Trong **Rules → Redirect Rules**, chuyển `www.minhtinjsc.com` về `https://minhtinjsc.com` bằng `308`, giữ đường dẫn và query string. Với hai hostname còn lại, bật chuyển HTTP sang HTTPS ở Cloudflare. Kiểm tra trang chủ, tin tức, đăng nhập Studio và redirect `www` sau khi đổi DNS. Studio tiếp tục dùng đăng nhập Directus. [Quy tắc chuyển hướng](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/settings/)

### 3.7. Checklist khi thêm section mới ở home

1. Tạo component mới ở `components/home/MySection.tsx`.
2. Import và đặt vào đúng vị trí trong `app/page.tsx`.
3. Nếu section có interactivity (state, event) — thêm `"use client"`.
4. Muốn có scroll animation — bọc element bằng `<Reveal delay={100}>...</Reveal>`.
5. Dùng class `container-x` để align với các section khác.
6. Ảnh dùng `next/image` với `fill` + `sizes` prop.

### 3.8. Các pattern có sẵn

- **Section dark/light xen kẽ:** `bg-offwhite` ↔ `bg-navy-900` ↔ `bg-navy-800` để tạo nhịp visual.
- **Reveal on scroll:** `<Reveal delay={i*50}>` trong map loop tạo hiệu ứng xuất hiện lần lượt.
- **Glass card:** `bg-white/5 border border-white/10 backdrop-blur-md` trên nền tối.
- **Hover elevate:** `transition-all hover:-translate-y-1 hover:shadow-lgnavy`.
- **Tag label:** `<div className="tag-label"><Icon size={14} /> Text</div>`.

### 3.9. Troubleshooting

| Vấn đề                                    | Giải pháp                                                       |
|-------------------------------------------|-----------------------------------------------------------------|
| Build fail do type error                  | `pnpm exec tsc --noEmit` + fix từng file; đừng bao giờ `any`              |
| Ảnh không load                            | Kiểm tra path bắt đầu bằng `/images/...` (không có `/public`)   |
| Mega menu bị cắt                          | Kiểm tra `overflow` ở container cha (header + main đều tránh)   |
| Hero slider không tự rotate               | DevTools console check lỗi, đảm bảo file có `"use client"`      |
| `useRouter`/`usePathname` báo lỗi         | Import từ `next/navigation`, không phải `next/router` (pages)   |
| Scroll không smooth                       | Đã có `scroll-behavior: smooth` trong globals.css               |
| Active nav highlight sai                  | Header dùng `usePathname` — kiểm tra đường dẫn trả về           |

---

## 4. Checklist bảo trì định kỳ

- [ ] Update dependencies: `pnpm outdated` + `pnpm update`, chạy lại `pnpm build` để verify.
- [ ] Kiểm tra broken links trong `data/products.ts` (đảm bảo `images.src` tồn tại trong `public/images/`).
- [ ] Cập nhật `lib/site.ts` nếu công ty đổi địa chỉ, hotline, email.
- [ ] Cập nhật `copyright © 2026` trong `components/layout/Footer.tsx`.
- [ ] Sao lưu PostgreSQL và file upload Directus trước khi nâng cấp.

---

## 5. Công nghệ dùng

| Lib                 | Mục đích                                 |
|---------------------|------------------------------------------|
| next 15             | Framework, App Router, standalone               |
| react 19            | UI runtime                               |
| typescript 5        | Type safety                              |
| tailwindcss 3.4     | Utility CSS                              |
| lucide-react        | Icons (thay Font Awesome)                |
| next/font           | Be Vietnam Pro (self-host)               |
| next/image          | Ảnh tối ưu (AVIF/WebP, lazy)             |

---

## 6. Contact & owner

- Company: **Minh Tín Plastics (MTP)**
- Hotline: 090 000 0000
- Email: b2b@mtplastics.com
- Địa chỉ: Lô A2, KCN Tân Bình, TP.HCM

License: xem file `LICENSE`.
