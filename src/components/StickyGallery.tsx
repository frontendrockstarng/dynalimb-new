"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type StickyGalleryProps = {
  children: ReactNode;
  className?: string;
  /** Called with scroll progress (0 → 1) on every scroll frame. */
  onProgress?: (p: number) => void;
  /** Where the pinned block sits below the header: centred (default) or at the top. */
  align?: "center" | "top";
};

/**
 * Pins its child while the page scrolls through extra "pin distance"
 * (a ::after spacer sized by --pin-distance in CSS), and exposes the scroll
 * progress through that distance as the CSS variable --p (0 → 1) and via
 * `onProgress`.
 *
 * When pinning is disabled (no spacer — e.g. short landscape screens or
 * reduced motion) progress falls back to how far the block has scrolled into
 * view, so scroll-driven effects still complete.
 */
export function StickyGallery({ children, className, onProgress, align = "center" }: StickyGalleryProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const onProgressRef = useRef(onProgress);

  useEffect(() => {
    onProgressRef.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const sticky = stickyRef.current;
    if (!wrap || !sticky) return;

    // Pin in the space below the sticky header: centred, or flush to the top.
    const placePin = () => {
      const headerH =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64;
      const free = window.innerHeight - headerH - sticky.offsetHeight;
      // Fits: centre it (or top-align it). Doesn't fit (e.g. landscape phones):
      // pin it so its bottom edge stays on screen rather than hiding content.
      const top =
        free >= 0 ? headerH + (align === "top" ? 0 : free / 2) : window.innerHeight - sticky.offsetHeight - 16;
      sticky.style.top = `${top}px`;
    };

    let frame = 0;
    const update = () => {
      frame = 0;
      const distance = wrap.offsetHeight - sticky.offsetHeight;
      let p: number;
      if (distance > 1) {
        const travelled = sticky.getBoundingClientRect().top - wrap.getBoundingClientRect().top;
        p = travelled / distance;
      } else {
        // Not pinned: complete as the block scrolls up to the top fifth of the screen.
        const vh = window.innerHeight;
        p = (vh - wrap.getBoundingClientRect().top) / (vh * 0.8);
      }
      p = Math.min(1, Math.max(0, p));
      wrap.style.setProperty("--p", p.toFixed(4));
      onProgressRef.current?.(p);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      placePin();
      onScroll();
    };

    placePin();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [align]);

  return (
    <div
      ref={wrapRef}
      className={["sticky-gallery", className].filter(Boolean).join(" ")}
      style={{ "--p": 0 } as CSSProperties}
    >
      <div ref={stickyRef} className="sticky-gallery__pin">
        {children}
      </div>
    </div>
  );
}
