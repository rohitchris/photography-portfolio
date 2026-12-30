"use client";

import { useEffect, useRef } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import {
  type AlbumMeta,
  getPhotoAlt,
  getPhotoSrc,
  type PhotoItem,
  siteConfig,
} from "@/data/portfolio";
import { trackEvent } from "@/lib/analytics";

interface HeroProps {
  meta: AlbumMeta;
  heroPhoto: PhotoItem | null;
  years: string[];
  onSelectYear: (year: string) => void;
  onInspectHero: () => void;
}

export function Hero({
  meta,
  heroPhoto,
  years,
  onSelectYear,
  onInspectHero,
}: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId: number | null = null;
    let currentY = 0;
    let initialized = false;

    const reset = () => {
      if (bgRef.current) bgRef.current.style.transform = "";
      if (badgeRef.current) {
        badgeRef.current.style.transform = "";
        badgeRef.current.style.opacity = "";
      }
      if (contentRef.current) {
        contentRef.current.style.transform = "";
        contentRef.current.style.opacity = "";
      }
      initialized = false;
    };

    const apply = (y: number, heroH: number) => {
      const mobile = window.innerWidth < 768 ? 0.55 : 1;
      const progress = Math.max(0, Math.min(1, y / Math.max(heroH, 1)));

      if (bgRef.current) {
        const bgOffset = Math.min(y * 0.24 * mobile, 200);
        const bgScale = 1 + progress * 0.05 * mobile;
        bgRef.current.style.transform = `translate3d(0, ${bgOffset.toFixed(2)}px, 0) scale(${bgScale.toFixed(4)})`;
      }

      if (badgeRef.current) {
        const badgeOffset = Math.min(y * 0.14 * mobile, 110);
        badgeRef.current.style.transform = `translate3d(0, ${badgeOffset.toFixed(2)}px, 0)`;
        badgeRef.current.style.opacity = `${Math.max(0, 1 - progress * 1.35).toFixed(3)}`;
      }

      if (contentRef.current) {
        const contentOffset = Math.min(y * 0.09 * mobile, 80);
        contentRef.current.style.transform = `translate3d(0, ${contentOffset.toFixed(2)}px, 0)`;
        contentRef.current.style.opacity = `${Math.max(0.2, 1 - progress * 0.72).toFixed(3)}`;
      }
    };

    const tick = () => {
      rafId = null;
      if (media.matches) {
        reset();
        return;
      }

      const heroH = sectionRef.current?.offsetHeight || window.innerHeight;
      const targetY = Math.min(Math.max(window.scrollY, 0), heroH * 1.25);

      if (!initialized) {
        currentY = targetY;
        initialized = true;
        apply(currentY, heroH);
        return;
      }

      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.2) {
        currentY = targetY;
      } else {
        currentY += diff * 0.2;
        rafId = window.requestAnimationFrame(tick);
      }

      apply(currentY, heroH);
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const onMotionChange = () => {
      if (media.matches) reset();
      else schedule();
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    media.addEventListener("change", onMotionChange);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      media.removeEventListener("change", onMotionChange);
      reset();
    };
  }, []);

  const jumpToYear = (year: string) => {
    trackEvent("filter_year", { year, source: "hero" });
    onSelectYear(year);
    const el = document.getElementById("work");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const quickYears = years.slice(0, 4);
  const heroBgSrc =
    meta.coverUrl || (heroPhoto ? getPhotoSrc(heroPhoto, 1920) : "");

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#09090b] text-white"
    >
      {/* Parallax Background Image */}
      <div
        ref={bgRef}
        data-parallax=""
        className="absolute inset-0 will-change-transform"
      >
        <div className="animate-ken-burns relative h-full w-full">
          {heroBgSrc && (
            <img
              src={heroBgSrc}
              alt={heroPhoto ? getPhotoAlt(heroPhoto) : `${siteConfig.name}: ${siteConfig.tagline}`}
              referrerPolicy="no-referrer"
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover object-center"
            />
          )}
        </div>
      </div>

      {/* Atmospheric Scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(9,9,11,0.58) 0%, rgba(9,9,11,0.18) 42%, rgba(9,9,11,0.55) 72%, rgba(9,9,11,0.94) 100%)",
        }}
      />

      {/* Subtle Side Meta Tag */}
      {heroPhoto && (
        <button
          ref={badgeRef}
          data-parallax=""
          type="button"
          onClick={onInspectHero}
          className="group absolute right-6 top-28 z-20 hidden items-center gap-3 rounded-full border border-white/15 bg-black/30 px-4 py-2 text-left backdrop-blur-md transition-colors duration-300 will-change-transform hover:border-white/40 hover:bg-black/50 md:right-10 md:flex lg:right-14"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#d4b895]" />
          <span className="font-tech text-[10px] tracking-[0.16em] uppercase text-white/85">
            Cover Plate · {heroPhoto.exif.capturedDate}
          </span>
        </button>
      )}

      {/* Main Content */}
      <div
        ref={contentRef}
        data-parallax=""
        className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-6 pb-12 pt-36 will-change-transform md:px-10 md:pb-16 lg:px-14"
      >
        <div className="max-w-4xl">
          <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-tech text-[11px] tracking-[0.22em] uppercase text-[#d4b895]">
              {siteConfig.heroEyebrow}
            </span>
            <span className="h-px w-8 bg-white/25" />
            <span className="font-tech text-[11px] tracking-[0.14em] uppercase text-white/65">
              {meta.dateRangeLabel}
            </span>
          </div>

          <h1 className="font-display text-[clamp(3rem,7.2vw,6.4rem)] font-light leading-[0.98] tracking-[-0.02em] text-white">
            FooDelicious: True testament to the{" "}
            <em className="italic font-normal text-[#f2e8da]">
              tried &amp; tasted!
            </em>
          </h1>

          <p className="mt-6 max-w-xl text-base font-light leading-relaxed text-white/80 md:text-[17px]">
            {siteConfig.heroDescription}
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col justify-between gap-6 border-t border-white/15 pt-6 sm:flex-row sm:items-end">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <a
              href="#work"
              onClick={() =>
                trackEvent("nav_click", {
                  label: "Explore Archive",
                  href: "#work",
                  location: "hero",
                })
              }
              className="group inline-flex items-center gap-2 rounded-full bg-[#f4f1ec] px-5 py-2.5 font-tech text-[11px] font-medium tracking-[0.16em] uppercase text-[#09090b] transition-all duration-300 hover:bg-[#d4b895]"
            >
              Explore Archive
              <ArrowDownRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>

            <a
              href={meta.shareUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() =>
                trackEvent("outbound_album_click", { location: "hero" })
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-4 py-2.5 font-tech text-[10.5px] tracking-[0.16em] uppercase text-white/85 backdrop-blur-md transition-colors hover:border-white/55 hover:text-white"
            >
              Source Album
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            {quickYears.length > 0 && (
              <div className="hidden items-center gap-4 lg:flex">
                {quickYears.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => jumpToYear(yr)}
                    className="font-tech text-[10px] tracking-[0.18em] uppercase text-white/60 transition-colors hover:text-white"
                  >
                    {yr}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-6">
            <div className="font-tech text-[10px] tracking-[0.18em] uppercase text-white/60">
              {meta.totalCount > 0 ? `${meta.totalCount} Plates Synced Live` : "Live Google Photos Sync"}
              {heroPhoto?.exif.camera && (
                <>
                  <span className="mx-2.5 text-white/25">·</span>
                  {heroPhoto.exif.camera}
                </>
              )}
            </div>
            <div
              aria-hidden="true"
              className="hidden h-10 w-px overflow-hidden bg-white/15 sm:block"
            >
              <div className="animate-scroll-line h-full w-full bg-[#d4b895]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
