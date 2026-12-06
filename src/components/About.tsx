import Image from "next/image";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";
import { ScrollLines } from "./ScrollLines";
import { StickyGallery } from "./StickyGallery";

const IMAGES = [
  {
    src: "/assets/about-taping.webp",
    alt: "A clinician applying kinesiology tape to a patient's back",
    position: "40% center",
  },
  {
    src: "/assets/about-fitting.webp",
    alt: "A man with a prosthetic leg working with a physiotherapist",
    position: "center",
  },
  {
    src: "/assets/about-child.webp",
    alt: "A specialist fitting a harness on a young girl",
    position: "65% center",
  },
];

export function About() {
  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <div className="container about__head">
        <div>
          <BlurText as="p" className="about__eyebrow" text="Our story" stagger={0.02} />
          <h2 id="about-title" className="about__title">
            <BlurText className="about__title-line" text="Born from experience" delay={0.1} />
            <BlurText className="about__title-line" text="Driven by better care" delay={0.35} />
          </h2>
        </div>
        <BlurText
          as="p"
          className="about__intro"
          text="We had close personal connections with people living with limb loss. We saw the physical, emotional and financial strain on individuals and families: limited access to specialized care, high costs and long, slow processes."
          delay={0.3}
          stagger={0.004}
        />
      </div>

      <StickyGallery>
        <div className="container">
          <Reveal className="about__panel">
            <BlurText
              as="p"
              className="about__panel-text"
              text="That inspired us: a company using 3D technology, clinical expertise and local manufacturing to make prosthetic and orthotic care more accessible."
              delay={0.2}
              stagger={0.006}
            />
            <div className="about__media">
              {IMAGES.map((img, i) => (
                <Reveal
                  as="figure"
                  key={img.src}
                  className={`about__frame${i === 1 ? " about__frame--main" : ""}`}
                  delay={0.25 + i * 0.12}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="(width < 768px) 60vw, 50vw"
                    style={{ objectPosition: img.position }}
                  />
                </Reveal>
              ))}
            </div>
          </Reveal>
        </div>
      </StickyGallery>

      <div className="container about__foot">
        <ScrollLines
          as="p"
          className="about__statement"
          text="Today, we’re building better ways to design, produce and deliver mobility solutions across Africa."
        />
        <Reveal as="a" href="#about-more" className="btn btn--outline-dark about__cta">
          <BlurText text="See more" delay={0.2} stagger={0.02} />
        </Reveal>
      </div>
    </section>
  );
}
