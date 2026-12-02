import Image from "next/image";

const customerProducts = [
  {
    image: "anh_1.jpg",
    title: "Túi Đứng Gắn Vòi (Spout Pouch)",
    description: "Túi có đáy xếp để tự đứng khi trưng bày, tích hợp vòi rót và nắp vặn. Ảnh cũng có các mẫu túi đứng không gắn vòi.",
    alt: "Túi đứng có vòi và nắp vặn, trưng bày cùng các mẫu túi đứng không vòi",
  },
  {
    image: "anh_2.jpg",
    title: "Túi Đứng Đáy Xếp (Doypack)",
    description: "Đáy xếp mở ra khi đóng gói, giúp túi đứng trên kệ. Ảnh cũng có các mẫu túi bế lỗ xách ở mép trên.",
    alt: "Các mẫu túi đứng đáy xếp ở kệ dưới và túi bế lỗ xách ở kệ trên",
  },
  {
    image: "anh_3.jpg",
    title: "Màng In Dạng Cuộn (Rollstock)",
    description: "Màng bao bì in sẵn dạng cuộn để cấp vào máy đóng gói tạo túi. Ảnh trưng bày cả cuộn màng và túi thành phẩm.",
    alt: "Cuộn màng bao bì in sẵn và các mẫu túi thành phẩm trên kệ",
  },
  {
    image: "anh_4.jpg",
    title: "Túi Treo Có Cửa Sổ Trong Suốt",
    description: "Túi có lỗ treo bế ở mép trên để trưng bày trên móc, với cửa sổ trong suốt ở mặt trước để nhìn thấy hàng bên trong.",
    alt: "Túi in màu vàng đen có lỗ treo bế và cửa sổ trong suốt ở mặt trước",
  },
];

export default function CustomerProductGallery() {
  return (
    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {customerProducts.map(({ image, title, description, alt }) => (
        <li key={image} className="overflow-hidden rounded-md border border-grayline-200 bg-white">
          <div className="relative aspect-[3/4] bg-grayline-100">
            <Image
              src={`/images/customer-products/${image}`}
              alt={alt}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-contain"
            />
          </div>
          <div className="p-5">
            <p className="text-base font-bold leading-tight text-navy-800">{title}</p>
            <p className="mt-2 text-sm leading-relaxed text-grayline-600">{description}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
