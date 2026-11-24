import Image from "next/image";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";

type Logo = {
  name: string;
  src: string;
  width: number;
  height: number;
  /** Display height — cards: % of the card's height; marquee: px. */
  size: number;
};

// Processed copies live in /public/assets/partners (trimmed + resized).
const FEATURED: Logo[] = [
  { name: "Hello Tomorrow", src: "/assets/partners/hello-tomorrow.svg", width: 325, height: 100, size: 31 },
  { name: "Super Parents Foundation", src: "/assets/partners/super-parents.png", width: 411, height: 381, size: 60 },
  { name: "Florida Association of Orthotists & Prosthetists", src: "/assets/partners/faop.png", width: 662, height: 287, size: 37 },
  { name: "UT Southwestern Medical Center", src: "/assets/partners/utsw.png", width: 1200, height: 240, size: 25 },
];

const COLLABORATIONS: Logo[] = [
  { name: "The IREDE Foundation", src: "/assets/partners/irede.png", width: 833, height: 177, size: 34 },
  { name: "Federal Medical Centre Asaba", src: "/assets/partners/fmc-asaba.svg", width: 307, height: 97, size: 56 },
  { name: "Lagos University Teaching Hospital", src: "/assets/partners/luth.png", width: 1000, height: 281, size: 52 },
  { name: "National Orthopaedic Hospital, Igbobi", src: "/assets/partners/nohil.png", width: 513, height: 311, size: 56 },
  { name: "KIRI Engine", src: "/assets/partners/kiri-engine.png", width: 900, height: 211, size: 44 },
  { name: "Onshape", src: "/assets/partners/onshape.png", width: 900, height: 201, size: 34 },
  { name: "Mediloan", src: "/assets/partners/mediloan.svg", width: 165, height: 29, size: 26 },
];

const isSvg = (src: string) => src.endsWith(".svg");

export function Partners() {
  return (
    <section className="partners" id="partners" aria-labelledby="partners-title">
      <div className="container">
        <header className="partners__head">
          <BlurText as="p" className="partners__eyebrow" text="Our partners" stagger={0.02} />
          <h2 id="partners-title" className="partners__title">
            <BlurText className="partners__title-line" text="We work with those who" delay={0.1} />{" "}
            <BlurText className="partners__title-line" text="share our mission" delay={0.3} />
          </h2>
          <BlurText
            as="p"
            className="partners__intro"
            text="Innovators, hospitals and organisations committed to expanding access to mobility."
            delay={0.45}
            stagger={0.008}
          />
        </header>

        <ul className="partners__grid">
          {FEATURED.map((logo, i) => (
            <Reveal as="li" key={logo.name} className="partner-card reveal--up" delay={i * 0.12}>
              <Image
                src={logo.src}
                alt={logo.name}
                width={logo.width}
                height={logo.height}
                unoptimized={isSvg(logo.src)}
                quality={90}
                sizes="(width < 768px) 40vw, 300px"
                className="partner-card__logo"
                style={{ height: `${logo.size}%` }}
              />
            </Reveal>
          ))}
        </ul>

        <div className="partners__collab">
          <BlurText as="p" className="partners__collab-label" text="Selected collaborations" />
          <div className="partners__marquee" aria-label="Selected collaborations">
            <ul className="partners__track">
              {/* Two identical sets for a seamless loop; the copy is hidden from assistive tech */}
              {[0, 1].map((set) =>
                COLLABORATIONS.map((logo) => (
                  <li key={`${set}-${logo.name}`} aria-hidden={set === 1 || undefined}>
                    <Image
                      src={logo.src}
                      alt={set === 1 ? "" : logo.name}
                      width={logo.width}
                      height={logo.height}
                      unoptimized={isSvg(logo.src)}
                      quality={90}
                      sizes="240px"
                      loading="eager"
                      className="partners__logo"
                      style={{ height: logo.size }}
                    />
                  </li>
                )),
              )}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
