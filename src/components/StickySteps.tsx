"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BlurText } from "./BlurText";

export type StickyStep = {
  /** Small label above the title, e.g. "01 · Prosthetics & Orthotics" */
  label: string;
  title: string;
  body: string;
  /** Optional extra line under the body (e.g. a terms note) */
  note?: ReactNode;
  image: string;
  alt: string;
  position?: string;
};

type StickyStepsProps = {
  id: string;
  steps: StickyStep[];
  /** Optional heading row: eyebrow on the left, title on the right */
  head?: { eyebrow: string; title: string };
  /** aria-label when there's no heading */
  label?: string;
  /** Extra class on the section, e.g. "svc--steps" */
  className?: string;
};

/**
 * Text rows scroll on the left while a sticky frame on the right cross-fades
 * to the active row's photo. On phones each row shows its own photo inline.
 * Used by the Services page list and the TheraPay "Four steps" section.
 */
export function StickySteps({ id, steps, head, label, className }: StickyStepsProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      // Active = last row whose top has passed a line just below mid-screen
      const line = window.innerHeight * 0.55;
      const rows = list.children;
      let i = 0;
      while (i < rows.length - 1 && rows[i + 1].getBoundingClientRect().top <= line) i++;
      setActive((prev) => (prev === i ? prev : i));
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

  const titleId = head ? `${id}-title` : undefined;
  // With a page heading above, each step title is an h3
  const StepTitle = head ? "h3" : "h2";

  return (
    <section
      className={["svc", className].filter(Boolean).join(" ")}
      id={id}
      aria-labelledby={titleId}
      aria-label={titleId ? undefined : label}
    >
      {head && (
        <header className="container svc__head">
          <BlurText as="p" className="svc__eyebrow" text={head.eyebrow} stagger={0.02} />
          <BlurText as="h2" id={titleId} className="svc__heading" text={head.title} delay={0.1} />
        </header>
      )}

      <div className="container svc__body">
        {/* Sticky cross-fading frame (wide screens) */}
        <div className="svc__visual" aria-hidden="true">
          {steps.map((s, i) => (
            <div key={s.label} className={`svc__frame${i === active ? " is-active" : ""}`}>
              <Image
                src={s.image}
                alt=""
                fill
                sizes="(width < 768px) 1px, 40vw"
                quality={90}
                priority={i === 0 && !head}
                style={s.position ? { objectPosition: s.position } : undefined}
              />
            </div>
          ))}
        </div>

        <ol ref={listRef} className="svc__list">
          {steps.map((s, i) => (
            <li key={s.label} className={`svc__item${i === active ? " is-active" : ""}`}>
              <p className="svc__label">{s.label}</p>
              <StepTitle className="svc__title">{s.title}</StepTitle>
              <p className="svc__text">{s.body}</p>
              {s.note && <p className="svc__note">{s.note}</p>}
              {/* Inline photo (phones) */}
              <div className="svc__inline">
                <Image
                  src={s.image}
                  alt={s.alt}
                  fill
                  sizes="(width < 768px) 90vw, 1px"
                  style={s.position ? { objectPosition: s.position } : undefined}
                />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
