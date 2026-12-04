"use client";

import { useEffect, useRef, useState } from "react";

// How long the section must be out of view before auto-play resumes.
const RESUME_DELAY_MS = 3000;

/**
 * Auto-advance through `count` items while the element is on screen.
 *
 * - Choosing an item stops auto-play, until the visitor has left the section
 *   for a few seconds. Then it starts again.
 * - Pressing pause stops it until the visitor presses play.
 * - Hovering pauses it. People who prefer reduced motion start paused.
 *
 * @param {number} count Number of items to cycle through.
 * @returns {{
 *   rootRef: import("react").RefObject<HTMLElement | null>,
 *   active: number,
 *   cycle: number,
 *   running: boolean,
 *   seen: boolean,
 *   autoplayOn: boolean,
 *   select: (index: number) => void,
 *   advance: () => void,
 *   toggle: () => void,
 *   hoverProps: object,
 * }}
 */
export default function useAutoplay(count) {
  const rootRef = useRef(null);
  const [active, setActive] = useState(0);
  // Why auto-play is off: "select" (visitor picked an item), "paused" (visitor
  // pressed pause, or reduced motion is on), or null (auto-play is allowed).
  const [stopReason, setStopReason] = useState(null);
  const [cycle, setCycle] = useState(0);
  const [inView, setInView] = useState(false);
  // True once the section has been on screen, so demos start when first seen.
  const [seen, setSeen] = useState(false);
  const [hovered, setHovered] = useState(false);

  const autoplayOn = stopReason === null;
  const running = inView && !hovered && autoplayOn;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (query.matches) setStopReason("paused");
    const onChange = (event) => {
      if (event.matches) setStopReason("paused");
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (inView || stopReason !== "select") return undefined;
    const timer = setTimeout(() => {
      setStopReason(null);
      setCycle((n) => n + 1);
    }, RESUME_DELAY_MS);
    return () => clearTimeout(timer);
  }, [inView, stopReason]);

  const select = (index) => {
    setActive(index);
    setStopReason("select");
  };

  const advance = () => setActive((index) => (index + 1) % count);

  const toggle = () => {
    if (stopReason === null) {
      setStopReason("paused");
    } else {
      setStopReason(null);
      setCycle((n) => n + 1);
    }
  };

  const hoverProps = {
    onPointerEnter: (event) => {
      if (event.pointerType === "mouse") setHovered(true);
    },
    onPointerLeave: () => setHovered(false),
  };

  return {
    rootRef,
    active,
    cycle,
    running,
    seen,
    autoplayOn,
    select,
    advance,
    toggle,
    hoverProps,
  };
}
