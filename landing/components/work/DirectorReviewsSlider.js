"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Quotes } from "@phosphor-icons/react";

const AUTO_ADVANCE_MS = 5500;
const DRAG_THRESHOLD_PX = 55;
const TRANSITION_MS = 620;

/**
 * Animated, mouse-slidable two-card review deck.
 * Cards automatically transition one after another and support smooth
 * pointer/mouse dragging in both directions with seamless looping.
 *
 * @param {{ items: Array<{ name: string, role: string, affiliation: string, quote: string }> }} props
 */
export default function DirectorReviewsSlider({ items }) {
  const count = items?.length ?? 0;

  // Seamless loop track: [lastClone, ...items, firstClone]
  const slides = count > 1 ? [items[count - 1], ...items, items[0]] : items ?? [];

  const [trackIndex, setTrackIndex] = useState(count > 1 ? 1 : 0);
  const [animated, setAnimated] = useState(true);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const viewportRef = useRef(null);
  const pointerIdRef = useRef(null);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const dragXRef = useRef(0);
  const lockAxisRef = useRef(null); // "x" | "y" | null
  const resetTimerRef = useRef(null);

  const activeRealIndex =
    count <= 1
      ? 0
      : trackIndex === 0
        ? count - 1
        : trackIndex === count + 1
          ? 0
          : trackIndex - 1;

  const normalizeIfCloned = useCallback(
    (currentIdx) => {
      if (count <= 1) return;
      if (currentIdx === 0) {
        setAnimated(false);
        setTrackIndex(count);
      } else if (currentIdx === count + 1) {
        setAnimated(false);
        setTrackIndex(1);
      }
    },
    [count]
  );

  // Re-enable CSS transition on the frame after an instant clone-reset jump
  useEffect(() => {
    if (animated) return;
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => setAnimated(true));
    });
    return () => cancelAnimationFrame(raf);
  }, [animated]);

  // Fallback clone reset in case transitionend doesn't fire (e.g., background tab)
  useEffect(() => {
    if (count <= 1) return;
    if (trackIndex !== 0 && trackIndex !== count + 1) return;

    resetTimerRef.current = setTimeout(() => {
      normalizeIfCloned(trackIndex);
    }, TRANSITION_MS + 60);

    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, [trackIndex, count, normalizeIfCloned]);

  const step = useCallback(
    (delta) => {
      if (count <= 1) return;
      setAnimated(true);
      setTrackIndex((prev) => {
        // Guard against rapid clicks while sitting on a clone slot
        let base = prev;
        if (prev === 0) base = count;
        else if (prev === count + 1) base = 1;
        return base + delta;
      });
    },
    [count]
  );

  const goTo = useCallback(
    (realIdx) => {
      if (count <= 1) return;
      setAnimated(true);
      setTrackIndex(realIdx + 1);
    },
    [count]
  );

  // Automatic one-after-another progression
  useEffect(() => {
    if (count <= 1 || isPaused || isDragging) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const id = setInterval(() => {
      step(1);
    }, AUTO_ADVANCE_MS);

    return () => clearInterval(id);
  }, [count, isPaused, isDragging, step]);

  const handleTransitionEnd = (e) => {
    if (e.target !== e.currentTarget) return;
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    normalizeIfCloned(trackIndex);
  };

  // Mouse & touch pointer drag handlers
  const handlePointerDown = (e) => {
    if (count <= 1) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    // If sitting on a clone edge, normalize immediately before starting drag
    if (trackIndex === 0) {
      setAnimated(false);
      setTrackIndex(count);
    } else if (trackIndex === count + 1) {
      setAnimated(false);
      setTrackIndex(1);
    }

    pointerIdRef.current = e.pointerId;
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
    dragXRef.current = 0;
    lockAxisRef.current = null;
    setDragX(0);
    setIsDragging(true);

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
  };

  const handlePointerMove = (e) => {
    if (!isDragging || pointerIdRef.current !== e.pointerId) return;

    const dx = e.clientX - startXRef.current;
    const dy = e.clientY - startYRef.current;

    if (!lockAxisRef.current && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      lockAxisRef.current = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
    }

    if (lockAxisRef.current === "y") {
      return;
    }

    const width = viewportRef.current?.offsetWidth || 600;
    const clamped = Math.max(-width * 0.85, Math.min(width * 0.85, dx));
    dragXRef.current = clamped;
    setDragX(clamped);
  };

  const finishDrag = (e) => {
    if (!isDragging || pointerIdRef.current !== e.pointerId) return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    const finalDx = dragXRef.current;
    pointerIdRef.current = null;
    lockAxisRef.current = null;
    dragXRef.current = 0;
    setDragX(0);
    setIsDragging(false);
    setAnimated(true);

    if (finalDx <= -DRAG_THRESHOLD_PX) {
      step(1);
    } else if (finalDx >= DRAG_THRESHOLD_PX) {
      step(-1);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  if (count === 0) return null;

  return (
    <section
      className="cs-reviews-slider"
      aria-label="Client reviews"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div
        ref={viewportRef}
        className={`cs-reviews-viewport${isDragging ? " is-dragging" : ""}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <div
          className="cs-reviews-track"
          onTransitionEnd={handleTransitionEnd}
          style={{
            transform: `translate3d(calc(-${trackIndex * 100}% + ${dragX}px), 0, 0)`,
            transition:
              isDragging || !animated
                ? "none"
                : `transform ${TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
        >
          {slides.map((review, idx) => {
            const isActiveSlide = idx === trackIndex;
            const slideRealIdx =
              count <= 1
                ? 0
                : idx === 0
                  ? count - 1
                  : idx === count + 1
                    ? 0
                    : idx - 1;

            return (
              <div
                className={`cs-review-slide${isActiveSlide ? " is-active" : ""}`}
                key={`${review.name}-${idx}`}
                aria-hidden={!isActiveSlide}
              >
                <figure className="cs-review-card">
                  <div className="cs-review-card-top">
                    <Quotes
                      size={30}
                      weight="duotone"
                      className="cs-quote-mark"
                      aria-hidden="true"
                    />
                    <span className="cs-review-index">
                      {String(slideRealIdx + 1).padStart(2, "0")} /{" "}
                      {String(count).padStart(2, "0")}
                    </span>
                  </div>

                  <blockquote>
                    <p>{review.quote}</p>
                  </blockquote>

                  <figcaption className="cs-review-author">
                    <strong>{review.name}</strong>
                    <span>{review.role}</span>
                    <span className="cs-review-affil">
                      {review.affiliation}
                    </span>
                  </figcaption>
                </figure>
              </div>
            );
          })}
        </div>
      </div>

      {count > 1 && (
        <div
          className="cs-reviews-dots"
          role="tablist"
          aria-label="Choose client review"
        >
          {items.map((review, i) => {
            const active = i === activeRealIndex;
            return (
              <button
                key={review.name}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Review from ${review.name}`}
                className={`cs-reviews-dot${active ? " is-active" : ""}${
                  isPaused || isDragging ? " is-paused" : ""
                }`}
                onClick={() => goTo(i)}
              >
                <span
                  key={`${active ? "a" : "i"}-${isPaused || isDragging ? "p" : "r"}`}
                  className="cs-reviews-dot-fill"
                  style={{ animationDuration: `${AUTO_ADVANCE_MS}ms` }}
                />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
