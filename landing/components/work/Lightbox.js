"use client";

import { useEffect, useRef } from "react";
import { X } from "@phosphor-icons/react";

/**
 * Fullscreen screenshot preview shared by the case study images.
 * While open it locks page scroll, moves focus to the close button,
 * closes on Escape or a backdrop click, and gives focus back on close.
 *
 * @param {{ image: string, alt: string, title: string, caption?: string, tag?: string, onClose: () => void }} props
 */
export default function Lightbox({ image, alt, title, caption, tag, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    // Locking <html> also pauses smooth scrolling (Lenis autoToggle).
    const root = document.documentElement;
    const { overflow } = root.style;
    root.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      // The close button is the only control inside, so Tab stays on it.
      if (e.key === "Tab") {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      root.style.overflow = overflow;
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [onClose]);

  return (
    <div
      className="cs-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div className="cs-lightbox-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="cs-lightbox-head">
          <div>
            {tag ? <span className="cs-gallery-tag">{tag}</span> : null}
            <strong>{title}</strong>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="cs-lightbox-close"
            onClick={onClose}
            aria-label="Close fullscreen preview"
          >
            <X size={18} weight="bold" />
          </button>
        </div>
        <div className="cs-lightbox-stage">
          <img src={image} alt={alt} />
        </div>
        {caption ? <p className="cs-lightbox-caption">{caption}</p> : null}
      </div>
    </div>
  );
}
