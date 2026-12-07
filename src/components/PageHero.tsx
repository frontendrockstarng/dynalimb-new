"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { openGive } from "@/lib/campaign";
import { openContact, type ContactPreset, type ContactTab } from "@/lib/contactOptions";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";

/** A hero button: either a link, or a button that opens the contact drawer. */
export type HeroAction = {
  label: string;
  variant?: "primary" | "outline";
} & (
  | { href: string; contact?: never; preset?: never; give?: never }
  /** `preset` prefills the form, e.g. { interest: "…" } */
  | { contact: ContactTab; preset?: ContactPreset; href?: never; give?: never }
  /** Opens the bank details modal (Christmas campaign) */
  | { give: true; href?: never; contact?: never; preset?: never }
);

type PageHeroProps = {
  /** Used for aria-labelledby, e.g. "about-hero-title" */
  id: string;
  eyebrow: string;
  title: string;
  copy: string;
  image: string;
  /** CSS object-position for the photo (default "60% center") */
  imagePosition?: string;
  /** Extra class on the section for per-page tweaks, e.g. "hero--services" */
  className?: string;
  /**
   * "split" (default): headline top-left, copy bottom-right.
   * "bottom": headline bottom-left, level with the copy (e.g. DynaX).
   */
  layout?: "split" | "bottom";
  /** Optional buttons under the copy */
  actions?: HeroAction[];
};

/**
 * Inner-page hero (About, Services, …). Shares the home hero's layout and
 * first-paint animations (`instant`, pure CSS), plus a scroll parallax: as
 * the hero scrolls away the photo drifts slower than the page and the copy
 * lifts and fades. Progress is written to `--hero-p` (0 → 1), used in CSS.
 */
export function PageHero({
  id,
  eyebrow,
  title,
  copy,
  image,
  imagePosition,
  className,
  layout = "split",
  actions,
}: PageHeroProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -rect.top / rect.height));
      el.style.setProperty("--hero-p", p.toFixed(4));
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
    <section
      ref={ref}
      className={["hero hero--page", layout === "bottom" && "hero--bottom", className].filter(Boolean).join(" ")}
      aria-labelledby={id}
    >
      <div className="hero__media" aria-hidden="true">
        <Image
          src={image}
          alt=""
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="hero__image"
          style={imagePosition ? { objectPosition: imagePosition } : undefined}
        />
      </div>
      <div className="hero__overlay" aria-hidden="true" />

      <div className="container hero__inner">
        <div className="hero__top">
          <BlurText as="p" className="hero__eyebrow" text={eyebrow} stagger={0.02} instant />
          <BlurText as="h1" id={id} className="hero__title" text={title} delay={0.1} stagger={0.012} instant />
        </div>

        <div className="hero__bottom">
          <BlurText as="p" className="hero__copy" text={copy} delay={0.3} stagger={0.006} instant />
          {actions?.length ? (
            <div className="hero__ctas">
              {actions.map((a, i) => {
                const cls = `btn ${a.variant === "outline" ? "btn--outline-light" : "btn--primary"} btn--lg`;
                const label = <BlurText text={a.label} delay={0.5 + i * 0.08} stagger={0.01} instant />;
                return a.href ? (
                  <Reveal
                    key={a.label}
                    as="a"
                    href={a.href}
                    className={cls}
                    delay={0.4 + i * 0.08}
                    instant
                    {...(/^https?:\/\//.test(a.href) && { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    {label}
                  </Reveal>
                ) : (
                  <Reveal
                    key={a.label}
                    as="button"
                    type="button"
                    className={cls}
                    onClick={() => (a.give ? openGive() : openContact(a.contact, a.preset))}
                    delay={0.4 + i * 0.08}
                    instant
                  >
                    {label}
                  </Reveal>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
