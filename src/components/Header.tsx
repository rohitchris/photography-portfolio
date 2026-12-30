"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { siteConfig } from "@/data/portfolio";
import { trackEvent } from "@/lib/analytics";
import { ThemeToggle } from "./ThemeToggle";

const NAV_ITEMS = [
  { label: "Archive", href: "#work" },
  { label: "Chapters", href: "#series" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

interface HeaderProps {
  albumUrl: string;
}

export function Header({ albumUrl }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const overHero = !scrolled && !mobileOpen;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled || mobileOpen
            ? "border-b border-[var(--border)] bg-[var(--header-bg)] py-3.5 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent py-5 md:py-6"
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 md:px-10 lg:px-14">
          <a
            href="#top"
            onClick={() =>
              trackEvent("nav_click", {
                label: "Home",
                href: "#top",
                location: "header",
              })
            }
            className={`group flex items-baseline gap-2.5 transition-colors ${
              overHero ? "text-white" : "text-[var(--ink)]"
            }`}
          >
            <span className="font-display text-xl font-medium tracking-[0.16em] uppercase md:text-[22px]">
              {siteConfig.wordmark}
            </span>
            <span
              className={`hidden font-tech text-[10px] tracking-[0.18em] uppercase sm:inline ${
                overHero ? "text-white/60" : "text-[var(--muted)]"
              }`}
            >
              {siteConfig.studioLabel}
            </span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() =>
                  trackEvent("nav_click", {
                    label: item.label,
                    href: item.href,
                    location: "header",
                  })
                }
                className={`font-tech text-[11px] tracking-[0.16em] uppercase transition-colors ${
                  overHero
                    ? "text-white/75 hover:text-white"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink)]"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle lightOverHero={overHero} />
            <a
              href={albumUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() =>
                trackEvent("outbound_album_click", { location: "header" })
              }
              className={`hidden items-center gap-1.5 rounded-full px-4 py-1.5 font-tech text-[10px] font-medium tracking-[0.18em] uppercase transition-all duration-300 md:inline-flex ${
                overHero
                  ? "border border-white/30 bg-white/10 text-white backdrop-blur-md hover:border-white hover:bg-white hover:text-[#09090b]"
                  : "border border-[var(--border-strong)] bg-[var(--ink)] text-[var(--bg)] hover:opacity-85"
              }`}
            >
              Google Photos
              <ArrowUpRight className="h-3 w-3" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors md:hidden ${
                overHero
                  ? "border-white/30 text-white"
                  : "border-[var(--border)] text-[var(--ink)]"
              }`}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Drawer */}
      {mobileOpen && (
        <div className="animate-modal-fade fixed inset-0 z-40 flex flex-col justify-between bg-[var(--bg)] px-6 pt-28 pb-10 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-6">
            {NAV_ITEMS.map((item, idx) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => {
                  trackEvent("nav_click", {
                    label: item.label,
                    href: item.href,
                    location: "mobile_menu",
                  });
                  setMobileOpen(false);
                }}
                className="group flex items-baseline justify-between border-b border-[var(--border)] pb-4"
              >
                <span className="font-display text-4xl font-light text-[var(--ink)] transition-transform duration-300 group-hover:translate-x-2">
                  {item.label}
                </span>
                <span className="font-tech text-[11px] text-[var(--muted)]">
                  0{idx + 1}
                </span>
              </a>
            ))}
          </nav>

          <div className="flex flex-col gap-3">
            <p className="font-tech text-[10px] tracking-[0.18em] uppercase text-[var(--accent)]">
              {siteConfig.availability}
            </p>
            <a
              href={albumUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() =>
                trackEvent("outbound_album_click", { location: "mobile_menu" })
              }
              className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-secondary)] hover:text-[var(--accent)]"
            >
              Open Full Google Photos Album
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <p className="font-tech text-[11px] text-[var(--muted)]">
              {siteConfig.location}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
