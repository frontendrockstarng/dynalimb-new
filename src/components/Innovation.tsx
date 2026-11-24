"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { BlurText } from "./BlurText";
import { StickyGallery } from "./StickyGallery";
import type { DondeScene } from "./innovation/dondeScene";

const COLORS = [
  { name: "Charcoal", hex: "#3a3b3f" },
  { name: "Red", hex: "#d93025" },
  { name: "Yellow", hex: "#e3c21a" },
  { name: "Magenta", hex: "#d935d6" },
  { name: "Ivory", hex: "#ece3cf" },
  { name: "Blue", hex: "#4d68ef" },
];
const DEFAULT_COLOR = 4; // Ivory

const COPY =
  "We bring together clinical expertise, digital innovation and advanced manufacturing to deliver better prosthetic and orthotic care.";

const TABS = ["Donde foot", "Macy foot"] as const;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function Innovation() {
  const [active, setActive] = useState(0);
  const [color, setColor] = useState(DEFAULT_COLOR);
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<DondeScene | null>(null);
  const activeRef = useRef(0);

  // Lazy-load the 3D scene
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    import("./innovation/dondeScene")
      .then(({ createDondeScene }) => {
        if (cancelled) return;
        sceneRef.current = createDondeScene(canvas, {
          color: COLORS[DEFAULT_COLOR].hex,
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
        sceneRef.current.setActive(activeRef.current === 0);
      })
      .catch(() => {
        canvas.style.display = "none";
      });
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  // ---- Scene switching -------------------------------------------------
  // Scroll scrubs the crossfade (--s). A tab click switches the scene in
  // place (no page scroll) by setting an override; the override is released
  // once scrolling catches up with it or the user scrolls back the other way,
  // so scroll and tabs never fight each other.
  const progressRef = useRef(0);
  const scrollSRef = useRef(0);
  const overrideRef = useRef<{ scene: number; anchor: number } | null>(null);
  const shownRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef(0);

  const show = useCallback((scene: number) => {
    if (scene !== activeRef.current) {
      activeRef.current = scene;
      setActive(scene);
    }
  }, []);

  // Eases the displayed crossfade toward its target
  const animate = useCallback(() => {
    const card = cardRef.current;
    if (!card || rafRef.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const target = targetRef.current;
      let shown = reduced ? target : shownRef.current + (target - shownRef.current) * (1 - Math.exp(-dt * 11));
      if (Math.abs(target - shown) < 0.002) shown = target;
      shownRef.current = shown;
      card.style.setProperty("--s", shown.toFixed(3));
      rafRef.current = shown === target ? 0 : requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(
    () => () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    },
    [],
  );

  const onProgress = useCallback(
    (p: number) => {
      progressRef.current = p;
      const s = clamp01((p - 0.42) / 0.16);
      const scrollS = s * s * (3 - 2 * s);
      scrollSRef.current = scrollS;

      const o = overrideRef.current;
      if (o) {
        const caughtUp = o.scene === 1 ? scrollS >= 1 : scrollS <= 0;
        const scrolledAway = o.scene === 1 ? p < o.anchor - 0.04 : p > o.anchor + 0.04;
        if (caughtUp || scrolledAway) overrideRef.current = null;
      }

      const cur = overrideRef.current;
      targetRef.current = cur ? cur.scene : scrollS;
      show(cur ? cur.scene : p >= 0.5 ? 1 : 0);
      animate();
    },
    [animate, show],
  );

  // Play the video only while its scene is showing; pause 3D while hidden
  useEffect(() => {
    sceneRef.current?.setActive(active === 0);
    const v = videoRef.current;
    if (!v) return;
    if (active === 1) v.play().catch(() => {});
    else v.pause();
  }, [active]);

  useEffect(() => {
    sceneRef.current?.setColor(COLORS[color].hex);
  }, [color]);

  // Clicking a tab switches the scene in place — the page doesn't scroll
  const goTo = (i: number) => {
    const scrollScene = scrollSRef.current;
    overrideRef.current = scrollScene === i ? null : { scene: i, anchor: progressRef.current };
    targetRef.current = overrideRef.current ? i : scrollScene;
    show(i);
    animate();
  };

  // "Drag to move" tooltip follows the cursor over the 3D canvas
  const moveTip = (e: React.PointerEvent) => {
    const tip = tipRef.current;
    if (!tip || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    tip.style.transform = `translate(${e.clientX - r.left + 16}px, ${e.clientY - r.top + 16}px)`;
  };

  return (
    <section className="innovation" id="innovation" aria-labelledby="innovation-title">
      <StickyGallery className="sticky-gallery--innovation" onProgress={onProgress}>
        <div className="container innovation__inner">
          <div className="innovation__tabs" role="tablist" aria-label="Products">
            {TABS.map((label, i) => (
              <button
                key={label}
                type="button"
                role="tab"
                id={`innovation-tab-${i}`}
                aria-selected={active === i}
                aria-controls="innovation-panel"
                className="innovation__tab"
                onClick={() => goTo(i)}
              >
                {label}
              </button>
            ))}
            <span className="innovation__tab-indicator" style={{ "--i": active } as CSSProperties} />
          </div>

          <div
            ref={cardRef}
            className="innovation__card"
            data-scene={active}
            style={{ "--s": 0 } as CSSProperties}
          >
            <div
              className="innovation__scene"
              id="innovation-panel"
              role="tabpanel"
              aria-labelledby={`innovation-tab-${active}`}
            >
              <div className="innovation__text">
                <BlurText as="p" className="innovation__eyebrow" text="Innovation" stagger={0.03} />
                <h2 id="innovation-title" className="innovation__title">
                  <BlurText text="Meet the" delay={0.1} />{" "}
                  {/* Both names share one slot and crossfade with the scene */}
                  <span className="innovation__names">
                    <span className="innovation__name innovation__name--donde" aria-hidden={active !== 0}>
                      <BlurText text="Donde" delay={0.25} />
                    </span>
                    <span className="innovation__name innovation__name--macy" aria-hidden={active !== 1}>
                      Macy
                    </span>
                  </span>{" "}
                  <BlurText text="foot" delay={0.35} />
                </h2>
                <BlurText as="p" className="innovation__copy" text={COPY} delay={0.4} stagger={0.006} />

                {/* Colour swatches only apply to the 3D Donde foot — they fold away for Macy */}
                <div className="innovation__swatch-wrap" aria-hidden={active !== 0}>
                  <div className="innovation__swatches" role="radiogroup" aria-label="Foot colour">
                    {COLORS.map((c, i) => (
                      <button
                        key={c.name}
                        type="button"
                        role="radio"
                        aria-checked={color === i}
                        aria-label={c.name}
                        title={c.name}
                        className="innovation__swatch"
                        style={{ "--swatch": c.hex } as CSSProperties}
                        onClick={() => setColor(i)}
                        tabIndex={active === 0 ? undefined : -1}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Same slot: the 3D Donde canvas swaps for the Macy video */}
              <div className="innovation__visual">
                <div className="innovation__stage" onPointerMove={moveTip} aria-hidden={active !== 0}>
                  <canvas
                    ref={canvasRef}
                    className="innovation__canvas"
                    role="img"
                    aria-label={`3D model of the Donde foot in ${COLORS[color].name.toLowerCase()}. Drag to turn it.`}
                  />
                  <div ref={tipRef} className="innovation__tip" aria-hidden="true">
                    <svg viewBox="0 0 16 16">
                      <path
                        d="M4 8h8M4 8l2-2M4 8l2 2M12 8l-2-2M12 8l-2 2"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        fill="none"
                      />
                    </svg>
                    Drag to move
                  </div>
                </div>

                <div className="innovation__media" aria-hidden={active !== 1}>
                  <video
                    ref={videoRef}
                    src="/assets/innovation/macy-foot.mp4"
                    poster="/assets/innovation/macy-foot-poster.jpg"
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-label="The Macy foot: water resistant, available in different colours"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </StickyGallery>
    </section>
  );
}
