"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { BlurText } from "./BlurText";

type Slide = { image: string; alt: string; position?: string };

const SLIDES: Slide[] = [
  { image: "/assets/about-fitting.webp", alt: "A clinician kneeling beside a patient trying a new prosthetic leg" },
  { image: "/assets/workshop-brace.webp", alt: "A Dynalimb technician assembling a custom leg brace", position: "center 45%" },
  { image: "/assets/about-child.webp", alt: "A clinician fitting a support harness on a young girl" },
  { image: "/assets/expo-booth.webp", alt: "A table of 3D-printed prosthetic and orthotic devices beside a 3D printer", position: "center 66%" },
  { image: "/assets/service-rehab.webp", alt: "A physiotherapist stretching a patient’s prosthetic leg", position: "center 30%" },
  { image: "/assets/therapay.webp", alt: "A person tying the shoe on their prosthetic leg" },
  { image: "/assets/about-taping.webp", alt: "A therapist applying kinesiology tape to a patient’s back" },
];

const INTERVAL = 4500;

/** Shortest signed distance from `active` to `i` around a loop of length n. */
function offset(i: number, active: number, n: number) {
  let d = (((i - active) % n) + n) % n;
  if (d > n / 2) d -= n;
  return d;
}

/**
 * TheraPay page: "What it can cover". A looping carousel inside a white
 * panel — the active photo is centred, its neighbours peek in at the panel
 * edges. Auto-advances (paused on hover/focus, off-screen, or with reduced
 * motion); swipe or click a side photo to move.
 */
export function CoverCarousel() {
  const n = SLIDES.length;
  // `prev` lets each slide know where it came from, so a slide wrapping from
  // one end to the other jumps instead of sweeping across the panel.
  const [{ active, prev }, setState] = useState({ active: 0, prev: 0 });
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const dragX = useRef<number | null>(null);

  const go = useCallback(
    (dir: 1 | -1) => setState((s) => ({ prev: s.active, active: (s.active + dir + n) % n })),
    [n],
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible) return;
    // No autoplay with reduced motion; swipe, side photos and dots still work
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => go(1), INTERVAL);
    return () => window.clearTimeout(t);
  }, [active, paused, visible, go]);

  return (
    <section className="cover" id="what-it-covers" aria-labelledby="cover-title">
      <div className="container">
        <header className="cover__head">
          <BlurText as="p" className="cover__eyebrow" text="What it can cover" stagger={0.02} />
          <h2 id="cover-title" className="cover__title">
            <BlurText className="cover__title-line" text="Devices, fitting," delay={0.1} />{" "}
            <BlurText className="cover__title-line" text="rehabilitation and follow-up" delay={0.3} />
          </h2>
        </header>

        <div
          ref={rootRef}
          className="cover__panel"
          role="region"
          aria-roledescription="carousel"
          aria-label="What TheraPay can cover"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onPointerDown={(e) => {
            dragX.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (dragX.current === null) return;
            const dx = e.clientX - dragX.current;
            dragX.current = null;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          }}
          onPointerCancel={() => {
            dragX.current = null;
          }}
        >
          <ul className="cover__track">
            {SLIDES.map((s, i) => {
              const d = offset(i, active, n);
              const wrapped = Math.abs(d - offset(i, prev, n)) > 1;
              const side = d === -1 || d === 1;
              return (
                <li
                  key={s.image}
                  className={`cover__slide${d === 0 ? " is-active" : ""}`}
                  style={{ "--d": d, transition: wrapped ? "none" : undefined } as CSSProperties}
                  aria-hidden={d !== 0}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${n}`}
                >
                  <Image
                    src={s.image}
                    alt={s.alt}
                    fill
                    sizes="(width < 768px) 80vw, 62vw"
                    quality={85}
                    draggable={false}
                    style={s.position ? { objectPosition: s.position } : undefined}
                  />
                  {side && (
                    <button
                      type="button"
                      className="cover__peek"
                      tabIndex={-1}
                      aria-hidden="true"
                      onClick={() => go(d as 1 | -1)}
                    />
                  )}
                </li>
              );
            })}
          </ul>

          {/* Keyboard / screen-reader controls; visually tucked into the panel's bottom margin */}
          <div className="cover__dots">
            {SLIDES.map((s, i) => (
              <button
                key={s.image}
                type="button"
                className="cover__dot"
                aria-label={`Show photo ${i + 1} of ${n}`}
                aria-current={i === active || undefined}
                onClick={() => setState((st) => ({ prev: st.active, active: i }))}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
