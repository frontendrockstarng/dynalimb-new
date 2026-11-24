"use client";

import { useCallback, useState } from "react";
import { StickyGallery } from "./StickyGallery";

const ITEMS = [
  {
    label: "Our mission",
    text: "To restore hope, dignity and mobility to people living with limb differences and amputations through innovative, high quality solutions.",
  },
  {
    label: "Our vision",
    text: "To lead the future of accessible, technology-driven prosthetics and orthotics in Nigeria and across Africa.",
  },
] as const;

/**
 * About page: mission / vision. The panel pins while the page scrolls through
 * --pin-distance; the label track on the left scrolls with progress (--p) and
 * the statement on the right swaps to match the active label.
 */
export function MissionVision() {
  const [active, setActive] = useState(0);

  const onProgress = useCallback((p: number) => {
    const next = Math.min(ITEMS.length - 1, Math.floor(p * ITEMS.length));
    setActive((prev) => (prev === next ? prev : next));
  }, []);

  return (
    <section className="mv" aria-label="Our mission and vision">
      <StickyGallery className="sticky-gallery--mv" onProgress={onProgress}>
        <div className="container mv__inner">
          <ol className="mv__labels" aria-hidden="true">
            {ITEMS.map((item, i) => (
              <li key={item.label} className={`mv__label${i === active ? " is-active" : ""}`}>
                {item.label}
              </li>
            ))}
          </ol>

          <div className="mv__statements">
            {ITEMS.map((item, i) => (
              <div
                key={item.label}
                className={`mv__statement${i === active ? " is-active" : ""}`}
                aria-hidden={i !== active}
              >
                {/* Visible only to screen readers / reduced motion stacked layout */}
                <h2 className="mv__statement-label">{item.label}</h2>
                <p className="mv__text">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </StickyGallery>
    </section>
  );
}
