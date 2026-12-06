import Image from "next/image";
import type { CSSProperties } from "react";
import { BlurText } from "./BlurText";
import { StickyGallery } from "./StickyGallery";

type Audience = { label: string; image: string; alt: string; position?: string };

/*
 * STAND-IN photos (the design's images aren't in /public/assets yet).
 * Swap `image` / `alt` for the real ones when they're added.
 */
const AUDIENCES: Audience[] = [
  {
    label: "Individuals living with limb loss or limb differences",
    image: "/assets/stories/photo-2.jpg",
    alt: "A patient with a prosthetic leg standing beside a Dynalimb clinician",
    position: "center 40%",
  },
  {
    label: "Orthopaedic and rehabilitation patients",
    image: "/assets/about-child.webp",
    alt: "A clinician fitting a support harness on a young girl",
  },
  {
    label: "Hospitals and healthcare institutions",
    image: "/assets/footer-team.webp",
    alt: "Two healthcare professionals standing back to back",
    position: "center 25%",
  },
  {
    label: "NGOs and humanitarian organisations",
    image: "/assets/stories/photo-4.jpg",
    alt: "Visiting partners with the Dynalimb team, holding 3D-printed devices",
  },
  {
    label: "Corporate social responsibility (CSR) programmes",
    image: "/assets/christmas/childrenGive3-hd.png",
    alt: "A smiling young girl",
    position: "center 30%",
  },
  {
    label: "Government agencies and public health initiatives",
    image: "/assets/stories/photo-1.jpg",
    alt: "Patients and families with the Dynalimb team at the clinic",
  },
];

/**
 * Services page: who we serve. The section pins while the page scrolls
 * through --pin-distance; each card slides up from below and lands on the
 * stack, leaving a sliver of every earlier card peeking out above it.
 * All motion is CSS, driven by StickyGallery's --p (0 → 1).
 */
export function WhoWeServe() {
  return (
    <section className="serve" id="who-we-serve" aria-labelledby="serve-title">
      <StickyGallery className="sticky-gallery--serve" align="top">
        <div className="container serve__inner">
          <header className="serve__head">
            <BlurText as="p" className="serve__eyebrow" text="Who we serve" stagger={0.02} />
            <h2 id="serve-title" className="serve__title">
              <BlurText className="serve__title-line" text="Care for everyone who" delay={0.1} />{" "}
              <BlurText className="serve__title-line" text="needs it" delay={0.3} />
            </h2>
          </header>

          <ul className="serve__stack" style={{ "--n": AUDIENCES.length } as CSSProperties}>
            {AUDIENCES.map((a, i) => (
              <li key={a.label} className="serve-card" style={{ "--i": i } as CSSProperties}>
                <div className="serve-card__media">
                  <Image
                    src={a.image}
                    alt={a.alt}
                    fill
                    sizes="(width < 768px) 84vw, 26rem"
                    quality={90}
                    style={a.position ? { objectPosition: a.position } : undefined}
                  />
                </div>
                <p className="serve-card__label">{a.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </StickyGallery>
    </section>
  );
}
