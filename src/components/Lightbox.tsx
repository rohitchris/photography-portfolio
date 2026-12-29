"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Info,
  X,
  ZoomIn,
  ZoomOut,
  Camera,
  MapPin,
  Aperture,
} from "lucide-react";
import type { PhotoItem } from "@/data/portfolio";

interface LightboxProps {
  photos: PhotoItem[];
  activeIndex: number | null;
  contextLabel?: string;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function Lightbox({
  photos,
  activeIndex,
  contextLabel,
  onClose,
  onNavigate,
}: LightboxProps) {
  const [showInfo, setShowInfo] = useState(true);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const isOpen = activeIndex !== null && photos.length > 0;
  const current = isOpen ? photos[activeIndex] : null;

  useEffect(() => {
    setZoomed(false);
  }, [activeIndex]);

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNavigate((activeIndex + 1) % photos.length);
      if (e.key === "ArrowLeft")
        onNavigate((activeIndex - 1 + photos.length) % photos.length);
      if (e.key.toLowerCase() === "i") setShowInfo((prev) => !prev);
      if (e.key.toLowerCase() === "z") setZoomed((prev) => !prev);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, activeIndex, photos.length, onClose, onNavigate]);

  if (!isOpen || !current || activeIndex === null) return null;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    });
  };

  const goPrev = () =>
    onNavigate((activeIndex - 1 + photos.length) % photos.length);
  const goNext = () => onNavigate((activeIndex + 1) % photos.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${current.title} full screen viewer`}
      className="animate-modal-fade fixed inset-0 z-[100] flex flex-col bg-[#060608]/97 text-[#f4f1ec] backdrop-blur-xl"
    >
      {/* Top Toolbar */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-3.5 md:px-8">
        <div className="flex min-w-0 items-center gap-4">
          <span className="font-tech text-[11px] tracking-[0.18em] text-[#d4b895]">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(photos.length).padStart(2, "0")}
          </span>
          {contextLabel && (
            <span className="hidden font-tech text-[10px] tracking-[0.18em] uppercase text-white/45 sm:inline">
              · {contextLabel}
            </span>
          )}
          <span className="truncate font-display text-lg font-light text-white/90 md:text-xl">
            {current.title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? "Zoom out" : "Zoom in"}
            title="Toggle zoom (Z)"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white"
          >
            {zoomed ? (
              <ZoomOut className="h-3.5 w-3.5" />
            ) : (
              <ZoomIn className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowInfo((s) => !s)}
            aria-label={showInfo ? "Hide photo details" : "Show photo details"}
            aria-pressed={showInfo}
            title="Toggle EXIF & notes (I)"
            className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 font-tech text-[10px] tracking-[0.14em] uppercase transition-colors ${
              showInfo
                ? "border-[#d4b895]/50 bg-[#d4b895]/15 text-[#d4b895]"
                : "border-white/15 text-white/75 hover:border-white/40 hover:text-white"
            }`}
          >
            <Info className="h-3 w-3" />
            <span className="hidden sm:inline">Info</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close viewer"
            title="Close (Esc)"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Viewer Stage */}
      <div className="relative flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Image Canvas */}
        <div
          onClick={() => setZoomed((z) => !z)}
          onMouseMove={handleMouseMove}
          className={`relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-5 md:p-10 ${
            zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
          }`}
        >
          <div className="relative h-full w-full max-w-5xl">
            <Image
              key={current.id}
              src={current.src}
              alt={current.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 75vw"
              quality={92}
              style={{
                transformOrigin: `${origin.x}% ${origin.y}%`,
                transform: zoomed ? "scale(1.85)" : "scale(1)",
              }}
              className="object-contain transition-transform duration-300 ease-out select-none"
            />
          </div>

          {/* Prev / Next Overlay Controls */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous photograph"
                className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/85 backdrop-blur-md transition-all hover:border-white/40 hover:bg-black/70 hover:text-white md:left-6"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next photograph"
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/85 backdrop-blur-md transition-all hover:border-white/40 hover:bg-black/70 hover:text-white md:right-6"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Toggleable EXIF & Curator Note Drawer */}
        {showInfo && (
          <aside className="flex max-h-[38vh] w-full shrink-0 flex-col justify-between overflow-y-auto border-t border-white/10 bg-[#0d0d10] p-6 lg:max-h-none lg:w-[340px] lg:border-l lg:border-t-0 xl:w-[380px] xl:p-8">
            <div>
              <div className="flex items-center gap-2 font-tech text-[10px] tracking-[0.2em] uppercase text-[#d4b895]">
                <span>{current.category}</span>
                <span className="text-white/25">·</span>
                <span>{current.year}</span>
              </div>

              <h2 className="mt-2 font-display text-3xl font-light leading-tight text-white">
                {current.title}
              </h2>
              <p className="mt-1 text-sm text-white/55">{current.subtitle}</p>

              <p className="mt-5 text-[13.5px] leading-relaxed text-white/75">
                {current.story}
              </p>

              <div className="mt-6 flex items-center gap-2 border-y border-white/10 py-3 font-tech text-[11px] text-white/65">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#d4b895]" />
                <span>{current.location}</span>
              </div>

              {/* EXIF Metadata Grid */}
              <div className="mt-6">
                <div className="mb-3 flex items-center gap-2 font-tech text-[10px] tracking-[0.2em] uppercase text-white/45">
                  <Camera className="h-3.5 w-3.5" />
                  <span>Technical Plate</span>
                </div>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
                  <ExifCell label="Camera" value={current.exif.camera} span2 />
                  <ExifCell label="Lens" value={current.exif.lens} span2 />
                  <ExifCell label="Aperture" value={current.exif.aperture} />
                  <ExifCell label="Shutter" value={current.exif.shutter} />
                  <ExifCell label="ISO" value={current.exif.iso} />
                  <ExifCell label="Focal" value={current.exif.focalLength} />
                </dl>

                {current.exif.process && (
                  <div className="mt-4 flex items-center gap-2 rounded border border-white/10 bg-white/[0.03] px-3 py-2 font-tech text-[10px] tracking-[0.1em] text-white/65">
                    <Aperture className="h-3.5 w-3.5 shrink-0 text-[#d4b895]" />
                    <span>{current.exif.process}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-4 font-tech text-[9.5px] tracking-[0.14em] uppercase text-white/40">
              <span>← / → Navigate</span>
              <span>Z Zoom · I Info · Esc</span>
            </div>
          </aside>
        )}
      </div>

      {/* Bottom Thumbnail Strip */}
      {photos.length > 1 && (
        <div className="hidden shrink-0 items-center justify-center gap-2 overflow-x-auto border-t border-white/10 bg-[#08080a] px-6 py-2.5 md:flex">
          {photos.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(idx)}
              aria-label={`View ${item.title}`}
              className={`relative h-10 w-14 shrink-0 overflow-hidden transition-all duration-300 ${
                idx === activeIndex
                  ? "opacity-100 ring-1 ring-[#d4b895] ring-offset-2 ring-offset-[#08080a]"
                  : "opacity-40 hover:opacity-80"
              }`}
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="64px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ExifCell({
  label,
  value,
  span2 = false,
}: {
  label: string;
  value: string;
  span2?: boolean;
}) {
  return (
    <div className={span2 ? "col-span-2" : ""}>
      <dt className="font-tech text-[9px] tracking-[0.18em] uppercase text-white/40">
        {label}
      </dt>
      <dd className="mt-1 font-tech text-[12px] text-white/88">{value}</dd>
    </div>
  );
}
