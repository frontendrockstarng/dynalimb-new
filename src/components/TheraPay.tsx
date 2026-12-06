"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";

/** How much slower than the page the background moves (0 = fixed, 1 = normal). */
const PARALLAX = 0.3;

/**
 * Full-screen TheraPay section.
 * - Parallax: while the section scrolls up into view, its background lags
 *   behind the content.
 * - Curtain: the section is sticky, so the next section inside the same
 *   `.curtain` wrapper slides up over it. While it's being covered the scene
 *   recedes slightly and darkens.
 */
export function TheraPay() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const rect = section.getBoundingClientRect();

      // 0 when the section's top is at the bottom of the screen, 1 when pinned.
      const enter = Math.min(1, Math.max(0, 1 - rect.top / vh));
      section.style.setProperty(
        "--parallax-y",
        `${(enter * PARALLAX * section.offsetHeight).toFixed(1)}px`,
      );

      // 0 → 1 as the following section slides over this one.
      const next = section.nextElementSibling as HTMLElement | null;
      const cover = next
        ? Math.min(1, Math.max(0, 1 - next.getBoundingClientRect().top / vh))
        : 0;
      section.style.setProperty("--cover", cover.toFixed(3));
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

  return (
    <section ref={sectionRef} className="therapay" id="therapay" aria-labelledby="therapay-title">
      <div className="therapay__scene">
        <div className="therapay__bg" aria-hidden="true">
          <Image
            src="/assets/therapay.webp"
            alt=""
            fill
            sizes="100vw"
            style={{ objectPosition: "60% center" }}
          />
        </div>
        <div className="therapay__overlay" aria-hidden="true" />

        <div className="container therapay__content">
          <BlurText as="p" className="therapay__eyebrow" text="TheraPay" stagger={0.03} />
          <BlurText
            as="h2"
            id="therapay-title"
            className="therapay__title"
            text="Making quality care more accessible"
            delay={0.15}
            stagger={0.022}
          />
          <BlurText
            as="p"
            className="therapay__copy"
            text="TheraPay is our care-financing solution, designed to help you access prosthetic, orthotic and rehabilitation services without bearing the full cost upfront."
            delay={0.45}
            stagger={0.005}
          />
          <Reveal as="a" href="#therapay-more" className="btn btn--primary btn--lg" delay={0.7}>
            <BlurText text="Explore TheraPay" delay={0.9} stagger={0.015} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
