"use client";

import Image from "next/image";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";
import { useSnapCarousel } from "./useSnapCarousel";

type Tool = {
  name: string;
  /** Domain or short category shown under the name */
  tag: string;
  body: string;
  image: string;
  alt: string;
  position?: string;
};

/*
 * STAND-IN photos — none of the design's images are in /public/assets yet.
 * Swap `image` / `alt` for the real ones (as .webp) when they're added.
 */
const TOOLS: Tool[] = [
  {
    name: "DynaX Web",
    tag: "dynax.app",
    body: "Mobile-first clinic platform: records, 3D review and team collaboration.",
    image: "/assets/dynaxHero.webp",
    alt: "A clinician reviewing a 3D device model on a desktop computer",
    position: "center 40%",
  },
  {
    name: "DynaX Studio",
    tag: "studio.dynax.app",
    body: "Desktop CAD for sockets, orthoses, covers and custom fabrication tools.",
    image: "/assets/service-3d.webp",
    alt: "A 3D printer producing a custom part",
  },
  {
    name: "DynaX AI",
    tag: "ai.dynax.app",
    body: "Conversational generative CAD for devices such as parametric insoles.",
    image: "/assets/service-digital.jpg",
    alt: "A typewriter page reading “Telehealth”",
    position: "center 55%",
  },
  {
    name: "DynaXcan",
    tag: "3D scanning",
    body: "Scanning on web and iOS, with TrueDepth and LiDAR capture.",
    image: "/assets/stories/photo-3.jpg",
    alt: "A patient holding up a prosthetic leg",
    position: "center 30%",
  },
  {
    name: "Spatial Agent",
    tag: "AI-guided design",
    body: "Socket design built on clinician-validated rules.",
    image: "/assets/about-fitting.webp",
    alt: "A clinician kneeling beside a patient trying a prosthetic leg",
    position: "center 35%",
  },
  {
    name: "TheraPay",
    tag: "Care financing",
    body: "Rehab credit that lowers the upfront cost of care.",
    image: "/assets/therapay.webp",
    alt: "A person tying the shoe on their prosthetic leg",
  },
];

/**
 * DynaX page: the product suite. Heading + arrows on top, a scroll-snap card
 * track below that bleeds off the right edge of the screen.
 */
export function DynaxSuite() {
  const { trackRef, atStart, atEnd, step } = useSnapCarousel();

  return (
    <section className="suite" id="suite" aria-labelledby="suite-title">
      <div className="container">
        <header className="suite__head">
          <div>
            <BlurText as="p" className="suite__eyebrow" text="The DynaX product suite" stagger={0.02} />
            <h2 id="suite-title" className="suite__title">
              <BlurText className="suite__title-line" text="Six tools. One digital" delay={0.1} />{" "}
              <BlurText className="suite__title-line" text="care stack" delay={0.3} />
            </h2>
          </div>

          <div className="suite__nav">
            <button
              type="button"
              className="suite__arrow"
              onClick={() => step(-1)}
              disabled={atStart}
              aria-label="Previous tool"
              aria-controls="suite-track"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 12H4m0 0 6-6m-6 6 6 6" />
              </svg>
            </button>
            <button
              type="button"
              className="suite__arrow"
              onClick={() => step(1)}
              disabled={atEnd}
              aria-label="Next tool"
              aria-controls="suite-track"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h16m0 0-6-6m6 6-6 6" />
              </svg>
            </button>
          </div>
        </header>

        <ul ref={trackRef} id="suite-track" className="suite__track" aria-label="DynaX tools">
          {TOOLS.map((t, i) => (
            <Reveal as="li" key={t.name} className="tool-card reveal--up" delay={0.1 + Math.min(i, 2) * 0.12}>
              <div className="tool-card__media">
                <div className="tool-card__shot">
                  <Image
                    src={t.image}
                    alt={t.alt}
                    fill
                    sizes="(width < 768px) 70vw, (width < 1024px) 38vw, 28vw"
                    quality={90}
                    style={t.position ? { objectPosition: t.position } : undefined}
                  />
                </div>
              </div>
              <div className="tool-card__body">
                <h3 className="tool-card__name">{t.name}</h3>
                <p className="tool-card__tag">{t.tag}</p>
                <p className="tool-card__text">{t.body}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
