"use client";

import { useEffect } from "react";

// The running Lenis instance, if any. Read by scrollToElement().
let lenis = null;

/**
 * Scroll to an element: eased by Lenis when it is running, otherwise the
 * browser's own scroll (which honours scroll-padding-top for the navbar).
 * @param {Element} el
 */
export function scrollToElement(el) {
  // Where the target should end up: just under the navbar (scroll-padding-top).
  const stop =
    parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
    0;
  const missed = () => Math.abs(el.getBoundingClientRect().top - stop) > 6;

  if (!lenis) {
    // Native smooth scroll has the same issue: correct once it ends. The
    // listener is dropped after a few seconds so a later scroll by the
    // visitor never triggers it.
    const nativeGlide = (attempt) => {
      el.scrollIntoView();
      if (attempt >= 2) return;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      window.addEventListener(
        "scrollend",
        () => {
          clearTimeout(timer);
          controller.abort();
          if (missed()) nativeGlide(attempt + 1);
        },
        { once: true, signal: controller.signal },
      );
    };
    nativeGlide(0);
    return;
  }
  const instance = lenis;

  // Sections off screen are not rendered (content-visibility: auto), so their
  // heights are estimates until the glide passes them and they grow. The
  // target then moves; when a glide ends, check and correct, a few times at most.
  const glide = (attempt) =>
    instance.scrollTo(el, {
      onComplete: () => {
        if (attempt < 3 && missed()) glide(attempt + 1);
      },
    });

  // Wait a frame: called from a link click, the same click also reaches
  // Lenis's stopInertiaOnNavigate handler, which would cancel this scroll.
  requestAnimationFrame(() => glide(0));
}

/**
 * Smooth, eased wheel scrolling with Lenis. It runs on the page's native
 * scroll, so sticky sections, scroll listeners and CSS scroll-driven
 * animations keep working.
 *
 * Lenis is loaded on demand after hydration, and not at all for visitors who
 * prefer reduced motion or browse on touch screens (touch scrolling is already
 * smooth there, and Lenis leaves it native anyway).
 */
export default function SmoothScroll() {
  // Same-page links (#contact, #top…) go through scrollToElement, so they get
  // the same correction for not-yet-rendered sections, with or without Lenis.
  useEffect(() => {
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const link = event.target.closest?.('a[href^="#"]');
      const hash = link?.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      scrollToElement(target);
      history.replaceState(null, "", hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const skip =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (skip) return undefined;

    let cancelled = false;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({
        autoRaf: true,
        lerp: 0.12,
        // Same-page anchor links are handled above, not by Lenis.
        // Pause whenever something sets overflow: hidden on <html>, like the
        // welcome sequence and the image lightbox.
        autoToggle: true,
        // Momentum from the old page must not carry over after a link click.
        stopInertiaOnNavigate: true,
      });
    });

    return () => {
      cancelled = true;
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  return null;
}
