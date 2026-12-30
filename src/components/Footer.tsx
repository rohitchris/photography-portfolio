"use client";

import { useEffect, useState } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/data/portfolio";
import { trackEvent } from "@/lib/analytics";
import { Parallax } from "./Parallax";

interface FooterProps {
  albumUrl: string;
}

export function Footer({ albumUrl }: FooterProps) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
          timeZone: siteConfig.timezone,
        }).format(new Date());
        setTime(formatted);
      } catch {
        setTime("");
      }
    };
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <footer className="overflow-hidden border-t border-[var(--border)] bg-[var(--bg)] py-10">
      <Parallax speed={-10} settleBottom mobileFactor={0.4}>
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center md:px-10 lg:px-14">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="font-display text-lg tracking-[0.16em] uppercase text-[var(--ink)]">
              {siteConfig.wordmark}
            </span>
            <span className="font-tech text-[10px] tracking-[0.14em] uppercase text-[var(--muted)]">
              © {new Date().getFullYear()} {siteConfig.curator}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a
              href={albumUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() =>
                trackEvent("outbound_album_click", { location: "footer" })
              }
              className="group inline-flex items-center gap-1 font-tech text-[10px] tracking-[0.16em] uppercase text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
            >
              Google Photos
              <ArrowUpRight className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            {time && (
              <span className="font-tech text-[10px] tracking-[0.16em] uppercase text-[var(--muted)]">
                Local · {time} {siteConfig.timezoneLabel}
              </span>
            )}
            <a
              href="#top"
              onClick={() =>
                trackEvent("nav_click", {
                  label: "Back to Top",
                  href: "#top",
                  location: "footer",
                })
              }
              className="group inline-flex items-center gap-1.5 font-tech text-[10px] tracking-[0.18em] uppercase text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent)]"
            >
              Back to Top
              <ArrowUp className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>
      </Parallax>
    </footer>
  );
}
