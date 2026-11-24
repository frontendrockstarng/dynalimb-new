"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Shared logic for the scroll-snap card tracks (Founders, Press).
 * Attach `trackRef` to the scrolling list; `step(±1)` scrolls one card, and
 * `atStart` / `atEnd` drive the arrow buttons' disabled state.
 */
export function useSnapCarousel<T extends HTMLElement = HTMLUListElement>() {
  const trackRef = useRef<T>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const sync = useCallback(() => {
    const t = trackRef.current;
    if (!t) return;
    setAtStart(t.scrollLeft <= 2);
    setAtEnd(t.scrollLeft + t.clientWidth >= t.scrollWidth - 2);
  }, []);

  useEffect(() => {
    const t = trackRef.current;
    if (!t) return;
    sync();
    t.addEventListener("scroll", sync, { passive: true });
    const ro = new ResizeObserver(sync);
    ro.observe(t);
    return () => {
      t.removeEventListener("scroll", sync);
      ro.disconnect();
    };
  }, [sync]);

  const step = useCallback((dir: 1 | -1) => {
    const t = trackRef.current;
    const card = t?.firstElementChild as HTMLElement | null;
    if (!t || !card) return;
    const gap = parseFloat(getComputedStyle(t).columnGap) || 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    t.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: reduce ? "auto" : "smooth" });
  }, []);

  return { trackRef, atStart, atEnd, step };
}
