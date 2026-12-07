"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import { openGive } from "@/lib/campaign";
import { StickyGallery } from "./StickyGallery";

/**
 * Christmas campaign — pinned while you scroll:
 *   1. three photo cards rise in, stacked in the centre
 *   2. they straighten and spread out towards the corners
 *   3. the campaign text and buttons blur in where the stack was
 *
 * Photos live in
 * /public/assets/christmas/ (childrenGive1–3.png, 464×573; the -hd copies are
 * 2× sharpened enlargements used on screen).
 */
const CARDS = [
  {
    src: "/assets/christmas/childrenGive1-hd.png",
    alt: "A young girl covering her face with her hands and smiling",
    // Stacked: offset in card widths/heights. Spread: fraction of the stage.
    stack: { x: -0.38, y: -0.06, r: -5 },
    spread: { x: -0.3, y: 0.37 },
    z: 1,
  },
  {
    src: "/assets/christmas/childrenGive2-hd.png",
    alt: "A boy sitting on a bench outdoors",
    stack: { x: 0.6, y: -0.36, r: 4 },
    spread: { x: 0.29, y: -0.36 },
    z: 0,
  },
  {
    src: "/assets/christmas/childrenGive3-hd.png",
    alt: "A smiling young girl looking up at the camera",
    stack: { x: 0.2, y: 0.44, r: -2 },
    spread: { x: 0.25, y: 0.4 },
    z: 2,
  },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function Donate() {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const textRefs = useRef<(HTMLElement | null)[]>([]);
  const contentRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const sizeRef = useRef({ cw: 1, ch: 1 });
  // Where each card ends up (px from the stage centre) and its final scale
  const targetsRef = useRef(CARDS.map(() => ({ x: 0, y: 0, k: 1 })));

  const render = useCallback((p: number) => {
    const { cw, ch } = sizeRef.current;

    // Phase 2: rearrange (shared by all cards)
    const move = easeInOut(clamp01((p - 0.28) / 0.4));

    CARDS.forEach((card, i) => {
      const el = cardRefs.current[i];
      if (!el) return;
      // Phase 1: each card rises in, one after another
      const appear = easeOut(clamp01((p - i * 0.06) / 0.14));
      const target = targetsRef.current[i];
      const x = lerp(card.stack.x * cw, target.x, move);
      const y = lerp(card.stack.y * ch + (1 - appear) * 80, target.y, move);
      const r = lerp(card.stack.r, 0, move);
      const s = lerp(0.88, 1, appear) * lerp(1, target.k, move);
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(3)})`;
      el.style.opacity = appear.toFixed(3);
    });

    // Phase 3: text, line by line
    let last = 0;
    textRefs.current.forEach((el, k) => {
      if (!el) return;
      const t = easeOut(clamp01((p - 0.5 - k * 0.05) / 0.16));
      el.style.setProperty("--tp", t.toFixed(3));
      last = t;
    });
    if (contentRef.current) contentRef.current.dataset.ready = last > 0.6 ? "true" : "false";
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    // Text lines reveal in document order
    textRefs.current = Array.from(stage.querySelectorAll<HTMLElement>(".donate__reveal"));
    const textBlock = stage.querySelector<HTMLElement>(".donate__text");
    const measure = () => {
      const card = cardRefs.current[0];
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const cw = card?.offsetWidth ?? 1;
      const ch = card?.offsetHeight ?? 1;
      sizeRef.current = { cw, ch };

      // Size of the text block's actual content (not its max-width box)
      let tw = 0;
      textRefs.current.forEach((el) => {
        if (!el) return;
        const range = document.createRange();
        range.selectNodeContents(el);
        tw = Math.max(tw, range.getBoundingClientRect().width);
      });
      const th = textBlock?.offsetHeight ?? 0;

      // Fit the spread-out cards fully inside the pinned frame, clear of the
      // text: beside it on wide screens, above/below it on narrow ones
      // (shrinking the cards a little if that's the only way they fit).
      const pad = 20;
      const gap = 28;
      targetsRef.current = CARDS.map((c) => {
        const sx = Math.sign(c.spread.x);
        const sy = Math.sign(c.spread.y);
        const maxX = W / 2 - cw / 2 - pad;
        const maxY = H / 2 - ch / 2 - pad;
        const needX = tw / 2 + gap + cw / 2;
        if (needX <= maxX) {
          return {
            x: sx * Math.min(Math.max(Math.abs(c.spread.x) * W, needX), maxX),
            y: sy * Math.min(Math.abs(c.spread.y) * H, maxY),
            k: 1,
          };
        }
        const needY = th / 2 + gap + ch / 2;
        if (needY <= maxY) {
          return {
            x: sx * Math.min(Math.abs(c.spread.x) * W, maxX),
            y: sy * Math.min(Math.max(Math.abs(c.spread.y) * H, needY), maxY),
            k: 1,
          };
        }
        const k = Math.max(0.5, Math.min(1, (H / 2 - pad - th / 2 - gap) / ch));
        return {
          x: sx * Math.min(Math.abs(c.spread.x) * W, W / 2 - (cw * k) / 2 - pad),
          y: sy * (H / 2 - pad - (ch * k) / 2),
          k,
        };
      });
      render(progressRef.current);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    if (textBlock) ro.observe(textBlock);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      progressRef.current = 1;
      render(1);
    }
    return () => ro.disconnect();
  }, [render]);

  const onProgress = useCallback(
    (p: number) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      progressRef.current = p;
      render(p);
    },
    [render],
  );

  return (
    <section className="donate" id="donate" aria-labelledby="donate-title">
      <StickyGallery className="sticky-gallery--donate" onProgress={onProgress}>
        <div ref={stageRef} className="donate__stage">
          <div ref={contentRef} className="donate__content" data-ready="false">
            <div className="donate__text">
              <p className="donate__eyebrow donate__reveal">
                The Christmas campaign
              </p>
              <h2 id="donate-title" className="donate__title">
                <span className="donate__reveal donate__title-line">
                  10 Children, 10 prosthetic limbs
                </span>{" "}
                <span className="donate__reveal donate__title-line">
                  10 New possibilities
                </span>
              </h2>
              <p className="donate__copy donate__reveal">
                This Christmas, help us make mobility possible for 10 children.
              </p>
              <div className="donate__ctas donate__reveal">
                <button type="button" className="btn btn--primary" onClick={openGive} aria-haspopup="dialog">
                  Donate now
                </button>
                <Link href="/donate" className="btn btn--outline-dark">
                  Learn more
                </Link>
              </div>
            </div>
          </div>

          {CARDS.map((card, i) => (
            <figure
              key={card.src}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="donate__card"
              style={{ zIndex: 2 + card.z } as CSSProperties}
            >
              <Image
                src={card.src}
                alt={card.alt}
                fill
                quality={90}
                sizes="(width < 768px) 40vw, 300px"
              />
            </figure>
          ))}
        </div>
      </StickyGallery>
    </section>
  );
}
