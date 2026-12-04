"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";
import Icon from "../hero/icons";
import useAutoplay from "../shared/useAutoplay";
import {
  OwnScene,
  WeeklyScene,
  ScopeScene,
  SecureScene,
} from "./StandardsScenes";

const SCENES = {
  own: OwnScene,
  weekly: WeeklyScene,
  scope: ScopeScene,
  secure: SecureScene,
};

// Design size of the stage canvas. It is scaled to fit its column.
const CANVAS_WIDTH = 560;

// Long enough for the longest demo to finish and sit for a moment.
const DWELL_SECONDS = 5.5;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Operating commitments as an auto-playing explorer: each commitment is
 * shown with an example of the thing you actually receive.
 */
export default function StandardsExplorer() {
  const { commitments, explorer } = site.why;
  const stageRef = useRef(null);
  const tabRefs = useRef([]);
  const {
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
  } = useAutoplay(commitments.length);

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

  const onTabKeyDown = (event, index) => {
    const last = commitments.length - 1;
    let next = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight")
      next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
      next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    if (next === null) return;
    event.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  };

  const current = commitments[active];

  return (
    <div ref={rootRef} className="sd" data-running={running} {...hoverProps}>
      <div className="sd-head">
        <span className="mono-label">{explorer.label}</span>
        <span className="sd-head-note">{explorer.note}</span>
      </div>

      <div className="sd-grid">
        <div className="sd-nav">
          <div
            className="sd-tabs"
            role="tablist"
            aria-orientation="vertical"
            aria-label={explorer.groupLabel}
          >
            {commitments.map((item, i) => {
              const selected = i === active;
              return (
                <button
                  key={item.code}
                  ref={(node) => {
                    tabRefs.current[i] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`sd-tab-${item.scene}`}
                  aria-selected={selected}
                  aria-controls="sd-panel"
                  tabIndex={selected ? 0 : -1}
                  className="sd-tab"
                  onClick={() => select(i)}
                  onKeyDown={(event) => onTabKeyDown(event, i)}
                >
                  <span className="sd-tab-code">{item.code}</span>
                  <span className="sd-tab-title">
                    <span className="sd-t-full">{item.clause}</span>
                    <span className="sd-t-short">{item.short}</span>
                  </span>
                  {selected && autoplayOn ? (
                    <span className="sd-tab-track" aria-hidden="true">
                      <span
                        key={`${active}-${cycle}`}
                        className="sd-tab-fill"
                        style={{ "--dwell": `${DWELL_SECONDS}s` }}
                        onAnimationEnd={(event) => {
                          if (event.animationName === "sd-progress") advance();
                        }}
                      />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <button type="button" className="sd-auto" onClick={toggle}>
            <Icon
              name={autoplayOn ? "pause" : "play"}
              size={14}
              strokeWidth={2.2}
            />
            {autoplayOn ? explorer.pauseLabel : explorer.playLabel}
          </button>
        </div>

        <div
          className="sd-panel"
          id="sd-panel"
          role="tabpanel"
          aria-labelledby={`sd-tab-${current.scene}`}
        >
          <div ref={stageRef} className="story-stage" aria-hidden="true">
            <div className="story-canvas">
              {commitments.map((item, i) => {
                const Scene = SCENES[item.scene];
                return (
                  <div
                    key={item.scene}
                    className="sx sd-scene"
                    data-on={seen && i === active}
                  >
                    <Scene data={item.demo} />
                  </div>
                );
              })}
            </div>
          </div>
          {/* Every commitment is in the HTML so search engines can read them
              all. Only the selected one is shown. */}
          {commitments.map((item, i) => (
            <div className="sd-detail" key={item.scene} hidden={i !== active}>
              <h3 className="sd-detail-title">
                <Icon name={item.icon} size={20} />
                {item.clause}
              </h3>
              <p className="sd-detail-text">{item.detail}</p>
              <div className="sd-receive">
                <span className="mono-tag">{explorer.receiveLabel}</span>
                <ul>
                  {item.receive.map((line) => (
                    <li key={line}>
                      <Icon name="check" size={14} strokeWidth={2.4} />
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
