"use client";

import {
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ElementType,
} from "react";

/** Global multiplier applied to every `delay`, matching BlurText. */
const DELAY_SCALE = 0.15;

type RevealProps<T extends ElementType> = {
  as?: T;
  /** Seconds before the element starts revealing. */
  delay?: number;
  /** Above-the-fold: animate on first paint (pure CSS), no observer. */
  instant?: boolean;
} & Omit<ComponentPropsWithoutRef<T>, "as">;

/**
 * Animates an element itself (not just its text) into view when it scrolls
 * into the viewport: fade + blur + slight rise/scale. Useful for buttons,
 * cards and images. Uses the individual `translate`/`scale` properties so it
 * never fights with hover/active `transform`s on the same element.
 */
export function Reveal<T extends ElementType = "div">({
  as,
  delay = 0,
  instant = false,
  className,
  style,
  ...rest
}: RevealProps<T>) {
  const Tag: ElementType = as ?? "div";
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
      // Start just before the element scrolls into view so it is already
      // settling by the time it is on screen.
      { threshold: 0, rootMargin: "0px 0px 25% 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [instant]);

  return (
    <Tag
      ref={ref}
      className={["reveal", className].filter(Boolean).join(" ")}
      data-revealed={instant ? "true" : undefined}
      style={{ "--reveal-delay": `${(delay * DELAY_SCALE).toFixed(3)}s`, ...style } as CSSProperties}
      {...rest}
    />
  );
}
