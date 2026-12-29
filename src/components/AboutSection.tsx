"use client";

import { useState } from "react";
import Image from "next/image";
import { exhibitions, gearList, siteConfig } from "@/data/portfolio";
import { Reveal } from "./Reveal";
import { Parallax, ParallaxImage } from "./Parallax";

export function AboutSection() {
  const [activeTab, setActiveTab] = useState<"exhibitions" | "kit">("exhibitions");

  return (
    <section
      id="about"
      className="mx-auto max-w-[1440px] scroll-mt-20 px-6 py-24 md:px-10 md:py-32 lg:px-14"
    >
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
        {/* Left Column: Portrait + Stats */}
        <Reveal className="lg:col-span-5">
          <Parallax speed={-12} mobileFactor={0.35}>
            <div className="relative overflow-hidden bg-[var(--bg-elevated)]">
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <ParallaxImage strength={5} scale={1.12}>
                  <Image
                    src={siteConfig.aboutImage.src}
                    alt={siteConfig.aboutImage.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-top"
                  />
                </ParallaxImage>
              </div>
              <div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-3 font-tech text-[10px] tracking-[0.15em] uppercase text-[var(--muted)]">
                <span>{siteConfig.name}</span>
                <span>{siteConfig.location}</span>
              </div>
            </div>
          </Parallax>

          <Parallax speed={10} mobileFactor={0.3}>
            <div className="mt-6 grid grid-cols-2 gap-px border border-[var(--border)] bg-[var(--border)]">
              {siteConfig.stats.map((stat) => (
                <div key={stat.label} className="bg-[var(--bg)] p-5">
                  <p className="font-display text-3xl font-light text-[var(--ink)]">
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

        {/* Right Column: Artist Statement, Clients, Exhibitions & Kit */}
        <Parallax speed={14} mobileFactor={0.3} className="flex flex-col justify-between lg:col-span-7">
          <Reveal delay={80}>
            <p className="font-tech text-[11px] tracking-[0.22em] uppercase text-[var(--accent)]">
              About the Photographer
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.4rem,4.4vw,3.8rem)] font-light leading-[1.06] tracking-[-0.02em] text-[var(--ink)]">
              Working slowly, letting the room{" "}
              <em className="italic">settle</em> before pressing the shutter.
            </h2>

            <div className="mt-8 space-y-5 text-[15.5px] leading-relaxed text-[var(--ink-secondary)]">
              {siteConfig.aboutBio.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </Reveal>

          {/* Selected Publications & Clients */}
          <Reveal delay={140} className="mt-12 border-t border-[var(--border)] pt-8">
            <p className="mb-5 font-tech text-[10px] tracking-[0.2em] uppercase text-[var(--muted)]">
              Selected Clients &amp; Publications
            </p>
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              {siteConfig.clients.map((client) => (
                <span
                  key={client}
                  className="font-display text-xl font-light tracking-wide text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)]"
                >
                  {client}
                </span>
              ))}
            </div>
          </Reveal>

          {/* Exhibitions & Kit Tabs */}
          <Reveal delay={180} className="mt-12 border-t border-[var(--border)] pt-8">
            <div
              role="tablist"
              aria-label="Practice details"
              className="mb-6 flex items-center gap-8 border-b border-[var(--border)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "exhibitions"}
                onClick={() => setActiveTab("exhibitions")}
                className={`relative pb-3 font-tech text-[11px] tracking-[0.18em] uppercase transition-colors ${
                  activeTab === "exhibitions"
                    ? "text-[var(--ink)]"
                    : "text-[var(--muted)] hover:text-[var(--ink-secondary)]"
                }`}
              >
                Exhibitions &amp; Recognition
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-px h-[1.5px] bg-[var(--accent)] transition-transform duration-300 ${
                    activeTab === "exhibitions" ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "kit"}
                onClick={() => setActiveTab("kit")}
                className={`relative pb-3 font-tech text-[11px] tracking-[0.18em] uppercase transition-colors ${
                  activeTab === "kit"
                    ? "text-[var(--ink)]"
                    : "text-[var(--muted)] hover:text-[var(--ink-secondary)]"
                }`}
              >
                Kit &amp; Print Craft
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-px h-[1.5px] bg-[var(--accent)] transition-transform duration-300 ${
                    activeTab === "kit" ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            </div>

            {activeTab === "exhibitions" ? (
              <ul className="divide-y divide-[var(--border)]">
                {exhibitions.map((item) => (
                  <li
                    key={`${item.year}-${item.title}`}
                    className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-baseline"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-tech w-11 shrink-0 text-[11px] text-[var(--accent)]">
                        {item.year}
                      </span>
                      <div>
                        <p className="text-[15px] text-[var(--ink)]">{item.title}</p>
                        <p className="text-xs text-[var(--muted)]">
                          {item.venue} — {item.city}
                        </p>
                      </div>
                    </div>
                    <span className="pl-[60px] font-tech text-[9.5px] tracking-[0.16em] uppercase text-[var(--muted)] sm:pl-0">
                      {item.type}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <dl className="divide-y divide-[var(--border)]">
                {gearList.map((item) => (
                  <div
                    key={item.name}
                    className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-baseline"
                  >
                    <dt className="font-tech w-36 shrink-0 text-[10.5px] tracking-[0.14em] uppercase text-[var(--accent)]">
                      {item.category}
                    </dt>
                    <dd className="flex flex-1 flex-col justify-between gap-0.5 sm:flex-row sm:items-baseline">
                      <span className="text-[15px] text-[var(--ink)]">{item.name}</span>
                      <span className="text-xs text-[var(--muted)]">{item.note}</span>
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
