"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ParallaxEntry {
  el: HTMLElement;
  target: HTMLElement;
  speed: number;
  unit: "px" | "%";
  scale: number;
  clamp: boolean;
  settleBottom: boolean;
  mobileFactor: number;
  current: number;
  initialized: boolean;
}

const entries = new Set<ParallaxEntry>();
let rafId: number | null = null;
let listenersAttached = false;
let reducedMotionQuery: MediaQueryList | null = null;
let prefersReducedMotion = false;
let resizeObserver: ResizeObserver | null = null;

function isReducedMotion(): boolean {
  return prefersReducedMotion;
}

function computeTargetValue(
  entry: ParallaxEntry,
  vh: number,
  maxScroll: number,
  scrollY: number
): number {
  const rect = entry.target.getBoundingClientRect();
  const centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;
  const span = Math.max(vh * 0.5 + rect.height * 0.5, 1);
  let progress = centerOffset / span;

  if (entry.clamp) {
    progress = Math.max(-1, Math.min(1, progress));
  }

  // Smoothly settle to 0 as the document approaches its very bottom
  if (entry.settleBottom && maxScroll > 0) {
    const distanceFromBottom = maxScroll - scrollY;
    const settleRange = Math.max(vh * 0.45, 220);
    if (distanceFromBottom < settleRange) {
      const factor = Math.max(0, Math.min(1, distanceFromBottom / settleRange));
      progress *= factor;
    }
  }

  const widthFactor = window.innerWidth < 768 ? entry.mobileFactor : 1;
  // As element scrolls up (progress goes from +1 -> -1),
  // positive speed moves element slightly downward against scroll (depth behind).
  // negative speed moves element slightly upward with scroll (depth in front).
  return -progress * entry.speed * widthFactor;
}

function applyTransform(entry: ParallaxEntry, value: number) {
  const rounded = Math.round(value * 100) / 100;
  const scaleSuffix = entry.scale !== 1 ? ` scale(${entry.scale})` : "";
  entry.el.style.transform = `translate3d(0, ${rounded}${entry.unit}, 0)${scaleSuffix}`;
}

function clearTransform(entry: ParallaxEntry) {
  entry.el.style.transform = "";
  entry.current = 0;
  entry.initialized = false;
}

function tick() {
  rafId = null;
  if (entries.size === 0) return;

  if (isReducedMotion()) {
    entries.forEach(clearTransform);
    return;
  }

  const vh = window.innerHeight || 1;
  const scrollY = window.scrollY;
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - vh
  );

  let needsAnotherFrame = false;

  entries.forEach((entry) => {
    const targetValue = computeTargetValue(entry, vh, maxScroll, scrollY);

    if (!entry.initialized) {
      entry.current = targetValue;
      entry.initialized = true;
      applyTransform(entry, entry.current);
      return;
    }

    const diff = targetValue - entry.current;
    const epsilon = entry.unit === "%" ? 0.015 : 0.04;
    if (Math.abs(diff) < epsilon) {
      entry.current = targetValue;
    } else {
      entry.current += diff * 0.18;
      needsAnotherFrame = true;
    }

    applyTransform(entry, entry.current);
  });

  if (needsAnotherFrame) {
    scheduleTick();
  }
}

function scheduleTick() {
  if (rafId !== null) return;
  rafId = window.requestAnimationFrame(tick);
}

function handleMotionChange(e: MediaQueryListEvent) {
  prefersReducedMotion = e.matches;
  if (prefersReducedMotion) {
    entries.forEach(clearTransform);
  } else {
    scheduleTick();
  }
}

function attachListeners() {
  if (listenersAttached || typeof window === "undefined") return;
  listenersAttached = true;

  reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  prefersReducedMotion = reducedMotionQuery.matches;
  reducedMotionQuery.addEventListener("change", handleMotionChange);

  window.addEventListener("scroll", scheduleTick, { passive: true });
  window.addEventListener("resize", scheduleTick, { passive: true });

  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(() => {
      scheduleTick();
    });
    resizeObserver.observe(document.body);
  }
}

function detachListenersIfIdle() {
  if (!listenersAttached || entries.size > 0 || typeof window === "undefined") {
    return;
  }
  listenersAttached = false;

  window.removeEventListener("scroll", scheduleTick);
  window.removeEventListener("resize", scheduleTick);
  reducedMotionQuery?.removeEventListener("change", handleMotionChange);
  reducedMotionQuery = null;

  resizeObserver?.disconnect();
  resizeObserver = null;

  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function registerParallax(entry: ParallaxEntry) {
  attachListeners();
  entries.add(entry);
  scheduleTick();
  return () => {
    entries.delete(entry);
    clearTransform(entry);
    detachListenersIfIdle();
  };
}

interface ParallaxProps {
  children: ReactNode;
  /** Maximum travel distance from center (in px by default, or % when unit="%"). */
  speed?: number;
  unit?: "px" | "%";
  /** Optional constant scale applied alongside translate3d (useful for inner image glide). */
  scale?: number;
  clamp?: boolean;
  /** Smoothly ease offset back to 0 near the bottom of the page (ideal for footer/end sections). */
  settleBottom?: boolean;
  /** Multiplier applied below 768px viewport width. */
  mobileFactor?: number;
  className?: string;
}

/**
 * Subtle GPU-composited scroll parallax wrapper.
 * Runs in a single shared rAF loop with zero React re-renders per scroll frame.
 */
export function Parallax({
  children,
  speed = 16,
  unit = "px",
  scale = 1,
  clamp = true,
  settleBottom = false,
  mobileFactor = 0.45,
  className = "",
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    return registerParallax({
      el,
      target: el,
      speed,
      unit,
      scale,
      clamp,
      settleBottom,
      mobileFactor,
      current: 0,
      initialized: false,
    });
  }, [speed, unit, scale, clamp, settleBottom, mobileFactor]);

  return (
    <div
      ref={ref}
      data-parallax=""
      className={`will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

interface ParallaxImageProps {
  children: ReactNode;
  /** Percentage of vertical glide in each direction. Keep below (scale - 1) * 50 to avoid edge gaps. */
  strength?: number;
  /** Base scale to prevent empty edges during vertical glide. */
  scale?: number;
  className?: string;
}

/**
 * Inner media parallax layer designed to sit inside an `overflow-hidden` frame.
 * Translates smoothly relative to its parent frame's viewport position.
 */
export function ParallaxImage({
  children,
  strength = 4.5,
  scale = 1.12,
  className = "",
}: ParallaxImageProps) {
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = innerRef.current;
    const frame = el?.parentElement;
    if (!el || !frame) return;

    // Ensure safe overscan even if a caller passes a large strength
    const minScale = 1 + (Math.abs(strength) * 2 + 2.5) / 100;
    const effectiveScale = Math.max(scale, minScale);

    return registerParallax({
      el,
      target: frame,
      speed: strength,
      unit: "%",
      scale: effectiveScale,
      clamp: true,
      settleBottom: false,
      mobileFactor: 0.65,
      current: 0,
      initialized: false,
    });
  }, [strength, scale]);

  return (
    <div
      ref={innerRef}
      data-parallax=""
      className={`h-full w-full will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}
