"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Info,
  X,
  ZoomIn,
  ZoomOut,
  Camera,
  Calendar,
  ExternalLink,
  HardDrive,
  Play,
} from "lucide-react";
import {
  type AlbumMeta,
  getPhotoAlbumUrl,
  getPhotoAlt,
  getPhotoSrc,
  getPhotoStory,
  getPhotoSubtitle,
  getPhotoTitle,
  type PhotoItem,
} from "@/data/portfolio";
import { trackEvent } from "@/lib/analytics";

interface LightboxProps {
  meta: AlbumMeta;
  photos: PhotoItem[];
  activeIndex: number | null;
  contextLabel?: string;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

const THUMB_WINDOW_RADIUS = 8;

export function Lightbox({
  meta,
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
  const current = isOpen && activeIndex !== null ? photos[activeIndex] : null;

  useEffect(() => {
    setZoomed(false);
  }, [activeIndex]);

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        trackEvent("lightbox_close", {
          method: "keyboard",
          photo_id: current?.id,
        });
        onClose();
      }
      if (e.key === "ArrowRight") {
        const nextIndex = (activeIndex + 1) % photos.length;
        const nextPhoto = photos[nextIndex];
        trackEvent("lightbox_navigate", {
          direction: "next",
          method: "keyboard",
          photo_id: nextPhoto?.id,
          photo_index: nextPhoto?.index,
        });
        onNavigate(nextIndex);
      }
      if (e.key === "ArrowLeft") {
        const nextIndex = (activeIndex - 1 + photos.length) % photos.length;
        const nextPhoto = photos[nextIndex];
        trackEvent("lightbox_navigate", {
          direction: "prev",
          method: "keyboard",
          photo_id: nextPhoto?.id,
          photo_index: nextPhoto?.index,
        });
        onNavigate(nextIndex);
      }
      if (e.key.toLowerCase() === "i") {
        setShowInfo((prev) => {
          const next = !prev;
          trackEvent("lightbox_toggle_info", { visible: next });
          return next;
        });
      }
      if (e.key.toLowerCase() === "z") {
        setZoomed((prev) => {
          const next = !prev;
          trackEvent("lightbox_zoom", { zoomed: next, photo_id: current?.id });
          return next;
        });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, activeIndex, photos, current?.id, onClose, onNavigate]);

  // Preload adjacent full-resolution images for instant arrow navigation
  useEffect(() => {
    if (!isOpen || activeIndex === null || photos.length <= 1) return;
    const preload = (idx: number) => {
      const target = photos[(idx + photos.length) % photos.length];
      if (!target) return;
      const img = new window.Image();
      img.referrerPolicy = "no-referrer";
      img.src = getPhotoSrc(target, 2048);
    };
    preload(activeIndex + 1);
    preload(activeIndex - 1);
  }, [isOpen, activeIndex, photos]);

  // Windowed thumbnail strip so 900+ photos never bloat the DOM
  const thumbItems = useMemo(() => {
    if (activeIndex === null || photos.length <= 1) return [];
    const start = Math.max(0, activeIndex - THUMB_WINDOW_RADIUS);
    const end = Math.min(photos.length, activeIndex + THUMB_WINDOW_RADIUS + 1);
    return photos.slice(start, end).map((item, offset) => ({
      item,
      index: start + offset,
    }));
  }, [photos, activeIndex]);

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

  const toggleZoom = () => {
    setZoomed((prev) => {
      const next = !prev;
      trackEvent("lightbox_zoom", { zoomed: next, photo_id: current.id });
      return next;
    });
  };

  const toggleInfo = () => {
    setShowInfo((prev) => {
      const next = !prev;
      trackEvent("lightbox_toggle_info", { visible: next });
      return next;
    });
  };

  const handleClose = () => {
    trackEvent("lightbox_close", {
      method: "button",
      photo_id: current.id,
    });
    onClose();
  };

