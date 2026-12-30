"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  LayoutGrid,
  List,
  Columns3,
  Play,
  ExternalLink,
} from "lucide-react";
import {
  type AlbumMeta,
  type AspectFilter,
  getPhotoAlt,
  getPhotoSrc,
  type PhotoItem,
} from "@/data/portfolio";
import { trackEvent } from "@/lib/analytics";
import { Reveal } from "./Reveal";
import { Parallax, ParallaxImage } from "./Parallax";

const CARD_DRIFTS = [8, 16, 12] as const;
const INITIAL_BATCH = 36;
const LOAD_STEP = 36;
const ASPECT_FILTERS: AspectFilter[] = ["All", "Wide", "Portrait", "Square"];

type ViewMode = "masonry" | "grid" | "list";

interface GalleryProps {
  meta: AlbumMeta;
  photos: PhotoItem[];
  years: string[];
  activeYear: string;
  onYearChange: (year: string) => void;
  onOpenPhoto: (photo: PhotoItem, collection: PhotoItem[]) => void;
}

export function Gallery({
  meta,
  photos,
  years,
  activeYear,
  onYearChange,
  onOpenPhoto,
}: GalleryProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("masonry");
  const [aspectFilter, setAspectFilter] = useState<AspectFilter>("All");
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_BATCH);

  const yearTabs = useMemo(() => ["All", ...years], [years]);

  const yearCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of photos) {
      map.set(p.year, (map.get(p.year) ?? 0) + 1);
    }
    return map;
  }, [photos]);

  const filtered = useMemo(() => {
    return photos.filter((p) => {
      if (activeYear !== "All" && p.year !== activeYear) return false;
      if (aspectFilter === "Wide") return p.aspect === "wide" || p.aspect === "landscape";
      if (aspectFilter === "Portrait") return p.aspect === "portrait";
      if (aspectFilter === "Square") return p.aspect === "square";
      return true;
    });
  }, [photos, activeYear, aspectFilter]);

  const visiblePhotos = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  const remaining = Math.max(0, filtered.length - visiblePhotos.length);

  const handleYearClick = (yr: string) => {
    onYearChange(yr);
    setVisibleCount(INITIAL_BATCH);
    trackEvent("filter_year", { year: yr, source: "gallery" });
  };

  const handleAspectClick = (filter: AspectFilter) => {
    setAspectFilter(filter);
    setVisibleCount(INITIAL_BATCH);
    trackEvent("filter_aspect", { aspect: filter });
  };

  const handleViewModeClick = (mode: ViewMode) => {
    setViewMode(mode);
    trackEvent("change_view_mode", { mode });
  };

  const countForYear = (yr: string) =>
    yr === "All" ? photos.length : yearCounts.get(yr) ?? 0;

  return (
    <section
      id="work"
      className="relative mx-auto max-w-[1440px] scroll-mt-20 px-6 py-24 md:px-10 md:py-32 lg:px-14"
    >
      <Reveal>
        <Parallax speed={14} mobileFactor={0.4}>
          <div className="flex flex-col justify-between gap-8 border-b border-[var(--border)] pb-10 lg:flex-row lg:items-end">
            <div>
              <p className="font-tech text-[11px] tracking-[0.22em] uppercase text-[var(--accent)]">
                Live Tasting Archive · {meta.dateRangeLabel}
              </p>
              <h2 className="mt-3 font-display text-[clamp(2.4rem,4.6vw,4rem)] font-light leading-[1.04] tracking-[-0.02em] text-[var(--ink)]">
                Every plate <em className="italic">tried &amp; tasted</em>
              </h2>
            </div>

            <div className="flex flex-col items-start gap-3 lg:items-end">
              <p className="max-w-md text-sm leading-relaxed text-[var(--ink-secondary)] lg:text-right">
                Streamed live from Google Photos with zero local storage. Filter
                by year or orientation, then click any frame to zoom in or jump
                straight to the original album entry.
              </p>
              <a
                href={meta.shareUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() =>
                  trackEvent("outbound_album_click", { location: "gallery" })
                }
                className="inline-flex items-center gap-1.5 font-tech text-[10.5px] tracking-[0.16em] uppercase text-[var(--accent)] transition-opacity hover:opacity-80"
              >
                Open Album on Google Photos
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </Parallax>
      </Reveal>

      {/* Filter & View Toolbar */}
      <div className="sticky top-[61px] z-30 -mx-6 mb-6 flex flex-col justify-between gap-4 border-b border-[var(--border)] bg-[var(--header-bg)] px-6 py-4 backdrop-blur-xl sm:flex-row sm:items-center md:-mx-10 md:px-10 lg:-mx-14 lg:px-14">
        <div
          role="tablist"
          aria-label="Filter photos by year"
          className="flex items-center gap-5 overflow-x-auto pb-1 sm:pb-0 md:gap-7"
        >
          {yearTabs.map((yr) => {
            const isActive = activeYear === yr;
            return (
              <button
                key={yr}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleYearClick(yr)}
                className={`relative shrink-0 pb-1 font-tech text-[11px] tracking-[0.16em] uppercase transition-colors ${
                  isActive
                    ? "text-[var(--ink)]"
                    : "text-[var(--muted)] hover:text-[var(--ink-secondary)]"
                }`}
              >
                {yr}
                <sup className="ml-1 text-[9px] text-[var(--muted)]">
                  {countForYear(yr)}
                </sup>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[1px] h-[1.5px] bg-[var(--accent)] transition-transform duration-300 ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
          <span className="font-tech text-[10px] tracking-[0.16em] uppercase text-[var(--muted)]">
            Showing {visiblePhotos.length} / {filtered.length}
          </span>

          <div
            role="group"
            aria-label="Gallery layout"
            className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] p-0.5"
          >
            {(
              [
                { mode: "masonry", icon: Columns3, label: "Masonry view" },
                { mode: "grid", icon: LayoutGrid, label: "Grid view" },
                { mode: "list", icon: List, label: "Index list view" },
              ] as const
            ).map(({ mode, icon: Icon, label }) => (
              <button
                key={mode}
                type="button"
                onClick={() => handleViewModeClick(mode)}
                aria-label={label}
                aria-pressed={viewMode === mode}
                title={label}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                  viewMode === mode
                    ? "bg-[var(--ink)] text-[var(--bg)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Subtle Orientation Pills */}
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter by framing orientation"
          className="flex flex-wrap items-center gap-2"
        >
          <span className="mr-1 font-tech text-[10px] tracking-[0.18em] uppercase text-[var(--muted)]">
            Frame:
          </span>
          {ASPECT_FILTERS.map((filter) => {
            const active = aspectFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => handleAspectClick(filter)}
                className={`rounded-full border px-3 py-1 font-tech text-[10px] tracking-[0.14em] uppercase transition-colors ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        <span className="font-tech text-[10px] tracking-[0.14em] uppercase text-[var(--muted)]">
          Source: Google Photos CDN · No Local Copies
        </span>
      </div>

      {/* Empty / Unavailable Fallback */}
      {photos.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-[var(--border)] bg-[var(--surface)] px-6 py-20 text-center">
          <p className="font-display text-3xl font-light text-[var(--ink)]">
            Live album temporarily unavailable
          </p>
          <p className="mt-3 max-w-md text-sm text-[var(--ink-secondary)]">
            We couldn&rsquo;t reach the Google Photos shared album right now. You
            can still open it directly below.
          </p>
          <a
            href={meta.shareUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() =>
              trackEvent("outbound_album_click", { location: "gallery_empty" })
            }
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-2.5 font-tech text-[11px] font-medium tracking-[0.16em] uppercase text-[var(--bg)] transition-opacity hover:opacity-85"
          >
            Open Google Photos Album
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
          <p className="font-display text-2xl font-light text-[var(--ink)]">
            No {aspectFilter.toLowerCase()} plates found in {activeYear}
          </p>
          <button
            type="button"
            onClick={() => {
              onYearChange("All");
              setAspectFilter("All");
              setVisibleCount(INITIAL_BATCH);
              trackEvent("reset_filters", {
                previous_year: activeYear,
                previous_aspect: aspectFilter,
              });
            }}
            className="mt-5 rounded-full border border-[var(--border-strong)] px-4 py-2 font-tech text-[10px] tracking-[0.16em] uppercase text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          {/* MASONRY VIEW */}
          {viewMode === "masonry" && (
            <div
              key={`masonry-${activeYear}-${aspectFilter}`}
              className="masonry-grid"
            >
              {visiblePhotos.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="masonry-item animate-gallery-item"
                  style={{ animationDelay: `${Math.min((idx % 12) * 35, 320)}ms` }}
                >
                  <Parallax
                    speed={CARD_DRIFTS[idx % CARD_DRIFTS.length]}
                    mobileFactor={0.3}
                  >
                    <GalleryCard
                      photo={photo}
                      onOpen={() => onOpenPhoto(photo, filtered)}
                      naturalAspect
                    />
                  </Parallax>
                </div>
              ))}
            </div>
          )}

          {/* UNIFORM GRID VIEW */}
          {viewMode === "grid" && (
            <div
              key={`grid-${activeYear}-${aspectFilter}`}
              className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
            >
              {visiblePhotos.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="animate-gallery-item"
                  style={{ animationDelay: `${Math.min((idx % 12) * 35, 320)}ms` }}
                >
                  <Parallax
                    speed={CARD_DRIFTS[idx % CARD_DRIFTS.length]}
                    mobileFactor={0.3}
                  >
                    <GalleryCard
                      photo={photo}
                      onOpen={() => onOpenPhoto(photo, filtered)}
                      naturalAspect={false}
                    />
                  </Parallax>
                </div>
              ))}
            </div>
          )}

          {/* INDEX LIST VIEW */}
          {viewMode === "list" && (
            <div
              key={`list-${activeYear}-${aspectFilter}`}
              className="divide-y divide-[var(--border)] border-b border-[var(--border)]"
            >
              {visiblePhotos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => onOpenPhoto(photo, filtered)}
                  style={{ animationDelay: `${Math.min((idx % 12) * 28, 260)}ms` }}
                  className="animate-gallery-item group flex w-full flex-col gap-4 py-5 text-left transition-colors hover:bg-[var(--surface)] sm:flex-row sm:items-center sm:justify-between sm:px-3"
                >
                  <div className="flex items-center gap-5">
                    <span className="font-tech w-9 text-[11px] text-[var(--muted)]">
                      {photo.index}
                    </span>
                    <div className="relative h-14 w-20 shrink-0 overflow-hidden bg-[var(--bg-elevated)]">
                      <ParallaxImage strength={3.5} scale={1.1}>
                        <img
                          src={getPhotoSrc(photo, 240)}
                          alt={getPhotoAlt(photo)}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </ParallaxImage>
                      {photo.isVideo && (
                        <span className="absolute right-1 bottom-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-black/70 text-white">
                          <Play className="h-2.5 w-2.5 fill-current" />
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-display text-2xl font-light text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                        Plate {photo.index}
                      </h3>
                      <p className="font-tech mt-0.5 text-[10px] tracking-[0.12em] uppercase text-[var(--muted)]">
                        {photo.exif.capturedDate} · {photo.exif.capturedTime}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-6 pl-14 sm:justify-end sm:pl-0">
                    <span className="font-tech hidden text-[10px] tracking-[0.14em] uppercase text-[var(--ink-secondary)] md:inline">
                      {photo.exif.dimensions} ({photo.exif.aspectRatioLabel})
                    </span>
                    <span className="font-tech rounded-full border border-[var(--border)] px-2.5 py-0.5 text-[10px] tracking-[0.14em] uppercase text-[var(--muted)]">
                      {photo.isVideo ? "Video" : photo.aspect}
                    </span>
                    <span className="font-tech text-[11px] text-[var(--muted)]">
                      {photo.year}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[var(--muted)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Load More Controls */}
          {remaining > 0 && (
            <div className="mt-16 flex flex-col items-center justify-center gap-4 border-t border-[var(--border)] pt-12">
              <p className="font-tech text-[10.5px] tracking-[0.16em] uppercase text-[var(--muted)]">
                Showing {visiblePhotos.length} of {filtered.length} plates ·{" "}
                {remaining} more in album
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const nextVisible = Math.min(
                      filtered.length,
                      visibleCount + LOAD_STEP
                    );
                    setVisibleCount(nextVisible);
                    trackEvent("load_more_photos", {
                      action: "step",
                      next_visible_count: nextVisible,
                      total_count: filtered.length,
                    });
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--ink)] px-6 py-3 font-tech text-[11px] font-medium tracking-[0.16em] uppercase text-[var(--bg)] transition-opacity hover:opacity-85"
                >
                  Load {Math.min(LOAD_STEP, remaining)} More Plates
                </button>
                {remaining > LOAD_STEP && (
                  <button
                    type="button"
                    onClick={() => {
                      setVisibleCount(filtered.length);
                      trackEvent("load_more_photos", {
                        action: "all",
                        next_visible_count: filtered.length,
                        total_count: filtered.length,
                      });
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-6 py-3 font-tech text-[11px] tracking-[0.16em] uppercase text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    Show All {filtered.length}
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function GalleryCard({
  photo,
  onOpen,
  naturalAspect,
}: {
  photo: PhotoItem;
  onOpen: () => void;
  naturalAspect: boolean;
}) {
  const aspectClass = naturalAspect
    ? photo.aspect === "portrait"
      ? "aspect-[3/4]"
      : photo.aspect === "square"
        ? "aspect-square"
        : photo.aspect === "wide"
          ? "aspect-[16/10]"
          : "aspect-[3/2]"
    : "aspect-[4/3]";

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group block w-full text-left focus-visible:outline-offset-4"
    >
      <div
        className={`relative w-full overflow-hidden bg-[var(--bg-elevated)] ${aspectClass}`}
      >
        <ParallaxImage strength={4.5} scale={1.12}>
          <img
            src={getPhotoSrc(photo, 1200)}
            alt={getPhotoAlt(photo)}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
          />
        </ParallaxImage>

        {photo.isVideo && (
          <div className="pointer-events-none absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/55 px-2.5 py-1 font-tech text-[9.5px] tracking-[0.14em] uppercase text-white backdrop-blur-sm">
            <Play className="h-2.5 w-2.5 fill-current" />
            Clip
          </div>
        )}

        {/* Subtle Darkroom Hover Overlay */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/75 via-black/10 to-black/25 p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
          <div className="flex items-center justify-between">
            <span className="font-tech text-[10px] tracking-[0.18em] uppercase text-white/85">
              {photo.index} / {photo.year}
            </span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white backdrop-blur-sm">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>

          <div className="flex items-end justify-between gap-4">
            <span className="font-tech text-[10px] tracking-[0.14em] uppercase text-white/85">
              {photo.exif.aspectRatioLabel} · {photo.exif.dimensions}
            </span>
            <span className="font-tech text-[10px] tracking-[0.14em] uppercase text-[#d4b895]">
              Inspect
            </span>
          </div>
        </div>
      </div>

      {/* Clean Gallery Caption Below Image */}
      <div className="mt-3.5 flex items-baseline justify-between gap-4">
        <div className="min-w-0">
          <h3 className="truncate font-display text-[21px] font-normal leading-tight text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
            Plate {photo.index}
          </h3>
          <p className="mt-0.5 truncate font-tech text-[10px] tracking-[0.13em] uppercase text-[var(--muted)]">
            {photo.exif.capturedDate}
          </p>
        </div>
        <span className="shrink-0 font-tech text-[10px] tracking-[0.14em] text-[var(--muted)]">
          {photo.exif.aspectRatioLabel}
        </span>
      </div>
    </button>
  );
}
