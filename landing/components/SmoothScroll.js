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
  if (!lenis) {
    el.scrollIntoView();
    return;
  }
  // Wait a frame: called from a link click, the same click also reaches
  // Lenis's stopInertiaOnNavigate handler, which would cancel this scroll.
  const instance = lenis;
  requestAnimationFrame(() => instance.scrollTo(el));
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
        // Same-page anchor links (#top, #work…) glide too; Lenis honours
        // scroll-padding-top, so targets stop below the navbar.
        anchors: true,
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