  const goPrev = () => {
    const nextIndex = (activeIndex - 1 + photos.length) % photos.length;
    const nextPhoto = photos[nextIndex];
    trackEvent("lightbox_navigate", {
      direction: "prev",
      method: "button",
      photo_id: nextPhoto?.id,
      photo_index: nextPhoto?.index,
    });
    onNavigate(nextIndex);
  };

  const goNext = () => {
    const nextIndex = (activeIndex + 1) % photos.length;
    const nextPhoto = photos[nextIndex];
    trackEvent("lightbox_navigate", {
      direction: "next",
      method: "button",
      photo_id: nextPhoto?.id,
      photo_index: nextPhoto?.index,
    });
    onNavigate(nextIndex);
  };

  const currentTitle = getPhotoTitle(current);
  const currentAlt = getPhotoAlt(current);
  const currentAlbumUrl = getPhotoAlbumUrl(current, meta);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${currentTitle} full screen viewer`}
      className="animate-modal-fade fixed inset-0 z-[100] flex flex-col bg-[#060608]/97 text-[#f4f1ec] backdrop-blur-xl"
    >
      {/* Top Toolbar */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-3.5 md:px-8">
        <div className="flex min-w-0 items-center gap-4">
          <span className="font-tech text-[11px] tracking-[0.18em] text-[#d4b895]">
            {activeIndex + 1} / {photos.length}
          </span>
          {contextLabel && (
            <span className="hidden font-tech text-[10px] tracking-[0.18em] uppercase text-white/45 sm:inline">
              · {contextLabel}
            </span>
          )}
          <span className="truncate font-display text-lg font-light text-white/90 md:text-xl">
            {currentTitle}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={currentAlbumUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() =>
              trackEvent("open_google_photos_item", {
                photo_id: current.id,
                is_video: current.isVideo,
                location: "lightbox_toolbar",
              })
            }
            title="Open original on Google Photos"
            className="hidden h-8 items-center gap-1.5 rounded-full border border-white/15 px-3 font-tech text-[10px] tracking-[0.14em] uppercase text-white/80 transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white sm:inline-flex"
          >
            <ExternalLink className="h-3 w-3" />
            <span>Original</span>
          </a>

          <button
            type="button"
            onClick={toggleZoom}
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
            onClick={toggleInfo}
            aria-label={showInfo ? "Hide photo details" : "Show photo details"}
            aria-pressed={showInfo}
            title="Toggle details (I)"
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
            onClick={handleClose}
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
          onClick={toggleZoom}
          onMouseMove={handleMouseMove}
          className={`relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-5 md:p-10 ${
            zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
          }`}
        >
          <div className="relative flex h-full w-full max-w-5xl items-center justify-center">
            <img
              key={current.id}
              src={getPhotoSrc(current, 2048)}
              alt={currentAlt}
              referrerPolicy="no-referrer"
              style={{
                transformOrigin: `${origin.x}% ${origin.y}%`,
                transform: zoomed ? "scale(1.85)" : "scale(1)",
              }}
              className="max-h-full max-w-full object-contain transition-transform duration-300 ease-out select-none"
            />
          </div>

          {current.isVideo && (
            <a
              href={currentAlbumUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => {
                e.stopPropagation();
                trackEvent("open_google_photos_item", {
                  photo_id: current.id,
                  is_video: current.isVideo,
                  location: "lightbox_video",
                });
              }}
              className="absolute bottom-6 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/30 bg-black/70 px-4 py-2 font-tech text-[10px] tracking-[0.16em] uppercase text-white backdrop-blur-md transition-colors hover:border-[#d4b895] hover:text-[#d4b895]"
            >
              <Play className="h-3 w-3 fill-current" />
              Play Video in Google Photos
            </a>
          )}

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

        {/* Toggleable Plate Info Drawer */}
        {showInfo && (
          <aside className="flex max-h-[38vh] w-full shrink-0 flex-col justify-between overflow-y-auto border-t border-white/10 bg-[#0d0d10] p-6 lg:max-h-none lg:w-[340px] lg:border-l lg:border-t-0 xl:w-[380px] xl:p-8">
            <div>
              <div className="flex items-center gap-2 font-tech text-[10px] tracking-[0.2em] uppercase text-[#d4b895]">
                <span>{current.isVideo ? "Motion Clip" : current.aspect}</span>
                <span className="text-white/25">·</span>
                <span>{current.year}</span>
              </div>

              <h2 className="mt-2 font-display text-3xl font-light leading-tight text-white">
                Plate {current.index}
              </h2>
              <p className="mt-1 text-sm text-white/55">{getPhotoSubtitle(current)}</p>

              <p className="mt-5 text-[13.5px] leading-relaxed text-white/75">
                {getPhotoStory(current)}
              </p>

              <div className="mt-6 flex items-center gap-2 border-y border-white/10 py-3 font-tech text-[11px] text-white/65">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-[#d4b895]" />
                <span>
                  {current.exif.capturedDate} · {current.exif.capturedTime}
                </span>
              </div>

              {/* Technical Metadata Grid */}
              <div className="mt-6">
                <div className="mb-3 flex items-center gap-2 font-tech text-[10px] tracking-[0.2em] uppercase text-white/45">
                  <Camera className="h-3.5 w-3.5" />
                  <span>Frame Details</span>
                </div>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
                  <InfoCell label="Resolution" value={current.exif.dimensions} />
                  <InfoCell label="Aspect Ratio" value={current.exif.aspectRatioLabel} />
                  {current.exif.fileSize && (
                    <InfoCell label="Original Size" value={current.exif.fileSize} />
                  )}
                  {current.exif.focalLengthMm && (
                    <InfoCell label="Focal Length" value={current.exif.focalLengthMm} />
                  )}
                  {current.exif.camera && (
                    <InfoCell label="Camera" value={current.exif.camera} span2 />
                  )}
                </dl>

                <div className="mt-4 flex items-center gap-2 rounded border border-white/10 bg-white/[0.03] px-3 py-2 font-tech text-[10px] tracking-[0.1em] text-white/65">
                  <HardDrive className="h-3.5 w-3.5 shrink-0 text-[#d4b895]" />
                  <span>
                    {current.isVideo
                      ? "Google Photos · Video Poster"
                      : "Google Photos · Live CDN"}
                  </span>
                </div>

                <a
                  href={currentAlbumUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() =>
                    trackEvent("open_google_photos_item", {
                      photo_id: current.id,
                      is_video: current.isVideo,
                      location: "lightbox_sidebar",
                    })
                  }
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#d4b895]/45 bg-[#d4b895]/10 px-4 py-2.5 font-tech text-[10.5px] tracking-[0.16em] uppercase text-[#d4b895] transition-colors hover:bg-[#d4b895] hover:text-[#09090b]"
                >
                  Open in Google Photos
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-4 font-tech text-[9.5px] tracking-[0.14em] uppercase text-white/40">
              <span>← / → Navigate</span>
              <span>Z Zoom · I Info · Esc</span>
            </div>
          </aside>
        )}
      </div>

      {/* Windowed Bottom Thumbnail Strip */}
      {thumbItems.length > 1 && (
        <div className="hidden shrink-0 items-center justify-center gap-2 overflow-x-auto border-t border-white/10 bg-[#08080a] px-6 py-2.5 md:flex">
          {thumbItems.map(({ item, index }) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                trackEvent("lightbox_navigate", {
                  direction: "thumbnail",
                  method: "thumbnail",
                  photo_id: item.id,
                  photo_index: item.index,
                });
                onNavigate(index);
              }}
              aria-label={`View ${getPhotoTitle(item)}`}
              className={`relative h-10 w-14 shrink-0 overflow-hidden transition-all duration-300 ${
                index === activeIndex
                  ? "opacity-100 ring-1 ring-[#d4b895] ring-offset-2 ring-offset-[#08080a]"
                  : "opacity-40 hover:opacity-80"
              }`}
            >
              <img
                src={getPhotoSrc(item, 240)}
                alt={getPhotoAlt(item)}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function InfoCell({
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
