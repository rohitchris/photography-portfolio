"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, LayoutGrid, List, Columns3 } from "lucide-react";
import { categories, type Category, type PhotoItem } from "@/data/portfolio";
import { Reveal } from "./Reveal";
import { Parallax, ParallaxImage } from "./Parallax";

const CARD_DRIFTS = [8, 18, 12] as const;

type ViewMode = "masonry" | "grid" | "list";

interface GalleryProps {
  photos: PhotoItem[];
  activeCategory: Category;
  onCategoryChange: (cat: Category) => void;
  onOpenPhoto: (photo: PhotoItem, collection: PhotoItem[]) => void;
}

export function Gallery({
  photos,
  activeCategory,
  onCategoryChange,
  onOpenPhoto,
}: GalleryProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("masonry");

  const filtered =
    activeCategory === "All"
      ? photos
      : photos.filter((p) => p.category === activeCategory);

  const countFor = (cat: Category) =>
    cat === "All" ? photos.length : photos.filter((p) => p.category === cat).length;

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
                Selected Archive · 2024 — 2026
              </p>
              <h2 className="mt-3 font-display text-[clamp(2.4rem,4.6vw,4rem)] font-light leading-[1.04] tracking-[-0.02em] text-[var(--ink)]">
                Quiet frames &amp; <em className="italic">field studies</em>
              </h2>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]">
              Filter by discipline or inspect any photograph full-screen to view
              camera settings, optical notes, and the story behind the exposure.
            </p>
          </div>
        </Parallax>
      </Reveal>

      {/* Filter & View Toolbar */}
      <div className="sticky top-[61px] z-30 -mx-6 mb-10 flex flex-col justify-between gap-4 border-b border-[var(--border)] bg-[var(--header-bg)] px-6 py-4 backdrop-blur-xl sm:flex-row sm:items-center md:-mx-10 md:px-10 lg:-mx-14 lg:px-14">
        <div
          role="tablist"
          aria-label="Filter photography by category"
          className="flex items-center gap-5 overflow-x-auto pb-1 sm:pb-0 md:gap-7"
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onCategoryChange(cat)}
                className={`relative shrink-0 pb-1 font-tech text-[11px] tracking-[0.16em] uppercase transition-colors ${
                  isActive
                    ? "text-[var(--ink)]"
                    : "text-[var(--muted)] hover:text-[var(--ink-secondary)]"
                }`}
              >
                {cat}
                <sup className="ml-1 text-[9px] text-[var(--muted)]">
                  {String(countFor(cat)).padStart(2, "0")}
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
            {filtered.length} {filtered.length === 1 ? "Plate" : "Plates"}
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
                onClick={() => setViewMode(mode)}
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

      {/* MASONRY VIEW */}
      {viewMode === "masonry" && (
        <div key={`masonry-${activeCategory}`} className="masonry-grid">
          {filtered.map((photo, idx) => (
            <div
              key={photo.id}
              className="masonry-item animate-gallery-item"
              style={{ animationDelay: `${Math.min(idx * 45, 360)}ms` }}
            >
              <Parallax speed={CARD_DRIFTS[idx % CARD_DRIFTS.length]} mobileFactor={0.3}>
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
          key={`grid-${activeCategory}`}
          className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((photo, idx) => (
            <div
              key={photo.id}
              className="animate-gallery-item"
              style={{ animationDelay: `${Math.min(idx * 45, 360)}ms` }}
            >
              <Parallax speed={CARD_DRIFTS[idx % CARD_DRIFTS.length]} mobileFactor={0.3}>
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
        <div key={`list-${activeCategory}`} className="divide-y divide-[var(--border)] border-b border-[var(--border)]">
          {filtered.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => onOpenPhoto(photo, filtered)}
              style={{ animationDelay: `${Math.min(idx * 35, 280)}ms` }}
              className="animate-gallery-item group flex w-full flex-col gap-4 py-5 text-left transition-colors hover:bg-[var(--surface)] sm:flex-row sm:items-center sm:justify-between sm:px-3"
            >
              <div className="flex items-center gap-5">
                <span className="font-tech w-7 text-[11px] text-[var(--muted)]">
                  {photo.index}
                </span>
                <div className="relative h-14 w-20 shrink-0 overflow-hidden bg-[var(--bg-elevated)]">
                  <ParallaxImage strength={3.5} scale={1.1}>
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="96px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </ParallaxImage>
                </div>
                <div>
                  <h3 className="font-display text-2xl font-light text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                    {photo.title}
                  </h3>
                  <p className="font-tech mt-0.5 text-[10px] tracking-[0.12em] uppercase text-[var(--muted)]">
                    {photo.location}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-8 pl-12 sm:justify-end sm:pl-0">
                <span className="font-tech hidden text-[10px] tracking-[0.14em] uppercase text-[var(--ink-secondary)] md:inline">
                  {photo.exif.focalLength} · {photo.exif.aperture} · {photo.exif.shutter}
                </span>
                <span className="font-tech rounded-full border border-[var(--border)] px-2.5 py-0.5 text-[10px] tracking-[0.14em] uppercase text-[var(--muted)]">
                  {photo.category}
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
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
            className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
          />
        </ParallaxImage>

        {/* Subtle Darkroom Hover Overlay */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/75 via-black/10 to-black/25 p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
          <div className="flex items-center justify-between">
            <span className="font-tech text-[10px] tracking-[0.18em] uppercase text-white/80">
              {photo.index} / {photo.category}
            </span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white backdrop-blur-sm">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>

          <div className="flex items-end justify-between gap-4">
            <span className="font-tech text-[10px] tracking-[0.14em] uppercase text-white/80">
              {photo.exif.focalLength} · {photo.exif.aperture} · {photo.exif.shutter}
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
            {photo.title}
          </h3>
          <p className="mt-0.5 truncate font-tech text-[10px] tracking-[0.13em] uppercase text-[var(--muted)]">
            {photo.location}
          </p>
        </div>
        <span className="shrink-0 font-tech text-[10px] tracking-[0.14em] text-[var(--muted)]">
          {photo.year}
        </span>
      </div>
    </button>
  );
}
