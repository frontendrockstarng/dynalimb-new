"use client";

import { useEffect, useRef } from "react";

type CountUpProps = {
  to: number;
  from?: number;
  prefix?: string;
  suffix?: string;
  /** "comma" → 1,000 · "plain" → 2025 (for years) */
  format?: "comma" | "plain";
  /** Seconds. */
  duration?: number;
  delay?: number;
  className?: string;
};

const fmt = (n: number, format: "comma" | "plain") =>
  format === "comma" ? Math.round(n).toLocaleString("en-US") : String(Math.round(n));

/**
 * Counts from `from` to `to` when scrolled into view (ease-out).
 * Screen readers always get the final value.
 */
export function CountUp({
  to,
  from = 0,
  prefix = "",
  suffix = "",
  format = "comma",
  duration = 1.2,
  delay = 0,
  className,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const num = numRef.current;
    if (!el || !num) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      num.textContent = fmt(to, format);
      return;
    }

    let raf = 0;
    let timeout = 0;
    const run = () => {
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / (duration * 1000));
        const eased = 1 - Math.pow(1 - t, 4);
        num.textContent = fmt(from + (to - from) * eased, format);
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          timeout = window.setTimeout(run, delay * 1000);
        }
      },
      { threshold: 0, rootMargin: "0px 0px 12% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timeout);
      cancelAnimationFrame(raf);
    };
  }, [to, from, format, duration, delay]);

  const final = `${prefix}${fmt(to, format)}${suffix}`;

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{final}</span>
      <span aria-hidden="true">
        {prefix}
        <span ref={numRef}>{fmt(from, format)}</span>
        {suffix}
      </span>
    </span>
  );
}
