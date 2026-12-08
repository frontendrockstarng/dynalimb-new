"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BlurText } from "./BlurText";
import { Reveal } from "./Reveal";

type Quote = { kind: "quote"; quote: string; name: string; role: string };
type Visual =
  | { kind: "image"; src: string; alt: string; position?: string }
  | { kind: "video"; src: string; poster: string; label: string };
type Story = (Quote & { tone: "charcoal" | "ink" }) | Visual;

/**
 * Written testimonials. Add more here — the carousel lays them out
 * automatically, repeating quotes to fill the text slots.
 */
const QUOTES: Quote[] = [
  {
    kind: "quote",
    quote: "“I climbed my own stairs again six weeks after surgery. We practiced on those exact stairs.”",
    name: "Daniel Okafor",
    role: "Patient, Lagos",
  },
  {
    kind: "quote",
    quote:
      "“I am fine. I am no longer walking with the Zimmer frame. I am now walking with the walking stick and sometimes I try to walk alone. Thank you for helping me.”",
    // TODO: add the patient's name (with their consent) when available
    name: "Dynalimb patient",
    role: "From Zimmer frame to walking stick",
  },
];

/** Photos and videos, in the order they should appear. */
const VISUALS: Visual[] = [
  {
    kind: "image",
    src: "/assets/stories/photo-2.jpg",
    alt: "A young man standing with his prosthetic leg beside a Dynalimb clinician",
  },
  {
    kind: "video",
    src: "/assets/stories/video-1.mp4",
    poster: "/assets/stories/video-1-poster.jpg",
    label: "Patient story",
  },
  {
    kind: "image",
    src: "/assets/stories/photo-3.jpg",
    alt: "A patient holding up his new prosthetic socket",
  },
  {
    kind: "video",
    src: "/assets/stories/video-2.mp4",
    poster: "/assets/stories/video-2-poster.jpg",
    label: "Patient story",
  },
  {
    kind: "image",
    src: "/assets/community-outreach.webp",
    alt: "The Dynalimb team at a community outreach with a wheelchair user and a man on a crutch",
  },
  {
    kind: "video",
    src: "/assets/stories/video-3.mp4",
    poster: "/assets/stories/video-3-poster.jpg",
    label: "Patient story",
  },
  {
    kind: "image",
    src: "/assets/stories/photo-4.jpg",
    alt: "The Dynalimb team with visiting partners holding prosthetic feet",
  },
  {
    kind: "image",
    src: "/assets/patient-leg-braces.webp",
    alt: "A young patient lying down wearing custom full-leg braces",
    position: "45% center",
  },
  {
    kind: "image",
    src: "/assets/stories/photo-1.jpg",
    alt: "A patient and his family with the Dynalimb team",
  },
];

/**
 * Rhythm: one text card, two visuals, two text cards, one visual — repeated.
 * Each run of the pattern uses 3 quotes and 3 visuals. The number of runs is
 * set by the visuals available (whole runs only, so the loop seam keeps the
 * rhythm) or by the quotes, whichever needs more.
 */
const PATTERN = ["text", "visual", "visual", "text", "text", "visual"] as const;

function arrange(quotes: Quote[], visuals: Visual[]): Story[] {
  const runs = Math.max(1, Math.ceil(quotes.length / 3), Math.floor(visuals.length / 3));
  const out: Story[] = [];
  let q = 0;
  let v = 0;
  for (let r = 0; r < runs; r++) {
    for (const slot of PATTERN) {
      if (slot === "text") {
        // Alternate the dark tones so neighbouring text cards differ
        out.push({ ...quotes[q % quotes.length], tone: q % 2 === 0 ? "charcoal" : "ink" });
        q++;
      } else {
        out.push(visuals[v % visuals.length]);
        v++;
      }
    }
  }
  return out;
}

const STORIES = arrange(QUOTES, VISUALS);

/** Auto-scroll speed in px per second. */
const SPEED_DESKTOP = 55;
const SPEED_MOBILE = 40;

function SoundIcon({ muted }: { muted: boolean }) {
  return muted ? (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2.5 6h2.2L8 3.2v9.6L4.7 10H2.5z" fill="currentColor" />
      <path d="m10.5 6 3 4m0-4-3 4" stroke="currentColor" strokeWidth="1.4" fill="none" />
    </svg>
  ) : (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2.5 6h2.2L8 3.2v9.6L4.7 10H2.5z" fill="currentColor" />
      <path
        d="M10.3 5.6a3.4 3.4 0 0 1 0 4.8M12 4a5.6 5.6 0 0 1 0 8"
        stroke="currentColor"
        strokeWidth="1.3"
        fill="none"
      />
    </svg>
  );
}

