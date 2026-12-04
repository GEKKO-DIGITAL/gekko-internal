"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";
import Icon from "../hero/icons";
import useAutoplay from "../shared/useAutoplay";
import {
  MapScene,
  PrototypeScene,
  BuildScene,
  RolloutScene,
} from "./ProcessScenes";

const SCENES = {
  map: MapScene,
  prototype: PrototypeScene,
  build: BuildScene,
  rollout: RolloutScene,
};

// Design size of the stage canvas. It is scaled to fit its column.
const CANVAS_WIDTH = 560;

// Long enough for the longest demo to finish and sit for a moment.
const DWELL_SECONDS = 6;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * The four project phases as an auto-playing journey, plus a typical
 * week-by-week timeline that follows the selected phase.
 */
export default function ProcessJourney() {
  const { steps, journey, timeline } = site.process;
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
  } = useAutoplay(steps.length);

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
    const last = steps.length - 1;
    let next = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown")
      next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
      next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    if (next === null) return;
    event.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  };

  const current = steps[active];

  return (
    <div ref={rootRef} className="pj" data-running={running} {...hoverProps}>
      <div className="pj-nav">
        <div className="pj-tabs" role="tablist" aria-label={journey.groupLabel}>
          {steps.map((step, i) => {
            const selected = i === active;
            const done = i < active;
            return (
              <button
                key={step.num}
                ref={(node) => {
                  tabRefs.current[i] = node;
                }}
                type="button"
                role="tab"
                id={`pj-tab-${step.scene}`}
                aria-selected={selected}
                aria-controls="pj-panel"
                tabIndex={selected ? 0 : -1}
                className="pj-tab"
                data-done={done}
                onClick={() => select(i)}
                onKeyDown={(event) => onTabKeyDown(event, i)}
              >
                <span className="pj-tab-top">
                  <span className="pj-tab-num">{step.num}</span>
                  {done ? (
                    <Icon name="check" size={13} strokeWidth={2.6} />
                  ) : null}
                </span>
                <span className="pj-tab-title">
                  <span className="pj-t-full">{step.title}</span>
                  <span className="pj-t-short">{step.short}</span>
                </span>
                <span className="pj-tab-track" aria-hidden="true">
                  {selected && autoplayOn ? (
                    <span
                      key={`${active}-${cycle}`}
                      className="pj-tab-fill"
                      style={{ "--dwell": `${DWELL_SECONDS}s` }}
                      onAnimationEnd={(event) => {
                        if (event.animationName === "pj-progress") advance();
                      }}
                    />
                  ) : (
                    <span
                      className="pj-tab-fill pj-tab-fill-static"
                      data-full={done || selected}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <button type="button" className="pj-auto" onClick={toggle}>
          <Icon
            name={autoplayOn ? "pause" : "play"}
            size={14}
            strokeWidth={2.2}
          />
          {autoplayOn ? journey.pauseLabel : journey.playLabel}
        </button>
      </div>

      <div
        className="pj-body"
        id="pj-panel"
        role="tabpanel"
        aria-labelledby={`pj-tab-${current.scene}`}
      >
        <div className="pj-stage-col">
          <div ref={stageRef} className="story-stage" aria-hidden="true">
            <div className="story-canvas">
              {steps.map((step, i) => {
                const Scene = SCENES[step.scene];
                return (
                  <div
                    key={step.scene}
                    className="sx pj-scene"
                    data-on={seen && i === active}
                  >
                    <Scene data={step.demo} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Every phase is in the HTML so search engines can read them all.
            Only the selected one is shown. */}
        {steps.map((step, i) => (
          <div className="pj-detail" key={step.scene} hidden={i !== active}>
            <span className="mono-tag">
              Phase {step.num} / {String(steps.length).padStart(2, "0")}
            </span>
            <h3 className="pj-detail-title">{step.title}</h3>
            <p className="pj-detail-text">{step.text}</p>

            <div className="pj-block">
              <span className="mono-tag">{journey.whatHappens}</span>
              <ul className="pj-list">
                {step.bullets.map((bullet) => (
                  <li key={bullet}>
                    <Icon name="check" size={14} strokeWidth={2.4} />
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pj-foot">
              <div className="pj-foot-item">
                <span className="mono-tag">{journey.deliverableLabel}</span>
                <p>{step.deliverable}</p>
              </div>
              <div className="pj-foot-item">
                <span className="mono-tag">{journey.involvesYou}</span>
                <p>{step.involve}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="pj-timeline">
        <div className="pj-timeline-head">
          <span className="mono-label">{timeline.label}</span>
          <p>{timeline.note}</p>
        </div>

        <div className="pj-gantt-scroll">
          <div className="pj-gantt" style={{ "--weeks": timeline.weeks }}>
            <div className="pj-gantt-weeks" aria-hidden="true">
              {Array.from({ length: timeline.weeks }, (_, i) => (
                <span key={i}>
                  {timeline.weekLabel}
                  {i + 1}
                </span>
              ))}
            </div>

            {timeline.rows.map((row) => {
              const step = steps[row.step];
              const on = row.step === active;
              return (
                <div className="pj-gantt-row" key={step.num} data-on={on}>
                  <span className="pj-gantt-name">
                    <span className="pj-gantt-num">{step.num}</span>
                    {step.title}
                  </span>
                  <div className="pj-gantt-lane">
                    <span
                      className="pj-gantt-bar"
                      style={{ gridColumn: `${row.from} / ${row.to + 1}` }}
                    >
                      {row.label}
                    </span>
                    {row.demos
                      ? Array.from(
                          { length: row.to - row.from + 1 },
                          (_, i) => (
                            <span
                              key={i}
                              className="pj-gantt-demo"
                              style={{
                                gridColumn: `${row.from + i} / ${row.from + i + 1}`,
                              }}
                              title={timeline.demosLabel}
                            />
                          ),
                        )
                      : null}
                  </div>
                </div>
              );
            })}

            <p className="pj-gantt-legend">
              <span className="pj-gantt-demo pj-gantt-demo-key" />
              {timeline.demosLabel}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
