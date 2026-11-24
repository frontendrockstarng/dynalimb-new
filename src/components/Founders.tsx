"use client";

import Image from "next/image";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";
import { useSnapCarousel } from "./useSnapCarousel";

const FOUNDERS = [
  {
    name: "Taiwo Akinsanya",
    role: "CEO & Co-Founder",
    image: "/assets/founder-taiwo-hd.webp",
    alt: "Taiwo Akinsanya, arms crossed, in front of a grey backdrop",
    position: "center 30%",
  },
  {
    name: "Blessing Aniefiok",
    role: "COO & Co-Founder",
    image: "/assets/founder-blessing-hd.webp",
    alt: "Blessing Aniefiok smiling in front of the Dynalimb Technologies sign",
    position: "center 35%",
  },
  {
    name: "Oluwatobiloba Kehinde",
    role: "Clinical Lead & Co-Founder",
    image: "/assets/founder-tobi-hd.webp",
    alt: "Oluwatobiloba Kehinde in a white lab coat outside the clinic",
    position: "center 30%",
  },
] as const;

/**
 * About page: founders. Intro + arrows on the left, a scroll-snap card track
 * on the right that bleeds off the right edge of the screen. Native scrolling
 * gives swipe / trackpad / keyboard support; the arrows step one card.
 */
export function Founders() {
  const { trackRef, atStart, atEnd, step } = useSnapCarousel();

  return (
    <section className="founders" id="team" aria-labelledby="founders-title">
      <div className="container founders__inner">
        <div className="founders__intro">
          <BlurText as="p" className="founders__eyebrow" text="Our team" stagger={0.02} />
          <h2 id="founders-title" className="founders__title">
            <BlurText className="founders__title-line" text="The people behind" delay={0.1} />{" "}
            <BlurText className="founders__title-line founders__accent" text="Dynalimb" delay={0.3} />
          </h2>
          <BlurText
            as="p"
            className="founders__copy"
            text="Founded and led by licensed prosthetists, orthotists and 3D design specialists, with a combined 20+ years of P&O experience."
            delay={0.4}
            stagger={0.006}
          />
          <div className="founders__nav">
            <button
              type="button"
              className="founders__arrow"
              onClick={() => step(-1)}
              disabled={atStart}
              aria-label="Previous team member"
              aria-controls="founders-track"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 12H4m0 0 6-6m-6 6 6 6" />
              </svg>
            </button>
            <button
              type="button"
              className="founders__arrow"
              onClick={() => step(1)}
              disabled={atEnd}
              aria-label="Next team member"
              aria-controls="founders-track"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h16m0 0-6-6m6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>

        <ul ref={trackRef} id="founders-track" className="founders__track" aria-label="Founders">
          {FOUNDERS.map((f, i) => (
            <Reveal as="li" key={f.name} className="founder reveal--up" delay={0.1 + i * 0.12}>
              <div className="founder__photo">
                <Image
                  src={f.image}
                  alt={f.alt}
                  fill
                  sizes="(width < 768px) 80vw, (width < 1024px) 45vw, 34vw"
                  quality={90}
                  style={{ objectPosition: f.position }}
                />
              </div>
              <h3 className="founder__name">{f.name}</h3>
              <p className="founder__role">{f.role}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
