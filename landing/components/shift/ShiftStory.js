"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { PaperScene, ChatScene, ToolsScene, ScaleScene } from "./ShiftScenes";

const SCENES = [PaperScene, ChatScene, ToolsScene, ScaleScene];
const SCENE_KEYS = ["paper", "chat", "tools", "scale"];

// Design size of the stage canvas. It is scaled to fit its column.
const CANVAS_WIDTH = 560;

// How far through a chapter (0-1) the "after" state takes over. Chapters are
// tall (see .story-step), so the "before" state stays on screen for a long
// stretch of scrolling and visitors have time to read it.
const AFTER_AT = 0.5;

// Matches the CSS breakpoint where the layout becomes a single column.
const COMPACT_WIDTH = 960;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Scroll story: one order moves from analog to automated across four chapters.
 * The text column carries the full meaning, the stage is decorative.
 */
export default function ShiftStory() {
  const { shift } = site;
  const story = shift.story;

  const stageRef = useRef(null);
  const wrapRef = useRef(null);
  const stepRefs = useRef([]);
  const [view, setView] = useState({ chapter: 0, phase: "before" });

  // Choose the active chapter and before/after phase from scroll position.
  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      // On narrow screens the stage is pinned on top, so chapters trigger just below it.
      const compact = window.innerWidth <= COMPACT_WIDTH && wrapRef.current;
      const mid = compact
        ? wrapRef.current.getBoundingClientRect().bottom + 90
        : window.innerHeight * 0.5;
      let chapter = 0;
      stepRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= mid) chapter = i;
      });
      const activeEl = stepRefs.current[chapter];
      if (!activeEl) return;
      const rect = activeEl.getBoundingClientRect();
      if (!rect.height) return;
      const local = (mid - rect.top) / rect.height;
      const phase = local >= AFTER_AT ? "after" : "before";
      setView((prev) =>
        prev.chapter === chapter && prev.phase === phase
          ? prev
          : { chapter, phase },
      );
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Fit the fixed-size canvas to the stage width, and publish the pinned
  // stage's height so phone layouts can pin the step text just below it.
  useEffect(() => {
    const el = stageRef.current;
    const wrap = wrapRef.current;
    if (!el || !wrap) return undefined;
    const update = () => {
      el.style.setProperty(
        "--sc",
        String(clamp(el.clientWidth / CANVAS_WIDTH, 0.5, 1.2)),
      );
      wrap.parentElement?.style.setProperty(
        "--stage-h",
        `${wrap.offsetHeight}px`,
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  const { chapter, phase } = view;
  const phaseFor = (i) =>
    i < chapter ? "after" : i > chapter ? "before" : phase;

  return (
    <div className="story" data-chapter={chapter}>
      <ol className="story-steps">
        {shift.items.map((item, i) => (
          <li
            key={item.tag}
            ref={(node) => {
              stepRefs.current[i] = node;
            }}
            className="story-step"
            data-state={
              i < chapter ? "past" : i === chapter ? "active" : "next"
            }
            data-phase={
              i === chapter ? phase : i < chapter ? "after" : "before"
            }
          >
            <div className="story-step-inner">
              <div className="story-step-meta">
                <span className="story-num">
                  {String(i + 1).padStart(2, "0")} /{" "}
                  {String(shift.items.length).padStart(2, "0")}
                </span>
                <span className="story-tag">{item.tag}</span>
              </div>

              <div className="story-line story-line-old">
                <span className="story-label">{story.analogLabel}</span>
                <p>{item.analog}</p>
              </div>
              <div className="story-line story-line-new">
                <span className="story-label">{story.digitalLabel}</span>
                <p>{item.digital}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div ref={wrapRef} className="story-stage-wrap">
        <div ref={stageRef} className="story-stage" aria-hidden="true">
          <div className="story-hud">
            <span className="story-pill" data-phase={phase}>
              <i />
              <span className="story-pill-text">
                {phase === "after" ? story.after : story.before}
              </span>
            </span>
            <span className="story-dots">
              {SCENES.map((_, i) => (
                <i key={i} data-on={i === chapter} />
              ))}
            </span>
          </div>

          <div className="story-canvas">
            {SCENES.map((Scene, i) => (
              <div
                key={SCENE_KEYS[i]}
                className={`sx sx-scene-${SCENE_KEYS[i]}`}
                data-on={i === chapter}
                data-phase={phaseFor(i)}
              >
                <Scene data={story[SCENE_KEYS[i]]} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
