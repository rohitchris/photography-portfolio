"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import {
  type AlbumMeta,
  getPhotoAlt,
  getPhotoSrc,
  type PhotoItem,
  siteConfig,
} from "@/data/portfolio";
import { trackEvent } from "@/lib/analytics";
import { Reveal } from "./Reveal";
import { Parallax, ParallaxImage } from "./Parallax";

interface AboutSectionProps {
  meta: AlbumMeta;
  photos: PhotoItem[];
}

export function AboutSection({ meta, photos }: AboutSectionProps) {
  const [activeTab, setActiveTab] = useState<"timeline" | "source">("timeline");

  // Pick a crisp portrait (or first square/photo) directly from the live album
  const featurePhoto =
    photos.find((p) => !p.isVideo && p.aspect === "portrait" && p.id !== meta.coverPhotoId) ??
    photos.find((p) => !p.isVideo && p.id !== meta.coverPhotoId) ??
    photos[0];

  const maxYearCount = Math.max(
    1,
    ...meta.yearStats.map((item) => item.count)
  );

  const stats = [
    { label: "Live Plates", value: meta.totalCount > 0 ? String(meta.totalCount) : "—" },
    { label: "Years Active", value: meta.yearStats.length > 0 ? String(meta.yearStats.length).padStart(2, "0") : "—" },
    { label: "Span", value: meta.dateRangeLabel },
    { label: "Local Storage", value: "0 MB" },
  ];

  const sourceDetails = [
    {
      label: "Album Title",
      value: meta.title,
      note: "Synced directly from Google Photos",
    },
    {
      label: "Curator",
      value: meta.ownerName,
      note: "Shared album owner",
    },
    {
      label: "Photo Delivery",
      value: "Google Photos CDN (Live)",
      note: "Responsive sizing (=w240 / =w1200 / =w2048)",
    },
    {
      label: "Orientation Mix",
      value: `${meta.aspectStats.wide + meta.aspectStats.landscape} Wide · ${meta.aspectStats.portrait} Portrait · ${meta.aspectStats.square} Square`,
      note: meta.videoCount > 0 ? `Plus ${meta.videoCount} video poster frames` : "All still photography",
    },
    {
      label: "Refresh Cadence",
      value: "Hourly Revalidation",
      note: "New album uploads appear automatically",
    },
  ];

  return (
    <section
      id="about"
      className="mx-auto max-w-[1440px] scroll-mt-20 px-6 py-24 md:px-10 md:py-32 lg:px-14"
    >
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
        {/* Left Column: Live Featured Plate + Stats */}
        <Reveal className="lg:col-span-5">
          {featurePhoto && (
            <Parallax speed={-12} mobileFactor={0.35}>
              <div className="relative overflow-hidden bg-[var(--bg-elevated)]">
                <div className="relative aspect-[3/4] w-full overflow-hidden">
                  <ParallaxImage strength={5} scale={1.12}>
                    <img
                      src={getPhotoSrc(featurePhoto, 1200)}
                      alt={getPhotoAlt(featurePhoto)}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </ParallaxImage>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-3 font-tech text-[10px] tracking-[0.15em] uppercase text-[var(--muted)]">
                  <span>{siteConfig.name}</span>
                  <span>{featurePhoto.exif.capturedDate}</span>
                </div>
              </div>
            </Parallax>
          )}

          <Parallax speed={10} mobileFactor={0.3}>
            <div className="mt-6 grid grid-cols-2 gap-px border border-[var(--border)] bg-[var(--border)]">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-[var(--bg)] p-5">
                  <p className="font-display text-2xl font-light text-[var(--ink)] sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 font-tech text-[10px] tracking-[0.16em] uppercase text-[var(--muted)]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </Parallax>
        </Reveal>

        {/* Right Column: Story + Live Year Breakdown & Source Details */}
        <Parallax
          speed={14}
          mobileFactor={0.3}
          className="flex flex-col justify-between lg:col-span-7"
        >
          <Reveal delay={80}>
            <p className="font-tech text-[11px] tracking-[0.22em] uppercase text-[var(--accent)]">
              About FooDelicious
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.4rem,4.4vw,3.8rem)] font-light leading-[1.06] tracking-[-0.02em] text-[var(--ink)]">
              True testament to the{" "}
              <em className="italic">tried &amp; tasted.</em>
            </h2>

            <div className="mt-8 space-y-5 text-[15.5px] leading-relaxed text-[var(--ink-secondary)]">
              {siteConfig.aboutBio.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8">
              <a
                href={meta.shareUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() =>
                  trackEvent("outbound_album_click", { location: "about" })
                }
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-2.5 font-tech text-[10.5px] tracking-[0.16em] uppercase text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                Visit Shared Google Photos Album
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </Reveal>

          {/* Archive Timeline & Source Tabs */}
          <Reveal delay={160} className="mt-12 border-t border-[var(--border)] pt-8">
            <div
              role="tablist"
              aria-label="Archive details"
              className="mb-6 flex items-center gap-8 border-b border-[var(--border)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "timeline"}
                onClick={() => {
                  setActiveTab("timeline");
                  trackEvent("about_tab_change", { tab: "timeline" });
                }}
                className={`relative pb-3 font-tech text-[11px] tracking-[0.18em] uppercase transition-colors ${
                  activeTab === "timeline"
                    ? "text-[var(--ink)]"
                    : "text-[var(--muted)] hover:text-[var(--ink-secondary)]"
                }`}
              >
                Archive by Year
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-px h-[1.5px] bg-[var(--accent)] transition-transform duration-300 ${
                    activeTab === "timeline" ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "source"}
                onClick={() => {
                  setActiveTab("source");
                  trackEvent("about_tab_change", { tab: "source" });
                }}
                className={`relative pb-3 font-tech text-[11px] tracking-[0.18em] uppercase transition-colors ${
                  activeTab === "source"
                    ? "text-[var(--ink)]"
                    : "text-[var(--muted)] hover:text-[var(--ink-secondary)]"
                }`}
              >
                Source &amp; Sync
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-px h-[1.5px] bg-[var(--accent)] transition-transform duration-300 ${
                    activeTab === "source" ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            </div>

            {activeTab === "timeline" ? (
              <ul className="space-y-4">
                {meta.yearStats.map((item) => {
                  const pct = Math.max(4, Math.round((item.count / maxYearCount) * 100));
                  return (
                    <li
                      key={item.year}
                      className="flex items-center gap-4"
                    >
                      <span className="font-tech w-12 shrink-0 text-[11px] text-[var(--accent)]">
                        {item.year}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--surface-hover)]">
                        <div
                          className="h-full rounded-full bg-[var(--accent)] transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-tech w-20 shrink-0 text-right text-[11px] text-[var(--muted)]">
                        {item.count} plates
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <dl className="divide-y divide-[var(--border)]">
                {sourceDetails.map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-baseline"
                  >
                    <dt className="font-tech w-36 shrink-0 text-[10.5px] tracking-[0.14em] uppercase text-[var(--accent)]">
                      {item.label}
                    </dt>
                    <dd className="flex flex-1 flex-col justify-between gap-0.5 sm:flex-row sm:items-baseline">
                      <span className="text-[14.5px] text-[var(--ink)]">
                        {item.value}
                      </span>
                      <span className="text-xs text-[var(--muted)]">
                        {item.note}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </Reveal>
        </Parallax>
      </div>
    </section>
  );
}
