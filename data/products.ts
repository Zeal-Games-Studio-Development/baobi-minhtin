import type { Product } from "@/lib/products/types";
import { site } from "@/lib/site";

// One entry per construction, rather than one per color or sample brand.
const packagingStyles = [
  {
    slug: "tui-dung-co-voi",
    name: "Túi đứng có vòi",
    image: "01-tui-voi-cam.jpg",
    description: "Đáy xếp giúp túi đứng khi trưng bày. Vòi rót có nắp vặn, phù hợp cho sản phẩm dạng lỏng, sệt hoặc thạch uống.",
  },
  {
    slug: "tui-dung-day-xep-co-zip",
    name: "Túi đứng đáy xếp có zip",
    image: "02-tui-dung-vang-kim.jpg",
    description: "Túi tự đứng nhờ đáy xếp, có khóa zip để đóng lại sau khi mở. Mặt túi kín, không có ô trong.",
  },
  {
    slug: "tui-co-quai-xach",
    name: "Túi có quai xách",
    image: "03-tui-quai-xach.jpg",
    description: "Quai xách được đục trực tiếp ở phần đầu túi, thuận tiện khi cầm. Hông xếp tạo thêm không gian chứa bên trong.",
  },
  {
    slug: "tui-det-lo-treo-co-o-trong",
    name: "Túi dẹt có lỗ treo và ô trong",
    image: "04-tui-banh-trang.jpg",
    description: "Túi dẹt có lỗ treo trên mép trên và ô trong ở mặt trước để nhìn thấy sản phẩm, như bánh tráng hoặc bánh mỏng.",
  },
  {
    slug: "tui-det-han-mep",
    name: "Túi dẹt hàn mép",
    image: "10-tui-thanh-long.jpg",
    description: "Dáng dẹt, hàn mép, không có lỗ treo. Có thể tham khảo cho thực phẩm đóng gói trưng bày trên kệ hoặc trong tủ đông.",
  },
  {
    slug: "tui-dung-co-o-trong",
    name: "Túi đứng có ô trong",
    image: "12-tui-hat-huong-duong-trang.jpg",
    description: "Đáy xếp giúp túi tự đứng, còn ô trong ở mặt trước cho thấy hàng bên trong, như các loại hạt hoặc đồ ăn khô.",
  },
  {
    slug: "tui-ca-phe-hong-xep",
    name: "Túi cà phê hông xếp",
    image: "13-tui-ca-phe-arabica.jpg",
    description: "Hai hông xếp mở rộng khi đóng gói, tạo dáng gọn khi dựng đứng. Phù hợp để tham khảo cho cà phê hạt hoặc cà phê xay.",
  },
  {
    slug: "tui-det-lo-treo",
    name: "Túi dẹt có lỗ treo",
    image: "17-tui-banh-pia-dua-sau-rieng.jpg",
    description: "Túi dẹt hàn mép, có lỗ để trưng bày trên móc. Mặt túi kín, không có ô trong.",
  },
  {
    slug: "tui-dung-zip-lo-treo",
    name: "Túi đứng có zip và lỗ treo",
    image: "24-tui-snack-gao.jpg",
    description: "Đáy xếp để dựng trên kệ, lỗ treo để trưng bày trên móc và khóa zip để đóng lại sau khi mở.",
  },
];

const film: Product = {
  slug: "mang-lldpe-3-lop-abc",
  name: "Màng LLDPE thổi 3 lớp ABC",
  category: "pe-film",
  categoryLabel: "Minh Tín trực tiếp sản xuất",
  shortDescription: "Màng dạng cuộn, trong suốt, không in, phục vụ gia công bao bì mềm.",
  longDescription: "Minh Tín sản xuất màng LLDPE thổi 3 lớp ABC trên dây chuyền Rajoo. Màng có thể dùng làm lớp hàn dán hoặc một lớp trong cấu trúc bao bì mềm sau khi gia công hoặc ghép.",
  priceLabel: "Liên hệ báo giá",
  images: [{ src: "/images/process/thanh-pham-cuon-mang-lldpe.jpg", alt: "Cuộn màng LLDPE thành phẩm đã đóng gói và dán tem" }],
  specs: [
    { label: "Cấu trúc", value: "Màng thổi 3 lớp A/B/C" },
    { label: "Dạng thành phẩm", value: "Cuộn trong suốt, không in" },
    { label: "Khổ màng", value: "Đến 1.800 mm, theo quy cách đặt hàng" },
    { label: "Độ dày", value: "Thống nhất theo mã hàng" },
  ],
  ctas: [
    { label: "Yêu cầu báo giá", href: "/lien-he", variant: "primary", icon: "paper-plane" },
    { label: `Gọi tư vấn: ${site.hotline}`, href: site.hotlineHref, variant: "outline", icon: "phone" },
  ],
  featured: true,
  listingOrder: 0,
};

const palletWrap: Product = {
  slug: "mang-pe-stretch",
  name: "Màng quấn pallet công nghiệp",
  category: "pe-film",
  categoryLabel: "Màng PE quấn hàng",
  shortDescription: "Màng PE co giãn dạng cuộn, dùng để quấn và cố định kiện hàng trên pallet.",
  priceLabel: "Liên hệ báo giá",
  images: [{ src: "/images/mang-quan-pallet.jpg", alt: "Bốn cuộn màng PE trong suốt dùng để quấn pallet" }],
  specs: [],
  ctas: [
    { label: "Yêu cầu báo giá", href: "/lien-he", variant: "primary", icon: "paper-plane" },
    { label: `Gọi tư vấn: ${site.hotline}`, href: site.hotlineHref, variant: "outline", icon: "phone" },
  ],
  listingOrder: 1,
};

const samples: Product[] = packagingStyles.map((style, index) => ({
  slug: style.slug,
  name: style.name,
  category: "flexible-packaging",
  categoryLabel: "Bao bì mềm",
  shortDescription: style.description,
  priceLabel: "Liên hệ báo giá",
  images: [{
    src: `/images/customer-products/banana-pro-demo/${style.image}`,
    alt: `Mẫu minh họa ${style.name.toLocaleLowerCase("vi-VN")} không nhãn`,
  }],
  specs: [],
  ctas: [{ label: "Yêu cầu báo giá", href: "/lien-he", variant: "primary", icon: "paper-plane" }],
  seo: { title: style.name, description: style.description },
  featured: index < 3,
  listingOrder: index + 2,
}));

export const products: Product[] = [film, palletWrap, ...samples];
