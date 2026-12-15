"use client";

import { useEffect, useRef, useState } from "react";

const DURATION_MS = 1400;

// "101+" -> { target: 101, suffix: "+" }; values without a number stay as text.
function parse(value) {
  const match = /^(\d+)(.*)$/.exec(String(value));
  return match ? { target: Number(match[1]), suffix: match[2] } : null;
}

const easeOut = (t) => 1 - Math.pow(1 - t, 3);

/**
 * Headline numbers of a case study. Each figure counts up from zero the first
 * time the band scrolls into view. The server renders the final values, so
 * search engines, no-JS visitors and reduced-motion visitors see them as is.
 *
 * @param {{ metrics: Array<{ value: string, label: string }> }} props
 */
export default function MetricsBand({ metrics }) {
  const ref = useRef(null);
  // null = show the final values (server render, before the effect runs).
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return undefined;

    // Already on screen at load: leave the numbers as they are.
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight && box.bottom > 0) return undefined;

    setProgress(0);
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / DURATION_MS);
          setProgress(easeOut(t));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  if (!metrics?.length) return null;

  return (
    <section
      ref={ref}
      className="cs-metrics"
      aria-label="Project in numbers"
      data-done={progress === null || progress === 1 ? "true" : "false"}
    >
      {metrics.map((metric) => {
        const parsed = parse(metric.value);
        const shown =
          parsed && progress !== null
            ? `${Math.round(parsed.target * progress)}${parsed.suffix}`
            : metric.value;
        return (
          <div className="cs-metric" key={metric.label}>
            {/* Screen readers get the final figure, not every step of the count. */}
            <strong aria-hidden="true">{shown}</strong>
            <span className="sr-only">{metric.value}</span>
            <span className="cs-metric-label">{metric.label}</span>
          </div>
        );
      })}
    </section>
  );
}
