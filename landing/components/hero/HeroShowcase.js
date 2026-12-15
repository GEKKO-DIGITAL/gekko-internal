"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import Icon from "./icons";
import BrowserScene from "./BrowserScene";
import DesktopScene from "./DesktopScene";
import MobileScene from "./MobileScene";

const VIEWS = {
  browser: { Scene: BrowserScene, kind: "wide" },
  desktop: { Scene: DesktopScene, kind: "wide" },
  mobile: { Scene: MobileScene, kind: "phone" },
};

// Design widths the scenes are authored at. The stage scales them down to fit.
const WIDE_WIDTH = 960;
const PHONE_WIDTH = 440;
const REST_TILT_X = 2;
// Floor for the wide scenes. On the narrowest phones they shrink to fit the
// whole window (with a small overhang) instead of cropping its sides.
const MIN_WIDE_SCALE = 0.32;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Hero device showcase. Cycles Browser -> Desktop -> Mobile, one after another,
 * with floating UI pieces on each. Meets WCAG 2.2.2: a visible pause control,
 * pause on hover and keyboard focus, and it starts paused for reduced motion.
 */
export default function HeroShowcase() {
  const data = site.heroShowcase;
  const scenes = data.scenes;

  const rootRef = useRef(null);
  const tabRefs = useRef([]);

  const [active, setActive] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [forcePlay, setForcePlay] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [inView, setInView] = useState(true);
  // The first load draws only the opening scene. The other two are built once
  // the browser is idle, well before the first switch, which halves the work
  // of the first paint.
  const [allScenes, setAllScenes] = useState(false);

  useEffect(() => {
    const mount = () => setAllScenes(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(mount, { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(mount, 1200);
    return () => clearTimeout(id);
  }, []);

  // Pressing Play is an explicit request, so it overrides hover/focus pauses.
  const running =
    inView && !userPaused && (forcePlay || (!hovered && !keyboardFocus));

  // Start paused for people who asked for less motion.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (query.matches) setUserPaused(true);
    const onChange = (event) => {
      if (event.matches) {
        setUserPaused(true);
        setForcePlay(false);
      }
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  // Fit the fixed-size scenes to the available width. CSS does this on its
  // own (see .hs in hero-showcase.css); this only runs in old browsers that
  // can't divide lengths there.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || CSS.supports("width", "calc(1px * tan(atan2(1cqw, 1px)))"))
      return undefined;
    const update = () => {
      const width = el.clientWidth;
      el.style.setProperty(
        "--s-wide",
        String(clamp(width / WIDE_WIDTH, MIN_WIDE_SCALE, 1)),
      );
      el.style.setProperty(
        "--s-phone",
        String(clamp(width / PHONE_WIDTH, 0.2, 1)),
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Only run motion while the showcase is actually on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Pointer depth: the window leans toward the cursor and floating pieces drift.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reduced.matches || !inView) return undefined;

    const current = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    let frame = 0;

    const apply = () => {
      el.style.setProperty("--px", current.x.toFixed(3));
      el.style.setProperty("--py", current.y.toFixed(3));
      el.style.setProperty(
        "--rx",
        `${(REST_TILT_X - current.y * 4).toFixed(2)}deg`,
      );
      el.style.setProperty("--ry", `${(current.x * 6).toFixed(2)}deg`);
    };

    const step = () => {
      current.x += (target.x - current.x) * 0.09;
      current.y += (target.y - current.y) * 0.09;
      apply();
      const settled =
        Math.abs(target.x - current.x) < 0.002 &&
        Math.abs(target.y - current.y) < 0.002;
      frame = settled ? 0 : requestAnimationFrame(step);
    };

    const kick = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };

    const onMove = (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      target.x = clamp((event.clientX / window.innerWidth) * 2 - 1, -1, 1);
      target.y = clamp((event.clientY / window.innerHeight) * 2 - 1, -1, 1);
      kick();
    };

    const onLeave = () => {
      target.x = 0;
      target.y = 0;
      kick();
    };

    apply();
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, [inView]);

  const goTo = (index) => setActive(index);
  const advance = () => setActive((index) => (index + 1) % scenes.length);

  const togglePlayback = () => {
    if (running) {
      setUserPaused(true);
      setForcePlay(false);
    } else {
      setUserPaused(false);
      setForcePlay(true);
    }
  };

  const onTabKeyDown = (event, index) => {
    const last = scenes.length - 1;
    let next = null;
    if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    if (next === null) return;
    event.preventDefault();
    goTo(next);
    tabRefs.current[next]?.focus();
  };

  const activeScene = scenes[active];

  return (
    <div
      ref={rootRef}
      className="hs"
      data-scene={activeScene.id}
      data-running={running}
      data-user-paused={userPaused}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) setKeyboardFocus(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setKeyboardFocus(false);
      }}
    >
      <div className="hs-controls">
        <button
          type="button"
          className="hs-toggle"
          onClick={togglePlayback}
          aria-label={running ? data.pauseLabel : data.playLabel}
          title={running ? data.pauseLabel : data.playLabel}
        >
          <Icon name={running ? "pause" : "play"} size={15} strokeWidth={2.2} />
        </button>

        <div className="hs-tabs" role="tablist" aria-label={data.groupLabel}>
          {scenes.map((scene, index) => {
            const selected = index === active;
            return (
              <button
                key={scene.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`hs-tab-${scene.id}`}
                aria-selected={selected}
                aria-controls={`hs-panel-${scene.id}`}
                tabIndex={selected ? 0 : -1}
                className="hs-tab"
                onClick={() => goTo(index)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                {scene.label}
                {selected ? (
                  <span className="hs-tab-track" aria-hidden="true">
                    <span
                      key={active}
                      className="hs-tab-fill"
                      onAnimationEnd={(event) => {
                        if (event.animationName === "hs-progress") advance();
                      }}
                    />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="hs-stage">
        {scenes.map((scene, index) => {
          const { Scene, kind } = VIEWS[scene.id];
          const isActive = index === active;
          return (
            <div
              key={scene.id}
              id={`hs-panel-${scene.id}`}
              role="tabpanel"
              aria-labelledby={`hs-tab-${scene.id}`}
              className={`hs-scene hs-scene-${kind}`}
              data-active={isActive}
              inert={!isActive}
            >
              <p className="sr-only">{scene.description}</p>
              <div className="hs-scene-art" aria-hidden="true">
                {isActive || allScenes ? <Scene data={data[scene.id]} /> : null}
              </div>
            </div>
          );
        })}
        <div className="hs-fade" aria-hidden="true" />
      </div>
    </div>
  );
}
