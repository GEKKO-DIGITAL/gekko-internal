"use client";

import { useCallback, useState } from "react";
import { ArrowsOutSimple } from "@phosphor-icons/react";
import Lightbox from "./Lightbox";

/**
 * Click-to-expand screenshot frame that opens the shared fullscreen lightbox.
 *
 * @param {{ src: string, alt: string, title: string, caption?: string, tag?: string }} props
 */
export default function ExpandableImage({ src, alt, title, caption, tag }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        type="button"
        className="cs-gallery-frame cs-feature-frame-btn"
        onClick={() => setOpen(true)}
        aria-label={`Inspect ${title} full size`}
      >
        <img src={src} alt={alt} loading="lazy" decoding="async" />
        <span className="cs-gallery-expand" aria-hidden="true">
          <ArrowsOutSimple size={14} weight="bold" />
          Inspect full size
        </span>
      </button>

      {open ? (
        <Lightbox
          image={src}
          alt={alt}
          title={title}
          caption={caption}
          tag={tag}
          onClose={close}
        />
      ) : null}
    </>
  );
}
