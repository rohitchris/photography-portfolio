"use client";

import { ArrowUpRight } from "lucide-react";
import {
  getPhotoAlt,
  getPhotoById,
  getPhotoSrc,
  getPhotoTitle,
  type PhotoItem,
  type PhotoSeries,
} from "@/data/portfolio";
import { trackEvent } from "@/lib/analytics";
import { Reveal } from "./Reveal";
import { Parallax, ParallaxImage } from "./Parallax";

interface SeriesSectionProps {
  series: PhotoSeries[];
  photos: PhotoItem[];
  onOpenSeries: (photos: PhotoItem[], label: string) => void;
}

export function SeriesSection({
  series,
  photos,
  onOpenSeries,
}: SeriesSectionProps) {
  if (series.length === 0) return null;

  return (
    <section
      id="series"
      className="scroll-mt-20 border-t border-[var(--border)] bg-[var(--bg-elevated)]/60 py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <Reveal>
          <Parallax speed={14} mobileFactor={0.4}>
            <div className="flex flex-col justify-between gap-6 border-b border-[var(--border)] pb-10 lg:flex-row lg:items-end">
              <div>
                <p className="font-tech text-[11px] tracking-[0.22em] uppercase text-[var(--accent)]">
                  Chronological Tasting Essays
                </p>
                <h2 className="mt-3 font-display text-[clamp(2.4rem,4.6vw,4rem)] font-light leading-[1.04] tracking-[-0.02em] text-[var(--ink)]">
                  Archive <em className="italic">chapters</em>
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]">
                Automatically grouped into eras from the live Google Photos album
                timestamps — click any chapter to flip through its full set of
                plates.
              </p>
            </div>
          </Parallax>
        </Reveal>

        <div className="mt-16 flex flex-col gap-24 md:mt-20 md:gap-32">
          {series.map((chapter, idx) => {
            const chapterPhotos = chapter.photoIds
              .map((id) => getPhotoById(photos, id))
              .filter((p): p is PhotoItem => Boolean(p));
            const cover =
              getPhotoById(photos, chapter.coverId) ?? chapterPhotos[0];
            const secondary =
              chapterPhotos.find(
                (p) => p.id !== cover?.id && p.aspect === "portrait"
              ) ?? chapterPhotos.find((p) => p.id !== cover?.id);
            const reversed = idx % 2 === 1;

            if (!cover) return null;

            return (
              <Reveal key={chapter.id} delay={idx * 60}>
                <article
                  className={`grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14 ${
                    reversed ? "lg:[&>*:first-child]:order-2" : ""
                  }`}
                >
                  {/* Visual Composition */}
                  <div className="relative lg:col-span-7">
                    <button
                      type="button"
                      onClick={() => {
                        trackEvent("open_chapter", {
                          chapter_id: chapter.id,
                          chapter_title: chapter.title,
                          photo_count: chapterPhotos.length,
                          entry_point: "cover",
                        });
                        onOpenSeries(chapterPhotos, chapter.title);
                      }}
                      className="group relative block w-full overflow-hidden bg-[var(--bg)] text-left"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden">
                        <ParallaxImage strength={5} scale={1.13}>
                          <img
                            src={getPhotoSrc(cover, 1200)}
                            alt={getPhotoAlt(cover)}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                          />
                        </ParallaxImage>
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-30" />
                      </div>
                    </button>

                    {/* Floating Secondary Plate */}
                    {secondary && (
                      <Parallax
                        speed={-26}
                        mobileFactor={0.35}
                        className={`pointer-events-none absolute -bottom-8 hidden sm:block ${
                          reversed ? "-left-4 lg:-left-8" : "-right-4 lg:-right-8"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            trackEvent("open_chapter", {
                              chapter_id: chapter.id,
                              chapter_title: chapter.title,
                              photo_count: chapterPhotos.length,
                              entry_point: "secondary",
                            });
                            onOpenSeries(
                              [
                                secondary,
                                ...chapterPhotos.filter(
                                  (p) => p.id !== secondary.id
                                ),
                              ],
                              chapter.title
                            );
                          }}
                          aria-label={`Open ${getPhotoTitle(secondary)} from ${chapter.title}`}
                          className="group pointer-events-auto block w-40 overflow-hidden border border-[var(--border-strong)] bg-[var(--bg)] shadow-2xl transition-transform duration-500 hover:-translate-y-1.5 md:w-48"
                        >
                          <div className="relative aspect-[3/4] w-full overflow-hidden">
                            <ParallaxImage strength={3.5} scale={1.1}>
                              <img
                                src={getPhotoSrc(secondary, 640)}
                                alt={getPhotoAlt(secondary)}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                            </ParallaxImage>
                          </div>
                        </button>
                      </Parallax>
                    )}
                  </div>

                  {/* Narrative Copy */}
                  <Parallax speed={16} mobileFactor={0.3} className="lg:col-span-5">
                    <div className="flex items-center gap-3 font-tech text-[10px] tracking-[0.2em] uppercase text-[var(--muted)]">
                      <span className="text-[var(--accent)]">
                        Chapter {chapter.roman}
                      </span>
                      <span className="h-px w-6 bg-[var(--border-strong)]" />
                      <span>{chapter.years}</span>
                    </div>

                    <h3 className="mt-4 font-display text-[clamp(2.2rem,3.6vw,3.2rem)] font-light leading-[1.06] text-[var(--ink)]">
                      {chapter.title}
                    </h3>

                    <p className="mt-2 font-tech text-[11px] tracking-[0.14em] uppercase text-[var(--muted)]">
                      {chapter.location}
                    </p>

                    <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                      {chapter.summary}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-[var(--border)] pt-6">
                      <button
                        type="button"
                        onClick={() => {
                          trackEvent("open_chapter", {
                            chapter_id: chapter.id,
                            chapter_title: chapter.title,
                            photo_count: chapterPhotos.length,
                            entry_point: "button",
                          });
                          onOpenSeries(chapterPhotos, chapter.title);
                        }}
                        className="group inline-flex items-center gap-2 font-tech text-[11px] font-medium tracking-[0.16em] uppercase text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                      >
                        Browse Chapter
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </button>

                      <span className="font-tech text-[10px] tracking-[0.14em] uppercase text-[var(--muted)]">
                        {chapterPhotos.length}{" "}
                        {chapterPhotos.length === 1 ? "Plate" : "Plates"}
                      </span>
                    </div>
                  </Parallax>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
