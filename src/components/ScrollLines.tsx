"use client";

import { useEffect, useRef, type ElementType } from "react";

type ScrollLinesProps = {
  text: string;
  as?: ElementType;
  className?: string;
  /** Opacity of lines that haven't been scrolled to yet. */
  from?: number;
};

/**
 * Scroll-scrubbed text: each line brightens from `from` → 1 as it moves up
 * through the viewport. Words on the same line share the same top offset,
 * so measuring per word naturally gives a line-by-line effect that adapts
 * to however the text wraps at the current screen size.
 */
export function ScrollLines({ text, as: Tag = "p", className, from = 0.5 }: ScrollLinesProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = Array.from(el.querySelectorAll<HTMLElement>("[data-word]"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      words.forEach((w) => (w.style.opacity = "1"));
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      // A line starts brightening when its top reaches 90% of the viewport
      // and is fully lit by 62%.
      const start = vh * 0.9;
      const range = vh * 0.28;
      // If the page can't scroll any further, light everything up so the
      // last lines on a page still complete.
      const atEnd =
        window.scrollY + vh >= document.documentElement.scrollHeight - 2;
      for (const w of words) {
        const top = w.getBoundingClientRect().top;
        const t = atEnd ? 1 : Math.min(1, Math.max(0, (start - top) / range));
        w.style.opacity = String(from + (1 - from) * t);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [from]);

  const words = text.split(" ");

  return (
    <Tag ref={ref} className={["scroll-lines", className].filter(Boolean).join(" ")}>
      {words.map((word, i) => (
        <span key={i}>
          <span data-word style={{ opacity: from }}>
            {word}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
