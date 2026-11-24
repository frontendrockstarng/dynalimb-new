"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { BlurText } from "./BlurText";

type PanelRevealProps = {
  /** Section id (also used as an in-page anchor) */
  id: string;
  eyebrow: string;
  title: string;
  copy: string;
  image: string;
  alt: string;
  /** CSS object-position for the photo */
  imagePosition?: string;
};

/**
 * Heading + intro row, then a rounded panel whose photo is inset at the top
 * and cut off by the panel's bottom edge. As the panel scrolls into view the
 * photo slides up inside it — progress is written to --reveal (0 → 1).
 * Used on DynaX ("Care is fragmented…") and TheraPay ("The problem").
 */
export function PanelReveal({ id, eyebrow, title, copy, image, alt, imagePosition }: PanelRevealProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      panel.style.setProperty("--reveal", "1");
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const top = panel.getBoundingClientRect().top;
      // 0 when the panel's top enters at the bottom of the screen,
      // 1 once it has risen to ~25% from the top
      const r = Math.min(1, Math.max(0, (vh - top) / (vh * 0.75)));
      panel.style.setProperty("--reveal", r.toFixed(4));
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
  }, []);

  const titleId = `${id}-title`;

  return (
    <section className="dx-intro" id={id} aria-labelledby={titleId}>
      <div className="container">
        <header className="dx-intro__head">
          <div>
            <BlurText as="p" className="dx-intro__eyebrow" text={eyebrow} stagger={0.02} />
            <BlurText as="h2" id={titleId} className="dx-intro__title" text={title} delay={0.1} />
          </div>
          <BlurText as="p" className="dx-intro__copy" text={copy} delay={0.3} stagger={0.006} />
        </header>

        <div ref={panelRef} className="dx-intro__panel">
          <div className="dx-intro__shot">
            <Image
              src={image}
              alt={alt}
              fill
              sizes="(width < 768px) 90vw, 1400px"
              quality={90}
              style={imagePosition ? { objectPosition: imagePosition } : undefined}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
