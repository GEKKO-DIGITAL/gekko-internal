"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import LogoMark from "./LogoMark";

// Time from the start of the sequence until the logo leaves for the navbar.
const HOLD_MS = 3600;

// Must match the transform transition in brand.css.
const FLY_MS = 1000;

// Stop waiting for web fonts after this long.
const FONT_WAIT_MS = 1500;

/**
 * Welcome sequence: the mark draws itself, the name appears, then the whole
 * logo flies to its place in the navbar. Whether it plays is decided before
 * first paint by a small script in the document head (see layout.js).
 */
export default function Intro() {
  const [run, setRun] = useState(false);
  const [fly, setFly] = useState(false);
  const [gone, setGone] = useState(false);
  const lockupRef = useRef(null);
  const timers = useRef([]);
  const flown = useRef(false);

  const finish = useCallback(() => {
    document.documentElement.dataset.intro = "done";
    setGone(true);
  }, []);

  const startFly = useCallback(() => {
    if (flown.current) return;
    flown.current = true;

    const lockup = lockupRef.current;
    const target = document.querySelector(".nav .logo");
    if (lockup && target) {
      const from = lockup.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      lockup.style.setProperty("--fs", String(to.width / from.width));
      lockup.style.setProperty(
        "--fx",
        `${to.left + to.width / 2 - (from.left + from.width / 2)}px`,
      );
      lockup.style.setProperty(
        "--fy",
        `${to.top + to.height / 2 - (from.top + from.height / 2)}px`,
      );
    }

    setFly(true);
    timers.current.push(setTimeout(finish, FLY_MS + 80));
  }, [finish]);

  useEffect(() => {
    if (document.documentElement.dataset.intro !== "play") {
      setGone(true);
      return undefined;
    }

    let cancelled = false;
    const begin = () => {
      if (cancelled) return;
      setRun(true);
      timers.current.push(setTimeout(startFly, HOLD_MS));
    };

    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    Promise.race([
      fontsReady,
      new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS)),
    ]).then(begin);

    const onKey = (event) => {
      if (event.key === "Escape" || event.key === "Enter") startFly();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKey);
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [startFly]);

  if (gone) return null;

  return (
    <div
      className="intro"
      data-run={run}
      data-fly={fly}
      role="status"
      aria-label="Welcome to QbitKernels"
    >
      <div className="intro-bg" />

      <div ref={lockupRef} className="intro-lockup qk-lockup">
        <LogoMark variant="morph" />
        <span className="qk-word" aria-hidden="true">
          <b>Qbit</b>
          <span>Kernels</span>
        </span>
      </div>

      <p className="intro-tag">{site.intro.tagline}</p>

      <button type="button" className="intro-skip" onClick={startFly}>
        {site.intro.skip}
      </button>
    </div>
  );
}
