import React, { useLayoutEffect, useRef } from "react";
import { artworkPieces } from "../artwork/pieces";

function ArtworkPage() {
  const galleryRef = useRef(null);

  useLayoutEffect(() => {
    const gallery = galleryRef.current;
    if (!gallery) return;

    const cycle = gallery.children[1];
    let width = 0;

    function measure() {
      const next = cycle.getBoundingClientRect().width;
      if (!next || next === width) return;
      const progress = width ? (gallery.scrollLeft - width) / width : 0;
      width = next;
      gallery.scrollLeft = width * (1 + progress);
    }

    function wrap(position) {
      return width + ((position - width) % width + width) % width;
    }

    function wrapNativeScroll() {
      if (width && (gallery.scrollLeft < width - 1 || gallery.scrollLeft >= 2 * width)) {
        gallery.scrollLeft = wrap(gallery.scrollLeft);
      }
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(cycle);
    gallery.addEventListener("scroll", wrapNativeScroll);

    function scrollGallery(event) {
      if (event.ctrlKey || event.shiftKey) return;
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;

      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? gallery.clientWidth : 1;
      if (!width) return;
      gallery.scrollLeft = wrap(gallery.scrollLeft + event.deltaY * unit);
      event.preventDefault();
    }

    window.addEventListener("wheel", scrollGallery, { passive: false });
    return () => {
      observer.disconnect();
      gallery.removeEventListener("scroll", wrapNativeScroll);
      window.removeEventListener("wheel", scrollGallery);
    };
  }, []);

  return (
    <article className="md artwork-page">
      {artworkPieces.length === 0 ? (
        <p>Add image files (.png, .jpg, .webp, .gif) to <code className="artwork-code">src/artwork/</code>.</p>
      ) : (
        <div className="artwork-row" ref={galleryRef} role="region" aria-label="Artwork gallery" tabIndex={0}>
          {[0, 1, 2].map((copy) => (
            <div key={copy} className="artwork-cycle" aria-hidden={copy === 1 ? undefined : true}>
              {artworkPieces.map((piece) => (
                <figure key={piece.src} className="artwork-figure">
                  <img src={piece.src} alt={piece.alt} decoding="async" />
                  <figcaption>{piece.alt}</figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

export default ArtworkPage;
