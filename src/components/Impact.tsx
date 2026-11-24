"use client";

import { useCallback, useEffect, useRef } from "react";
import { BlurText } from "./BlurText";
import { CountUp } from "./CountUp";
import { Reveal } from "./Reveal";
import { StickyGallery } from "./StickyGallery";
import type { LegScene } from "./prosthesis/legScene";

type Stat = {
  to: number;
  from?: number;
  prefix?: string;
  suffix?: string;
  format?: "comma" | "plain";
  label: string;
  align?: "start" | "end";
};

const LEFT: Stat[] = [
  { to: 1000, suffix: "+", label: "People served" },
  {
    to: 2025,
    from: 2000,
    format: "plain",
    label: "First transtibial sockets fitted through the DynaX workflow",
    align: "end",
  },
];

const RIGHT: Stat[] = [
  { to: 70, suffix: "+", label: "DynaX testers and community members" },
  { to: 100, prefix: "Top ", label: "NSIA Innovators", align: "end" },
];

function StatBlock({ stat, delay }: { stat: Stat; delay: number }) {
  return (
    <Reveal className={`impact__stat${stat.align === "end" ? " impact__stat--end" : ""}`} delay={delay}>
      <CountUp
        className="impact__number"
        to={stat.to}
        from={stat.from}
        prefix={stat.prefix}
        suffix={stat.suffix}
        format={stat.format}
        delay={delay * 0.5}
      />
      <BlurText as="p" className="impact__label" text={stat.label} delay={delay + 0.2} />
    </Reveal>
  );
}

export function Impact() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<LegScene | null>(null);
  const progressRef = useRef(0);

  // Load three.js only on the client, and only for this section.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;

    import("./prosthesis/legScene")
      .then(({ createLegScene }) => {
        if (cancelled) return;
        const small = window.matchMedia("(width < 768px)").matches;
        sceneRef.current = createLegScene(canvas, {
          particleCount: small ? 6000 : 12000,
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
        sceneRef.current.setProgress(progressRef.current);
      })
      .catch(() => {
        // WebGL unavailable — the card's gradient background remains.
        canvas.style.display = "none";
      });

    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  const onProgress = useCallback((p: number) => {
    progressRef.current = p;
    sceneRef.current?.setProgress(p);
  }, []);

  return (
    <section className="impact" id="impact" aria-labelledby="impact-title">
      <StickyGallery className="sticky-gallery--impact" onProgress={onProgress}>
        <div className="container impact__inner">
          <header className="impact__head">
            <BlurText as="p" className="impact__eyebrow" text="Our impact" stagger={0.02} />
            <BlurText
              as="h2"
              id="impact-title"
              className="impact__title"
              text="Our impact in numbers"
              delay={0.15}
            />
          </header>

          <div className="impact__stage">
            <div className="impact__col impact__col--left">
              {LEFT.map((s, i) => (
                <StatBlock key={s.label} stat={s} delay={0.2 + i * 0.25} />
              ))}
            </div>

            <Reveal className="impact__visual" delay={0.1}>
              <canvas
                ref={canvasRef}
                className="impact__canvas"
                role="img"
                aria-label="A 3D prosthetic leg with the Dynalimb Macy foot assembling from particles"
              />
            </Reveal>

            <div className="impact__col impact__col--right">
              {RIGHT.map((s, i) => (
                <StatBlock key={s.label} stat={s} delay={0.35 + i * 0.25} />
              ))}
            </div>
          </div>
        </div>
      </StickyGallery>
    </section>
  );
}
