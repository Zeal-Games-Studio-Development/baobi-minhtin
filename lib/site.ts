export const site = {
  name: "Minh Tín Plastics",
  shortName: "MTP",
  tagline: "Công ty cổ phần bao bì nhựa Minh Tín",
  seoTitle: "Minh Tín Plastics | Sản xuất bao bì nhựa",
  description:
    "Minh Tín Plastics sản xuất bao bì nhựa cho doanh nghiệp. Tìm hiểu các dòng sản phẩm, năng lực sản xuất và liên hệ để được tư vấn theo nhu cầu đóng gói.",
  get url() {
    return (process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "https://minhtinjsc.com").replace(/\/$/, "");
  },
  email: "sales@minhtinjsc.com",
  contactEmail: "sales@minhtinjsc.com",
  hotline: "0913 944 095",
  hotlineHref: "tel:0913944095",
  zaloHref: "https://zalo.me/0913944095",
  messengerHref: "",
  factoryAddress: "34 Ấp 7B, xã Mỹ Yên, Tỉnh Tây Ninh, Việt Nam",
  factoryAddressFull: "34 Ấp 7B, xã Mỹ Yên, Tỉnh Tây Ninh, Việt Nam",
  officeAddress: "34 Ấp 7B, xã Mỹ Yên, Tỉnh Tây Ninh, Việt Nam",
  mapEmbedSrc:
    "https://www.google.com/maps?q=C%C3%B4ng%20Ty%20C%E1%BB%95%20Ph%E1%BA%A7n%20Th%C6%B0%C6%A1ng%20M%E1%BA%A1i%20S%E1%BA%A3n%20Xu%E1%BA%A5t%20Bao%20B%C3%AC%20Th%C3%A0nh%20L%E1%BB%A3i%2C%2034%20%E1%BA%A4p%207B%2C%20M%E1%BB%B9%20Y%C3%AAn%2C%20T%C3%A2y%20Ninh%2C%20Vi%E1%BB%87t%20Nam&output=embed",
} as const;

export const routes = {
  home: "/",
  about: "/nang-luc",
  products: "/san-pham",
  product: (slug: string) => `/san-pham/${slug}`,
  news: "/tin-tuc",
  article: (slug: string) => `/tin-tuc/${slug}`,
  contact: "/lien-he",
} as const;

export const navLinks = [
  { href: routes.home, label: "Trang Chủ" },
  { href: routes.products, label: "Sản Phẩm", hasMegaMenu: true },
  { href: routes.about, label: "Năng Lực" },
  { href: routes.news, label: "Tin Tức" },
  { href: routes.contact, label: "Liên Hệ" },
] as const;
