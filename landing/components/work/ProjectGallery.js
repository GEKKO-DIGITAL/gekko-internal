"use client";

import { useCallback, useState } from "react";
import { ArrowsOutSimple, Check } from "@phosphor-icons/react";
import Lightbox from "./Lightbox";

/**
 * Minimal, responsive Project Gallery with full-width desktop feature view,
 * 2-column desktop screenshots, dedicated mobile responsive preview, and
 * keyboard-accessible fullscreen lightbox inspection.
 *
 * @param {{ gallery: object }} props
 */
export default function ProjectGallery({ gallery }) {
  const [activeLightbox, setActiveLightbox] = useState(null);

  const close = useCallback(() => setActiveLightbox(null), []);

  const open = (item) =>
    setActiveLightbox({
      image: item.image,
      alt: item.alt,
      title: item.title,
      caption: item.caption,
      tag: item.tag,
    });

  return (
    <>
      <div className="cs-gallery">
        {/* Full-width featured desktop screenshot */}
        {gallery.featured ? (
          <figure className="cs-gallery-featured">
            <button
              type="button"
              className="cs-gallery-frame"
              onClick={() => open(gallery.featured)}
              aria-label={`Inspect ${gallery.featured.title} full size`}
            >
              <img
                src={gallery.featured.image}
                alt={gallery.featured.alt}
                loading="lazy"
                  decoding="async"
              />
              <span className="cs-gallery-expand" aria-hidden="true">
                <ArrowsOutSimple size={14} weight="bold" />
                Inspect full size
              </span>
            </button>
            <figcaption className="cs-gallery-meta">
              <div>
                <span className="cs-gallery-tag">{gallery.featured.tag}</span>
                <h3>{gallery.featured.title}</h3>
              </div>
              <p>{gallery.featured.caption}</p>
            </figcaption>
          </figure>
        ) : null}

        {/* 2-column desktop views grid */}
        {gallery.grid?.length ? (
          <div className="cs-gallery-grid">
            {gallery.grid.map((item) => (
              <figure className="cs-gallery-item" key={item.title}>
                <button
                  type="button"
                  className="cs-gallery-frame"
                  onClick={() => open(item)}
                  aria-label={`Inspect ${item.title} full size`}
                >
                  <img src={item.image} alt={item.alt} loading="lazy"
                  decoding="async" />
                  <span className="cs-gallery-expand" aria-hidden="true">
                    <ArrowsOutSimple size={14} weight="bold" />
                    Expand
                  </span>
                </button>
                <figcaption className="cs-gallery-meta">
                  <span className="cs-gallery-tag">{item.tag}</span>
                  <h3>{item.title}</h3>
                  <p>{item.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : null}

        {/* Dedicated mobile responsive showcase */}
        {gallery.mobilePair ? (
          <div className="cs-gallery-mobile-band">
            <div className="cs-gallery-mobile-copy">
              <span className="cs-gallery-tag">{gallery.mobilePair.tag}</span>
              <h3>{gallery.mobilePair.title}</h3>
              <p>{gallery.mobilePair.caption}</p>
              {gallery.mobilePair.highlights?.length ? (
                <ul className="cs-check-list">
                  {gallery.mobilePair.highlights.map((point) => (
                    <li key={point}>
                      <Check size={14} weight="bold" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <button
              type="button"
              className="cs-gallery-phone-trigger"
              onClick={() => open(gallery.mobilePair)}
              aria-label={`Inspect ${gallery.mobilePair.title} full size`}
            >
              <div className="cs-phone-frame cs-gallery-phone-frame">
                <span className="cs-phone-island" aria-hidden="true" />
                <div className="cs-phone-screen">
                  <img
                    src={gallery.mobilePair.image}
                    alt={gallery.mobilePair.alt}
                    loading="lazy"
                  decoding="async"
                  />
                </div>
              </div>
            </button>
          </div>
        ) : null}
      </div>

      {/* Fullscreen Lightbox */}
      {activeLightbox ? (
        <Lightbox {...activeLightbox} onClose={close} />
      ) : null}
    </>
  );
}
