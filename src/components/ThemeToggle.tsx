"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

export function ThemeToggle({ lightOverHero = false }: { lightOverHero?: boolean }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "light" || current === "dark") {
      setTheme(current);
    }
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("gallery-theme", next);
    } catch {
      // Ignore storage errors
    }
    trackEvent("theme_toggle", { theme: next });
  };

  const label = theme === "dark" ? "Switch to daylight gallery mode" : "Switch to darkroom mode";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`group inline-flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-300 ${
        lightOverHero
          ? "border-white/25 text-white/90 hover:border-white/60 hover:bg-white/10"
          : "border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
      }`}
    >
      {mounted ? (
        theme === "dark" ? (
          <Sun className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45" />
        ) : (
          <Moon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-rotate-12" />
        )
      ) : (
        <span className="h-3.5 w-3.5" />
      )}
    </button>
  );
}
