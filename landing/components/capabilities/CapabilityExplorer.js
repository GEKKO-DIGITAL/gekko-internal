"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { techIcons } from "@/content/tech-icons";
import Icon from "../hero/icons";
import {
  OpsScene,
  AiScene,
  AppsScene,
  ApiScene,
  CloudScene,
  IotScene,
} from "./CapabilityScenes";

const SCENES = {
  ops: OpsScene,
  ai: AiScene,
  apps: AppsScene,
  api: ApiScene,
  cloud: CloudScene,
  iot: IotScene,
};

// Concepts (and AWS, which has no logo in the icon set) get a generic glyph.
const FALLBACK_ICON = {
  "LLM Agents": "cpu",
  "OCR & Vision": "scan",
  Webhooks: "bolt",
  RAG: "file",
  "CI/CD": "sync",
  AWS: "cloud",
};

// Design size of the stage canvas. It is scaled to fit its column.
const CANVAS_WIDTH = 560;

// Roughly one full loop of every demo, so each one plays through before moving on.
const DWELL_SECONDS = 5.5;

// How long the section must be out of view before auto-play resumes.
const RESUME_DELAY_MS = 3000;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function TechLogo({ tool }) {
  const path = techIcons[tool];
  if (path) {
    return (
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d={path} />
      </svg>
    );
  }
  return <Icon name={FALLBACK_ICON[tool] ?? "box"} size={16} />;
}

/**
 * Capability explorer: pick a capability, watch a mini-demo, and see which
 * technologies it typically brings together in the spectrum below.
 */
