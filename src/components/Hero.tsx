import Image from "next/image";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";

/**
 * Everything here is above the fold, so it uses `instant`: the animations are
 * pure CSS and start on first paint instead of waiting for JavaScript.
 * Delays are kept short so the whole hero settles in about a second.
 */
export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <Image
        src="/assets/hero-runner.jpg"
        alt=""
        fill
        priority
        fetchPriority="high"
        sizes="100vw"
        className="hero__image"
      />
      <div className="hero__overlay" aria-hidden="true" />

      <div className="container hero__inner">
        <div className="hero__top">
          <BlurText
            as="p"
            className="hero__eyebrow"
            text="3D-designed prosthetics and orthotics, made in Nigeria"
            stagger={0.006}
            instant
          />
          <BlurText
            as="h1"
            id="hero-title"
            className="hero__title"
            text="Move with more comfort, confidence and independence."
            delay={0.1}
            stagger={0.012}
            instant
          />
        </div>

        <div className="hero__bottom">
          <BlurText
            as="p"
            className="hero__copy"
            text="Assessment, 3D design, fitting and rehabilitation, all in one place and closer to home."
            delay={0.3}
            stagger={0.006}
            instant
          />
          <div className="hero__ctas">
            <Reveal as="a" href="#services" className="btn btn--primary btn--lg" delay={0.4} instant>
              <BlurText text="I need your services" delay={0.5} stagger={0.01} instant />
            </Reveal>
            <Reveal as="a" href="#specialists" className="btn btn--outline-light btn--lg" delay={0.48} instant>
              <BlurText text="I’m a specialist" delay={0.58} stagger={0.01} instant />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
