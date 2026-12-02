"use client";

import { useEffect, useRef, useState } from "react";
import Accent from "./shared/Accent";
import { site } from "@/content/site";
import Icon from "./hero/icons";
import useTypewriter from "./cta/useTypewriter";

/** Fires once, the first time the element is mostly on screen. */
function useSeenOnce(onSeen) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const callback = useRef(onSeen);

  useEffect(() => {
    callback.current = onSeen;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        callback.current?.();
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [seen]);

  return [ref, seen];
}

function ChipGroup({ items, selected, onToggle, label }) {
  return (
    <div className="brief-chips" role="group" aria-label={label}>
      {items.map((item) => {
        const active = selected.includes(item);
        return (
          <button
            key={item}
            type="button"
            className={`select-chip ${active ? "is-selected" : ""}`}
            aria-pressed={active}
            onClick={() => onToggle(item)}
          >
            {active ? <Icon name="check" size={13} strokeWidth={2.6} /> : null}
            {item}
          </button>
        );
      })}
    </div>
  );
}

export default function Cta() {
  const { cta, email } = site;
  const [selectedBottlenecks, setSelectedBottlenecks] = useState([
    cta.bottlenecks[1],
  ]);
  const [selectedSurfaces, setSelectedSurfaces] = useState([cta.surfaces[2]]);
  const [copied, setCopied] = useState(false);

  function toggleItem(value, list, setList) {
    if (list.includes(value)) {
      if (list.length === 1) return;
      setList(list.filter((item) => item !== value));
    } else {
      setList([...list, value]);
    }
    setCopied(false);
  }

  const briefText = [
    "Hi QbitKernels team,",
    "",
    "We want to modernize / automate a workflow:",
    `• Current bottlenecks: ${selectedBottlenecks.join(", ")}`,
    `• Likely tech surfaces: ${selectedSurfaces.join(", ")}`,
    "",
    "Let's schedule a 30-minute workflow teardown.",
  ].join("\n");

  const mailtoHref = `mailto:${email}?subject=${encodeURIComponent(
    cta.composer.subjectValue,
  )}&body=${encodeURIComponent(briefText)}`;

  const { typed, typing, restart } = useTypewriter(briefText);
  const [composerRef] = useSeenOnce(restart);
  const [pathRef, pathSeen] = useSeenOnce();

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(briefText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  return (
    <section className="section section-alt" id="contact">
      <div className="container">
        <div className="cta">
          <p className="eyebrow">{cta.eyebrow}</p>
          <h2 className="cta-title">
            <Accent text={cta.title} />
          </h2>
          <p className="cta-text">{cta.text}</p>

          <div className="cta-grid">
            <div className="brief-builder">
              <div className="brief-group">
                <span className="brief-label">{cta.step1Label}</span>
                <ChipGroup
                  items={cta.bottlenecks}
                  selected={selectedBottlenecks}
                  label="Select workflow bottlenecks"
                  onToggle={(item) =>
                    toggleItem(
                      item,
                      selectedBottlenecks,
                      setSelectedBottlenecks,
                    )
                  }
                />
              </div>

              <div className="brief-group">
                <span className="brief-label">{cta.step2Label}</span>
                <ChipGroup
                  items={cta.surfaces}
                  selected={selectedSurfaces}
                  label="Select target technology surfaces"
                  onToggle={(item) =>
                    toggleItem(item, selectedSurfaces, setSelectedSurfaces)
                  }
                />
              </div>

              <p className="brief-hint">{cta.selectedHint}</p>
            </div>

            <div
              ref={composerRef}
              className="composer"
              aria-label="Generated project brief preview"
            >
              <div className="composer-bar">
                <span className="composer-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="composer-title">
                  {cta.composer.windowTitle}
                </span>
                <span className="composer-live">
                  <i className="pulse" />
                  {cta.composer.livePreview}
                </span>
              </div>

              <dl className="composer-fields">
                <div>
                  <dt>{cta.composer.to}</dt>
                  <dd>{email}</dd>
                </div>
                <div>
                  <dt>{cta.composer.subject}</dt>
                  <dd>{cta.composer.subjectValue}</dd>
                </div>
              </dl>

              <pre className="composer-body" aria-hidden="true">
                {typed}
                <span className="composer-caret" data-typing={typing} />
              </pre>
              <p className="sr-only">{briefText}</p>

              <div className="composer-foot">
                <a className="btn btn-primary" href={mailtoHref}>
                  {cta.primaryButton}
                  <span aria-hidden="true">→</span>
                </a>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleCopy}
                >
                  {copied ? cta.copiedButton : cta.copyButton}
                </button>
              </div>
            </div>
          </div>

          <div ref={pathRef} className="next" data-seen={pathSeen}>
            <span className="mono-label next-label">{cta.nextLabel}</span>
            <ol className="next-path">
              {cta.meta.map((entry, i) => (
                <li
                  className="next-step"
                  key={entry.label}
                  style={{ "--i": i }}
                >
                  <span className="next-node">
                    <Icon name={entry.icon} size={15} strokeWidth={2} />
                  </span>
                  <span className="next-kicker">
                    {String(i + 1).padStart(2, "0")} · {entry.label}
                  </span>
                  <strong className="next-value">{entry.value}</strong>
                  <p className="next-detail">{entry.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
