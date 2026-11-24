"use client";

import { useEffect, useRef, type CSSProperties, type ElementType } from "react";

type BlurTextProps = {
  text: string;
  as?: ElementType;
  className?: string;
  id?: string;
  /** Seconds before the first character starts revealing. */
  delay?: number;
  /** Seconds between each character. */
  stagger?: number;
  /**
   * Above-the-fold text: animate straight away on first paint with pure CSS,
   * without waiting for JavaScript to load and an observer to fire.
   */
  instant?: boolean;
};

/** The whole character cascade never takes longer than this (seconds). */
const MAX_SPREAD = 0.15;
/** Global multiplier applied to every `delay` so sequences feel snappy. */
const DELAY_SCALE = 0.15;

/**
 * Reveals text character-by-character with a blur-to-sharp transition
 * when it scrolls into view. Screen readers get the full string once;
 * the animated characters are hidden from assistive tech.
 */
export function BlurText({
  text,
  as: Tag = "span",
  className,
  id,
  delay = 0,
  stagger = 0.018,
  instant = false,
}: BlurTextProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || instant) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset.revealed = "true";
            observer.disconnect();
          }
        }
      },
      // Start just before the text enters the viewport so fast scrollers
      // never catch it half-revealed.
      { threshold: 0, rootMargin: "0px 0px 25% 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [instant]);

  const words = text.split(" ");
  let charIndex = 0;

  // Long paragraphs get a tighter stagger so they finish as fast as short ones.
  const charCount = text.replace(/\s/g, "").length;
  const effectiveStagger = Math.min(stagger, MAX_SPREAD / Math.max(1, charCount));
  const effectiveDelay = delay * DELAY_SCALE;

  return (
    <Tag
      ref={ref}
      id={id}
      className={["blur-text", className].filter(Boolean).join(" ")}
      data-revealed={instant ? "true" : undefined}
      data-load={instant ? "" : undefined}
      style={
        {
          "--bt-delay": `${effectiveDelay.toFixed(3)}s`,
          "--bt-stagger": `${effectiveStagger.toFixed(4)}s`,
        } as CSSProperties
      }
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
          <span key={w}>
            <span className="blur-text__word">
              {Array.from(word).map((char) => {
                const i = charIndex++;
                return (
                  <span
                    key={i}
                    className="blur-text__char"
                    style={{ "--i": i } as CSSProperties}
                  >
                    {char}
                  </span>
                );
              })}
            </span>
            {w < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </Tag>
  );
}