export default function CapabilityExplorer() {
  const { capabilities } = site;
  const items = capabilities.items;
  const { spectrum, explorer, demo } = capabilities;

  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const tabRefs = useRef([]);
  const tabListRef = useRef(null);
  const [active, setActive] = useState(0);
  // Why auto-play is off: "select" (visitor picked a tab), "paused" (visitor
  // pressed pause, or reduced motion is on), or null (auto-play is allowed).
  const [stopReason, setStopReason] = useState(null);
  const [cycle, setCycle] = useState(0);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  // Phones only: whether the full technology list is unfolded.
  const [stackOpen, setStackOpen] = useState(false);

  const running = inView && !hovered && stopReason === null;

  // People who ask for less motion start paused.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (query.matches) setStopReason("paused");
    const onChange = (event) => {
      if (event.matches) setStopReason("paused");
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  // Track whether the explorer is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      {
        threshold: 0.25,
      },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // A tab choice only stops auto-play until the visitor has moved on: once the
  // section has been out of view for a few seconds, it starts again.
  useEffect(() => {
    if (inView || stopReason !== "select") return undefined;
    const timer = setTimeout(() => {
      setStopReason(null);
      setCycle((n) => n + 1);
    }, RESUME_DELAY_MS);
    return () => clearTimeout(timer);
  }, [inView, stopReason]);

  // Fit the fixed-size canvas to the stage width.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    const update = () => {
      el.style.setProperty(
        "--sc",
        String(clamp(el.clientWidth / CANVAS_WIDTH, 0.5, 1.2)),
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // When the tabs sit in a sideways-scrolling row (phones), keep the active one
  // in view. Only the row scrolls, never the page.
  useEffect(() => {
    const list = tabListRef.current;
    const tab = tabRefs.current[active];
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({
      left: Math.max(0, tab.offsetLeft - 24),
      behavior: "smooth",
    });
  }, [active]);

  const selectTab = (index) => {
    setActive(index);
    setStopReason("select");
  };

  const advance = () => setActive((index) => (index + 1) % items.length);

  const toggleAutoplay = () => {
    if (stopReason === null) {
      setStopReason("paused");
    } else {
      setStopReason(null);
      setCycle((n) => n + 1);
    }
  };

  const onTabKeyDown = (event, index) => {
    const last = items.length - 1;
    let next = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight")
      next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
      next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    if (next === null) return;
    event.preventDefault();
    selectTab(next);
    tabRefs.current[next]?.focus();
  };

  const current = items[active];
  const used = new Set(current.uses);

  return (
    <>
      <div
        ref={rootRef}
        className="cap"
        data-running={running}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
      >
        <div className="cap-nav">
          <button type="button" className="cap-auto" onClick={toggleAutoplay}>
            <Icon
              name={stopReason === null ? "pause" : "play"}
              size={14}
              strokeWidth={2.2}
            />
            {stopReason === null ? explorer.pauseLabel : explorer.playLabel}
          </button>

          <div
            ref={tabListRef}
            className="cap-tabs"
            role="tablist"
            aria-orientation="vertical"
            aria-label={explorer.groupLabel}
          >
            {items.map((item, i) => {
              const selected = i === active;
              return (
                <button
                  key={item.num}
                  ref={(node) => {
                    tabRefs.current[i] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`cap-tab-${item.scene}`}
                  aria-selected={selected}
                  aria-controls="cap-panel"
                  tabIndex={selected ? 0 : -1}
                  className="cap-tab"
                  onClick={() => selectTab(i)}
                  onKeyDown={(event) => onTabKeyDown(event, i)}
                >
                  <span className="cap-tab-num">{item.num}</span>
                  <span className="cap-tab-title">
                    <span className="cap-t-full">{item.title}</span>
                    <span className="cap-t-short">{item.short}</span>
                  </span>
                  {selected && stopReason === null ? (
                    <span className="cap-tab-track" aria-hidden="true">
                      <span
                        key={`${active}-${cycle}`}
                        className="cap-tab-fill"
                        style={{ "--dwell": `${DWELL_SECONDS}s` }}
                        onAnimationEnd={(event) => {
                          if (event.animationName === "cap-progress") advance();
                        }}
                      />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="cap-panel"
          id="cap-panel"
          role="tabpanel"
          aria-labelledby={`cap-tab-${current.scene}`}
        >
          <div ref={stageRef} className="story-stage" aria-hidden="true">
            <div className="story-canvas">
              {items.map((item, i) => {
                const Scene = SCENES[item.scene];
                return (
                  <div
                    key={item.scene}
                    className={`sx cx-scene cx-s-${item.scene}`}
                    data-on={i === active}
                  >
                    <Scene data={demo[item.scene]} />
                  </div>
                );
              })}
            </div>
          </div>
          {/* Every capability is in the HTML so search engines can read them
              all. Only the selected one is shown. */}
          {items.map((item, i) => (
            <div className="cap-detail" key={item.scene} hidden={i !== active}>
              <h3 className="cap-detail-title">{item.title}</h3>
              <p className="cap-detail-text">{item.text}</p>
              <div className="card-tags">
                {item.tags.map((tag) => (
                  <span className="chip" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
              <div className="cap-uses">
                <span className="mono-tag">{explorer.builtWith}</span>
                <ul>
                  {item.uses.map((tool) => (
                    <li key={tool}>
                      <TechLogo tool={tool} />
                      {tool}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="spectrum" data-open={stackOpen}>
        <div className="spectrum-head">
          <div>
            <span className="mono-label">{spectrum.label}</span>
            <p className="spectrum-desc">{spectrum.description}</p>
          </div>
          <p className="spectrum-for">
            <span className="mono-tag">{spectrum.usedFor}</span>
            <strong>{current.short}</strong>
          </p>
        </div>

        <button
          type="button"
          className="spectrum-toggle"
          aria-expanded={stackOpen}
          aria-controls="spectrum-grid"
          onClick={() => setStackOpen((open) => !open)}
        >
          {stackOpen ? spectrum.hideAll : spectrum.showAll}
          <span className="spectrum-toggle-icon" aria-hidden="true" />
        </button>

        <div className="spectrum-grid" id="spectrum-grid">
          {spectrum.layers.map((layer) => (
            <div className="spectrum-row" key={layer.name}>
              <span className="spectrum-layer">{layer.name}</span>
              <ul className="spectrum-tools">
                {layer.tools.map((tool) => {
                  const on = used.has(tool);
                  return (
                    <li key={tool} className="tech" data-on={on}>
                      <TechLogo tool={tool} />
                      {tool}
                      {on ? (
                        <span className="sr-only"> — {spectrum.usedSr}</span>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <p className="spectrum-note">{spectrum.note}</p>
      </div>
    </>
  );
}
