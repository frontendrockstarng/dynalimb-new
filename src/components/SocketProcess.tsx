"use client";

import { useEffect, useRef, useState } from "react";
import { BlurText } from "./BlurText";
import type { SocketScene } from "./process/socketScene";

const STEPS = [
  {
    title: "Scan",
    body: "Scanned on a phone, in minutes. No plaster casts. The scan goes straight into DynaX, where it is cleaned up and prepared.",
  },
  {
    title: "Design in DynaX",
    body: "Trimlines, fit adjustments and wall thickness are set digitally, then the socket is connected to standard prosthetic components.",
  },
  {
    title: "Print",
    body: "3D printed locally, layer by layer, ready for fitting.",
  },
  {
    title: "Walk",
    body: "Joined to a pylon and the Donde Foot, the finished leg is fitted, aligned and ready to walk.",
  },
] as const;

/**
 * "From scan to step". Steps scroll on the left; a sticky 3D canvas on the
 * right reveals the real DynaX socket one act per step. Progress (0 → 1) is
 * how far the step list has passed a line just below the middle of the screen.
 */
export function SocketProcess() {
  const stepsRef = useRef<HTMLOListElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<SocketScene | null>(null);
  const progressRef = useRef(0);
  const [active, setActive] = useState(0);

  // Load three.js and the models only on the client, only for this section.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;

    import("./process/socketScene")
      .then(({ createSocketScene }) => {
        const small = window.matchMedia("(width < 768px)").matches;
        return createSocketScene(canvas, {
          particleCount: small ? 5000 : 10000,
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
      })
      .then((scene) => {
        if (cancelled) {
          scene.dispose();
          return;
        }
        sceneRef.current = scene;
        scene.setProgress(progressRef.current);
      })
      .catch(() => {
        // WebGL or the model unavailable — the steps still read fine on their own.
        canvas.style.display = "none";
      });

    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Scroll progress through the step list
  useEffect(() => {
    const list = stepsRef.current;
    if (!list) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      // Per-row progress: step i owns p ∈ [i/N, (i+1)/N) whatever its height,
      // so each 3D act lines up with its own text on every screen size.
      const vh = window.innerHeight;
      // Side-by-side: a line just below mid-screen. Stacked (canvas pinned on
      // top): a line low in the strip left visible under the canvas, so each
      // step's text stays on screen while its act plays.
      const vis = visualRef.current?.getBoundingClientRect();
      const lr = list.getBoundingClientRect();
      const stacked = !!vis && vis.left < lr.right - 1 && vis.right > lr.left + 1;
      const line = stacked && vis ? vis.bottom + (vh - vis.bottom) * 0.85 : vh * 0.62;
      const rows = list.children;
      let i = 0;
      while (i < rows.length - 1 && rows[i + 1].getBoundingClientRect().top <= line) i++;
      const r = rows[i].getBoundingClientRect();
      const local = Math.min(1, Math.max(0, (line - r.top) / r.height));
      const p = (i + local) / rows.length;
      progressRef.current = p;
      sceneRef.current?.setProgress(p);
      setActive((prev) => (prev === i ? prev : i));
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
    <section className="process" id="process" aria-labelledby="process-title">
      <div className="container">
        <header className="process__head">
          <BlurText as="p" className="process__eyebrow" text="From scan to step" stagger={0.02} />
          <h2 id="process-title" className="process__title">
            <span className="process__title-line">
              <BlurText text="How a" delay={0.1} />{" "}
              <BlurText className="process__accent" text="Dynalimb" delay={0.2} />
            </span>{" "}
            <BlurText className="process__title-line" text="socket is made" delay={0.35} />
          </h2>
        </header>

        <div className="process__body">
          <div ref={visualRef} className="process__visual">
            <canvas
              ref={canvasRef}
              className="process__canvas"
              role="img"
              aria-label={`3D Dynalimb socket, currently showing the ${STEPS[active].title.toLowerCase()} stage`}
            />
          </div>

          <ol ref={stepsRef} className="process__steps">
            {STEPS.map((step, i) => (
              <li key={step.title} className={`process__step${i === active ? " is-active" : ""}`}>
                <span className="process__num">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="process__step-title">{step.title}</h3>
                <p className="process__text">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