function VideoCard({
  story,
  hidden,
  onSound,
}: {
  story: Extract<Story, { kind: "video" }>;
  hidden: boolean;
  onSound: (video: HTMLVideoElement) => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  // Load and play only while on screen.
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const sync = () => setMuted(video.muted);
    video.addEventListener("volumechange", sync);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
          if (!video.muted) video.muted = true;
        }
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => {
      io.disconnect();
      video.removeEventListener("volumechange", sync);
    };
  }, []);

  return (
    <figure className="story-card story-card--media story-card--video">
      <video
        ref={ref}
        src={story.src}
        poster={story.poster}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden={hidden || undefined}
        aria-label={hidden ? undefined : story.label}
      />
      <figcaption className="story-card__badge">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M5 3.5v9l7-4.5z" fill="currentColor" />
        </svg>
        {story.label}
      </figcaption>
      <button
        type="button"
        className="story-card__sound"
        tabIndex={hidden ? -1 : undefined}
        aria-label={muted ? "Turn sound on" : "Turn sound off"}
        onClick={() => {
          const video = ref.current;
          if (!video) return;
          if (video.muted) onSound(video);
          video.muted = !video.muted;
          if (!video.muted) video.play().catch(() => {});
        }}
      >
        <SoundIcon muted={muted} />
      </button>
    </figure>
  );
}

function StoryCard({
  story,
  hidden,
  onSound,
}: {
  story: Story;
  hidden: boolean;
  onSound: (video: HTMLVideoElement) => void;
}) {
  if (story.kind === "quote") {
    return (
      <figure className={`story-card story-card--quote story-card--${story.tone}`}>
        <blockquote className="story-card__quote">
          {hidden ? story.quote : <BlurText text={story.quote} delay={0.3} />}
        </blockquote>
        <figcaption className="story-card__by">
          <span className="story-card__name">{story.name}</span>
          <span className="story-card__role">{story.role}</span>
        </figcaption>
      </figure>
    );
  }

  if (story.kind === "image") {
    return (
      <figure className="story-card story-card--media">
        <Image
          src={story.src}
          alt={hidden ? "" : story.alt}
          fill
          sizes="(width < 768px) 82vw, 40vw"
          style={story.position ? { objectPosition: story.position } : undefined}
          draggable={false}
        />
      </figure>
    );
  }

  return <VideoCard story={story} hidden={hidden} onSound={onSound} />;
}

