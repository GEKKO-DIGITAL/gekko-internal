"use client";

import { useEffect, useState } from "react";
import { ArrowsOutSimple, X } from "@phosphor-icons/react";

/**
 * Click-to-expand screenshot frame with an accessible fullscreen lightbox modal.
 * Reuses the shared case study lightbox styling for consistent interaction.
 *
 * @param {{ src: string, alt: string, title: string, caption?: string, tag?: string }} props
 */
export default function ExpandableImage({ src, alt, title, caption, tag }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="cs-gallery-frame cs-feature-frame-btn"
        onClick={() => setOpen(true)}
        aria-label={`Inspect ${title} full size`}
      >
        <img src={src} alt={alt} loading="lazy" />
        <span className="cs-gallery-expand" aria-hidden="true">
          <ArrowsOutSimple size={14} weight="bold" />
          Inspect full size
        </span>
      </button>

      {open ? (
        <div
          className="cs-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={() => setOpen(false)}
        >
          <div
            className="cs-lightbox-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cs-lightbox-head">
              <div>
                {tag ? <span className="cs-gallery-tag">{tag}</span> : null}
                <strong>{title}</strong>
              </div>
              <button
                type="button"
                className="cs-lightbox-close"
                onClick={() => setOpen(false)}
                aria-label="Close fullscreen preview"
              >
                <X size={18} weight="bold" />
              </button>
            </div>
            <div className="cs-lightbox-stage">
              <img src={src} alt={alt} />
            </div>
            {caption ? <p className="cs-lightbox-caption">{caption}</p> : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
