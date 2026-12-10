import React, { useLayoutEffect, useRef } from "react";
import { artworkPieces } from "../artwork/pieces";

function ArtworkPage() {
  const galleryRef = useRef(null);

  useLayoutEffect(() => {
    const gallery = galleryRef.current;
    if (!gallery) return;

    const cycle = gallery.children[1];
    let width = 0;
    let activePointerId = null;
    let lastX = 0;
    let lastTime = 0;
    let scrollPos = 0;
    let velocity = 0;
    let momentumFrame = null;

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

    function stopMomentum() {
      if (momentumFrame !== null) {
        cancelAnimationFrame(momentumFrame);
        momentumFrame = null;
      }
      velocity = 0;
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
      stopMomentum();
      gallery.scrollLeft = wrap(gallery.scrollLeft + event.deltaY * unit);
      event.preventDefault();
    }

    function onPointerDown(event) {
      if (event.pointerType === "touch" || event.button !== 0 || !width) return;
      stopMomentum();
      activePointerId = event.pointerId;
      lastX = event.clientX;
      lastTime = performance.now();
      scrollPos = gallery.scrollLeft;
      velocity = 0;
      gallery.classList.add("is-dragging");
      gallery.setPointerCapture(event.pointerId);
    }

    function onPointerMove(event) {
      if (event.pointerId !== activePointerId || !width) return;
      const now = performance.now();
      const dx = event.clientX - lastX;
      const dt = now - lastTime;
      lastX = event.clientX;
      lastTime = now;

      scrollPos = wrap(scrollPos - dx);
      gallery.scrollLeft = scrollPos;

      if (dt > 0) {
        const instantVelocity = dx / dt;
        velocity = velocity * 0.4 + instantVelocity * 0.6;
      }
    }

    function startMomentum() {
      const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion || Math.abs(velocity) < 0.08) {
        velocity = 0;
        return;
      }

      let previousTime = performance.now();
      function step(now) {
        const dt = Math.min(now - previousTime, 32);
        previousTime = now;
        if (!width || Math.abs(velocity) < 0.02) {
          stopMomentum();
          return;
        }
        scrollPos = wrap(scrollPos - velocity * dt);
        gallery.scrollLeft = scrollPos;
        velocity *= Math.exp(-0.0045 * dt);
        momentumFrame = requestAnimationFrame(step);
      }
      momentumFrame = requestAnimationFrame(step);
    }

    function endDrag(event, coast = true) {
      if (event.pointerId !== activePointerId) return;
      activePointerId = null;
      gallery.classList.remove("is-dragging");
      if (gallery.hasPointerCapture(event.pointerId)) {
        gallery.releasePointerCapture(event.pointerId);
      }
      if (coast && performance.now() - lastTime < 80) {
        startMomentum();
      } else {
        velocity = 0;
      }
    }

    function onPointerUp(event) {
      endDrag(event, true);
    }

    function onPointerCancel(event) {
      endDrag(event, false);
    }

    gallery.addEventListener("pointerdown", onPointerDown);
    gallery.addEventListener("pointermove", onPointerMove);
    gallery.addEventListener("pointerup", onPointerUp);
    gallery.addEventListener("pointercancel", onPointerCancel);
    gallery.addEventListener("lostpointercapture", onPointerCancel);
    window.addEventListener("wheel", scrollGallery, { passive: false });
    return () => {
      stopMomentum();
      gallery.classList.remove("is-dragging");
      observer.disconnect();
      gallery.removeEventListener("scroll", wrapNativeScroll);
      gallery.removeEventListener("pointerdown", onPointerDown);
      gallery.removeEventListener("pointermove", onPointerMove);
      gallery.removeEventListener("pointerup", onPointerUp);
      gallery.removeEventListener("pointercancel", onPointerCancel);
      gallery.removeEventListener("lostpointercapture", onPointerCancel);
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
                  <img src={piece.src} alt={piece.alt} decoding="async" draggable={false} />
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
