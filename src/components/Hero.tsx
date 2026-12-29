"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowDownRight } from "lucide-react";
import { type Category, type PhotoItem, siteConfig } from "@/data/portfolio";

interface HeroProps {
  heroPhoto: PhotoItem;
  totalPhotos: number;
  onSelectCategory: (category: Category) => void;
  onInspectHero: () => void;
}

const QUICK_CATS: Category[] = ["Landscape", "Architecture", "Portrait", "Street"];

export function Hero({
  heroPhoto,
  totalPhotos,
  onSelectCategory,
  onInspectHero,
}: HeroProps) {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < window.innerHeight * 1.2) {
        setScrollY(window.scrollY);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const jumpToCategory = (cat: Category) => {
    onSelectCategory(cat);
    const el = document.getElementById("work");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#09090b] text-white"
    >
      {/* Parallax Background Image */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          transform: `translate3d(0, ${Math.min(scrollY * 0.22, 160)}px, 0)`,
        }}
      >
        <div className="animate-ken-burns relative h-full w-full">
          <Image
            src={heroPhoto.src}
            alt={heroPhoto.alt}
            fill
            priority
            sizes="100vw"
            quality={90}
            className="object-cover object-center"
          />
        </div>
      </div>

      {/* Atmospheric Scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(9,9,11,0.52) 0%, rgba(9,9,11,0.12) 42%, rgba(9,9,11,0.48) 72%, rgba(9,9,11,0.92) 100%)",
        }}
      />

      {/* Subtle Side Meta Tag */}
      <button
        type="button"
        onClick={onInspectHero}
        className="group absolute right-6 top-28 z-20 hidden items-center gap-3 rounded-full border border-white/15 bg-black/25 px-4 py-2 text-left backdrop-blur-md transition-all duration-300 hover:border-white/40 hover:bg-black/45 md:right-10 md:flex lg:right-14"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#d4b895]" />
        <span className="font-tech text-[10px] tracking-[0.16em] uppercase text-white/80">
          {heroPhoto.title} — {heroPhoto.location}
        </span>
      </button>

      {/* Main Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-6 pb-12 pt-36 md:px-10 md:pb-16 lg:px-14">
        <div className="max-w-4xl">
          <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-tech text-[11px] tracking-[0.22em] uppercase text-[#d4b895]">
              {siteConfig.heroEyebrow}
            </span>
            <span className="h-px w-8 bg-white/25" />
            <span className="font-tech text-[11px] tracking-[0.14em] uppercase text-white/60">
              {siteConfig.location}
            </span>
          </div>

          <h1 className="font-display text-[clamp(3rem,7.2vw,6.4rem)] font-light leading-[0.98] tracking-[-0.02em] text-white">
            Chasing quiet <em className="italic font-normal text-[#f2e8da]">light</em>{" "}
            across glass, stone, and horizon.
          </h1>

          <p className="mt-6 max-w-xl text-base font-light leading-relaxed text-white/75 md:text-[17px]">
            {siteConfig.heroDescription}
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col justify-between gap-6 border-t border-white/15 pt-6 sm:flex-row sm:items-end">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href="#work"
              className="group inline-flex items-center gap-2 rounded-full bg-[#f4f1ec] px-5 py-2.5 font-tech text-[11px] font-medium tracking-[0.16em] uppercase text-[#09090b] transition-all duration-300 hover:bg-[#d4b895]"
            >
              View Archive
              <ArrowDownRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>

            <div className="hidden items-center gap-4 lg:flex">
              {QUICK_CATS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => jumpToCategory(cat)}
                  className="font-tech text-[10px] tracking-[0.18em] uppercase text-white/60 transition-colors hover:text-white"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="font-tech text-[10px] tracking-[0.18em] uppercase text-white/55">
              Plate 01 / {String(totalPhotos).padStart(2, "0")}
              <span className="mx-2.5 text-white/25">·</span>
              {heroPhoto.exif.focalLength} · {heroPhoto.exif.aperture} ·{" "}
              {heroPhoto.exif.shutter}
            </div>
            <div aria-hidden="true" className="hidden h-10 w-px overflow-hidden bg-white/15 sm:block">
              <div className="animate-scroll-line h-full w-full bg-[#d4b895]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
