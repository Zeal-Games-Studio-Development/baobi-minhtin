"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Circle, Package, Factory, Cog, ListChecks, Headset } from "lucide-react";
import { MaskedWords, type MaskedSegment } from "@/components/home/MaskedWords";

function buildTitleSegments(titleBefore: string, titleAccent: string): MaskedSegment[] {
  const segs: MaskedSegment[] = [];
  const parts: MaskedSegment[] = [
    { text: titleBefore },
    { text: titleAccent, isAccent: true },
  ];

  for (const part of parts) {
    for (const token of part.text.split(/(\n)/)) {
      if (!token) continue;
      if (token === "\n") {
        segs.push({ text: "\n" });
        continue;
      }
      const words = token.match(/\S+\s*/g);
      if (words) {
        for (const w of words) segs.push({ text: w, isAccent: part.isAccent });
      }
    }
  }
  return segs;
}

const slides = [
  {
    tag: "Sản Phẩm Trọng Tâm",
    titleBefore: "Màng LLDPE\n",
    titleAccent: "Thổi 3 Lớp ABC",
    description:
      "Màng dạng cuộn, trong suốt, không in, dùng làm lớp hàn dán hoặc lớp cấu thành khi gia công bao bì mềm.",
    badgeNumber: "1.800 mm",
    badgeLabel: "Khổ Màng Tối Đa",
    cta1: { href: "#products", label: "Khám Phá Sản Phẩm", icon: <Package size={16} /> },
    cta2: { href: "/lien-he", label: "Nhận Báo Giá" },
  },
  {
    tag: "Nhà Máy Minh Tín",
    titleBefore: "Sản Xuất ",
    titleAccent: "Theo Quy Cách",
    description:
      "Khổ, độ dày và chỉ tiêu kiểm tra của màng được thống nhất theo từng mã hàng.",
    cta1: { href: "/nang-luc", label: "Tìm Hiểu Năng Lực", icon: <Factory size={16} /> },
  },
  {
    tag: "Công Nghệ Tân Tiến",
    titleBefore: "Dây Chuyền ",
    titleAccent: "Rajoo",
    description:
      "Định lượng tự động và đồng đùn ba lớp A/B/C theo cấu trúc màng đã thống nhất.",
    cta1: { href: "#machinery", label: "Cơ Sở Vật Chất", icon: <Cog size={16} /> },
  },
  {
    tag: "Kiểm Soát Chất Lượng",
    titleBefore: "Kiểm Tra ",
    titleAccent: "Theo Từng Lô",
    description:
      "Kiểm tra độ dày, ngoại quan và các chỉ tiêu kỹ thuật theo mã hàng; nhận dạng cuộn để truy xuất theo lô.",
    cta1: { href: "#process", label: "Xem Quy Trình", icon: <ListChecks size={16} /> },
  },
  {
    tag: "Tư Vấn Kỹ Thuật",
    titleBefore: "Chọn Màng ",
    titleAccent: "Theo Ứng Dụng",
    description:
      "Trao đổi với Minh Tín về cấu trúc, khổ màng, độ dày và khả năng gia công cho ứng dụng của bạn.",
    cta1: { href: "/lien-he", label: "Liên Hệ Ngay", icon: <Headset size={16} /> },
  },
];

export default function HeroSlider() {
  const [idx, setIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const go = (n: number) => {
    setIdx((i) => (i + n + slides.length) % slides.length);
  };

  // Rotate the text slides independently of the looping background video.
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      if (isPlaying) go(1);
    }, 32000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, idx]);

  // Pause text rotation on hover
  const handleMouseEnter = () => setIsPlaying(false);
  const handleMouseLeave = () => setIsPlaying(true);

  return (
    <section
      id="hero"
      className="hero relative h-screen overflow-hidden bg-navy-900"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        poster="/images/process/thanh-pham-cuon-mang-lldpe.jpg"
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src="/videos/video_top.mp4" type="video/mp4" />
      </video>

      {/* Scrim */}
      <div className="hero-scrim full pointer-events-none" />

      <div className="relative z-10 h-full">
        <div className="container-x relative flex h-full items-center">
          {slides.map((s, i) => (
            <div
              key={i}
              className={`slide absolute inset-0 flex items-center opacity-0 transition-opacity duration-1000 ease-in-out ${
                i === idx ? "is-active opacity-100 z-10" : "z-0"
              }`}
            >
              <div className="w-full">
                <div className="text-white max-w-[620px]">
                  <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5 text-[0.75rem] font-bold uppercase tracking-[2.5px] text-orange-400">
                    <Circle size={10} fill="currentColor" /> {s.tag}
                  </div>

                  <h1 className="mb-5 text-[clamp(2.2rem,4.2vw,3.6rem)] font-extrabold leading-[1.15] text-white tracking-[-0.02em]">
                    <MaskedWords
                      delayBase={100}
                      segments={buildTitleSegments(s.titleBefore, s.titleAccent)}
                    />
                  </h1>

                  <div className="hero-desc-mask mb-9">
                    <p className="max-w-xl text-[1.08rem] leading-[1.75] text-white/75">{s.description}</p>
                  </div>

                  <div className="flex flex-wrap gap-4">
                    <Link
                      href={s.cta1.href}
                      className="btn btn-primary flex items-center gap-3"
                    >
                      {s.cta1.icon} {s.cta1.label}
                    </Link>

                    {s.cta2 && (
                      <Link
                        href={s.cta2.href}
                        className="btn btn-outline"
                      >
                        {s.cta2.label}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="absolute bottom-10 left-0 right-0 z-20 flex items-center justify-center gap-4 px-6">
          <button
            type="button"
            aria-label="Trước"
            onClick={() => go(-1)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm transition-all hover:scale-110 hover:border-orange-500 hover:bg-orange-500/10"
          >
            <ChevronLeft size={20} />
          </button>

          <div className="flex items-center gap-3">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => go(i - idx)}
                className={`h-2 rounded-full transition-all ${i === idx ? "w-7 bg-orange-500" : "w-2 bg-white/30"}`}
              />
            ))}
          </div>

          <button
            type="button"
            aria-label="Tiếp"
            onClick={() => go(1)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm transition-all hover:scale-110 hover:border-orange-500 hover:bg-orange-500/10"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