export function Stories() {
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const stepRef = useRef<(dir: 1 | -1) => void>(() => {});

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Only one video plays with sound; turning sound on pauses the carousel.
  const onSound = (video: HTMLVideoElement) => {
    trackRef.current?.querySelectorAll("video").forEach((v) => {
      if (v !== video) v.muted = true;
    });
    setPaused(true);
  };

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = Array.from(track.children) as HTMLElement[];
    const n = STORIES.length;

    // Distance after which the duplicated set lines up with the first one.
    let loop = 0;
    let stepSize = 0;
    const measure = () => {
      loop = items[n].offsetLeft - items[0].offsetLeft;
      stepSize = items[1].offsetLeft - items[0].offsetLeft;
    };
    measure();

    let offset = 0;
    let velocity = 0; // px/s, from a fling
    let hover = false;
    let inView = false;
    let dragging = false;
    let tween: { from: number; to: number; start: number; dur: number } | null = null;
    let raf = 0;
    let last = performance.now();

    const wrap = (x: number) => ((x % loop) + loop) % loop;
    const render = () => {
      track.style.transform = `translate3d(${-wrap(offset)}px, 0, 0)`;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (tween) {
        const t = Math.min(1, (now - tween.start) / tween.dur);
        const e = 1 - Math.pow(1 - t, 3);
        offset = tween.from + (tween.to - tween.from) * e;
        if (t >= 1) tween = null;
      } else if (!dragging) {
        if (Math.abs(velocity) > 8) {
          offset += velocity * dt;
          velocity *= Math.exp(-dt * 3.5);
        } else {
          velocity = 0;
          if (!hover && !pausedRef.current && !reduced) {
            offset += (window.innerWidth < 768 ? SPEED_MOBILE : SPEED_DESKTOP) * dt;
          }
        }
      }
      render();
      raf = inView ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    // Prev / next — glide by one card
    stepRef.current = (dir) => {
      velocity = 0;
      const from = tween ? tween.to : offset;
      tween = { from: offset, to: from + dir * stepSize, start: performance.now(), dur: 550 };
      start();
    };

    // Drag / swipe
    let pointerId = -1;
    let startX = 0;
    let startY = 0;
    let startOffset = 0;
    let lastX = 0;
    let lastT = 0;
    let moved = false;
    let decided = false;
    let horizontal = false;

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if ((e.target as HTMLElement).closest("button")) return;
      pointerId = e.pointerId;
      startX = lastX = e.clientX;
      startY = e.clientY;
      lastT = performance.now();
      startOffset = offset;
      moved = false;
      decided = e.pointerType === "mouse";
      horizontal = decided;
      if (decided) {
        dragging = true;
        velocity = 0;
        tween = null;
        viewport.setPointerCapture(pointerId);
        viewport.classList.add("is-dragging");
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!decided) {
        // Touch: wait to see whether this is a horizontal swipe or a page scroll
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        decided = true;
        horizontal = Math.abs(dx) > Math.abs(dy);
        if (!horizontal) return;
        dragging = true;
        velocity = 0;
        tween = null;
        viewport.setPointerCapture(pointerId);
        viewport.classList.add("is-dragging");
      }
      if (!horizontal) return;
      if (Math.abs(dx) > 4) moved = true;
      const now = performance.now();
      const instV = -(e.clientX - lastX) / Math.max(1, now - lastT) * 1000;
      velocity = velocity * 0.6 + instV * 0.4;
      lastX = e.clientX;
      lastT = now;
      offset = startOffset - dx;
      start();
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      pointerId = -1;
      if (dragging) {
        dragging = false;
        viewport.classList.remove("is-dragging");
        // Ignore stale velocity if the pointer was held still before release
        if (performance.now() - lastT > 160) velocity = 0;
        velocity = Math.max(-3000, Math.min(3000, velocity));
      }
    };
    // Swallow the click that ends a drag
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hover = true;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hover = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") stepRef.current(1);
      if (e.key === "ArrowLeft") stepRef.current(-1);
    };
    const onFocusIn = () => (hover = true);
    const onFocusOut = (e: FocusEvent) => {
      if (!viewport.contains(e.relatedTarget as Node)) hover = false;
    };

    viewport.addEventListener("pointerdown", onDown);
    viewport.addEventListener("pointermove", onMove);
    viewport.addEventListener("pointerup", onUp);
    viewport.addEventListener("pointercancel", onUp);
    viewport.addEventListener("click", onClick, true);
    viewport.addEventListener("pointerenter", onEnter);
    viewport.addEventListener("pointerleave", onLeave);
    viewport.addEventListener("keydown", onKey);
    viewport.addEventListener("focusin", onFocusIn);
    viewport.addEventListener("focusout", onFocusOut);

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
    });
    io.observe(viewport);

    const ro = new ResizeObserver(() => {
      measure();
      render();
    });
    ro.observe(track);

    render();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      viewport.removeEventListener("pointerdown", onDown);
      viewport.removeEventListener("pointermove", onMove);
      viewport.removeEventListener("pointerup", onUp);
      viewport.removeEventListener("pointercancel", onUp);
      viewport.removeEventListener("click", onClick, true);
      viewport.removeEventListener("pointerenter", onEnter);
      viewport.removeEventListener("pointerleave", onLeave);
      viewport.removeEventListener("keydown", onKey);
      viewport.removeEventListener("focusin", onFocusIn);
      viewport.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  return (
    <section className="stories" id="stories" aria-labelledby="stories-title">
      <div className="container stories__head">
        <BlurText as="p" className="stories__eyebrow" text="Patient stories" stagger={0.02} />
        <div>
          <BlurText
            as="h2"
            id="stories-title"
            className="stories__title"
            text="Every step has a story"
            delay={0.1}
          />
          <BlurText
            as="p"
            className="stories__intro"
            text="Behind every prosthetic or orthotic device is a person working towards greater independence. Meet some of the people whose lives and mobility journeys we are helping to support."
            delay={0.35}
            stagger={0.005}
          />
        </div>
      </div>

      <div
        ref={viewportRef}
        className="stories__viewport"
        role="region"
        aria-roledescription="carousel"
        aria-label="Patient stories. Swipe, drag or use the arrow keys to browse."
        tabIndex={0}
      >
        <ul ref={trackRef} className="stories__track">
          {/* Two identical sets make a seamless loop; the copy is hidden from assistive tech */}
          {[0, 1].map((set) =>
            STORIES.map((story, i) => (
              <Reveal
                as="li"
                key={`${set}-${i}`}
                className={`stories__item ${i % 2 === 0 ? "reveal--up" : "reveal--down"}`}
                delay={set === 0 ? Math.min(i, 4) * 0.12 : 0}
                aria-hidden={set === 1 || undefined}
              >
                <StoryCard story={story} hidden={set === 1} onSound={onSound} />
              </Reveal>
            )),
          )}
        </ul>
      </div>

      <div className="container stories__controls">
        <button
          type="button"
          className="stories__ctrl"
          onClick={() => stepRef.current(-1)}
          aria-label="Previous story"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M10 3.5 5.5 8l4.5 4.5" stroke="currentColor" strokeWidth="1.6" fill="none" />
          </svg>
        </button>
        <button
          type="button"
          className="stories__ctrl"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play carousel" : "Pause carousel"}
        >
          {paused ? (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5 3.5v9l7-4.5z" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4.5 3.5h2.5v9H4.5zM9 3.5h2.5v9H9z" fill="currentColor" />
            </svg>
          )}
        </button>
        <button
          type="button"
          className="stories__ctrl"
          onClick={() => stepRef.current(1)}
          aria-label="Next story"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m6 3.5 4.5 4.5L6 12.5" stroke="currentColor" strokeWidth="1.6" fill="none" />
          </svg>
        </button>
      </div>
    </section>
  );
}
