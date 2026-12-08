import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import RichText from "../components/content/RichText";
import { getProjectDoc, projects } from "../content/projects";
import { extractDimFromCaptionRuns } from "../lib/imageDimensions";
import { buildProjectSlides, getSlideEnabledSlugs, isSlideDeckAvailable } from "../lib/projectSlides";
import "./ProjectSlidePage.css";

function formatIndex(num) {
  return String(num).padStart(2, "0");
}

function getDeckShortTitle(project) {
  if (project.slug === "fitness-for-fitbit") return "Health Coach";
  return project.title;
}

function SlideImage({ block, variant = "default" }) {
  if (!block?.url) return null;
  const { runs: captionRuns } = extractDimFromCaptionRuns(block.caption || []);
  const isPhone = block.presentation?.startsWith("phone-");

  return (
    <figure
      className={`slide-figure slide-figure--${variant}${isPhone ? " slide-figure--phone" : ""}`}
      data-no-slide-nav={captionRuns?.some((r) => r.href) ? "true" : undefined}
    >
      {isPhone ? (
        <div className={`slide-phone-frame slide-phone-frame--${block.presentation}`}>
          <img src={block.url} alt={block.alt || ""} decoding="async" />
        </div>
      ) : (
        <div className="slide-image-frame">
          <img src={block.url} alt={block.alt || ""} decoding="async" />
        </div>
      )}
      {captionRuns?.length ? (
        <figcaption className="slide-figcaption">
          <RichText runs={captionRuns} />
        </figcaption>
      ) : null}
    </figure>
  );
}

function SlideVideo({ block }) {
  if (!block?.url) return null;
  const isDirectVideo = /\.(mp4|webm|ogg|mov)(?:[?#]|$)/i.test(block.url);

  return (
    <div className="slide-video-frame" data-no-slide-nav="true">
      {isDirectVideo ? (
        <video
          src={block.url}
          autoPlay={block.autoPlay === true}
          muted={block.muted === true}
          loop={block.loop === true}
          preload="auto"
          playsInline
          controls
          aria-label={block.title || "Project demo video"}
        />
      ) : (
        <iframe
          src={block.url}
          title={block.title || "Project video"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      )}
    </div>
  );
}

function extractColumnImages(columnListBlock) {
  const images = [];
  for (const col of columnListBlock.children || []) {
    for (const child of col.children || []) {
      if (child.type === "image" && child.url) {
        images.push(child);
      }
    }
  }
  return images;
}

function SlideMedia({ block }) {
  if (!block) return null;

  if (block.type === "video") {
    return <SlideVideo block={block} />;
  }

  if (block.type === "image") {
    return <SlideImage block={block} variant="single" />;
  }

  if (block.type === "column_list") {
    const images = extractColumnImages(block);
    const isFitness = block.layout === "fitness-gallery";
    const hasPhones = images.some((img) => img.presentation?.startsWith("phone-"));
    return (
      <div
        className={`slide-media-grid${isFitness ? " slide-media-grid--fitness" : ""}${hasPhones ? " slide-media-grid--phones" : ""}`}
      >
        {images.map((img) => (
          <SlideImage
            key={img.id || img.url}
            block={img}
            variant={isFitness ? "fitness" : hasPhones ? "phone" : "grid"}
          />
        ))}
      </div>
    );
  }

  return null;
}

function SlideTextBlocks({ blocks }) {
  if (!blocks?.length) return null;
  return (
    <div className="slide-copy">
      {blocks.map((block) => {
        if (block.type === "quote") {
          return (
            <blockquote key={block.id} className="slide-quote">
              <p>
                <RichText runs={block.richText} />
              </p>
            </blockquote>
          );
        }
        return (
          <p key={block.id} className="slide-paragraph">
            <RichText runs={block.richText} />
          </p>
        );
      })}
    </div>
  );
}

function SlideLinks({ links }) {
  if (!links?.length) return null;
  return (
    <div className="slide-links" data-no-slide-nav="true">
      {links.map((block) => (
        <p key={block.id} className="slide-link-item">
          <RichText runs={block.richText} />
        </p>
      ))}
    </div>
  );
}

function SlideContent({ slide }) {
  if (slide.layout === "cover") {
    const hasMedia = Boolean(slide.media);
    return (
      <div className={`slide-layout slide-layout--cover${hasMedia ? " slide-layout--cover-split" : ""}`}>
        <div className="slide-cover__text">
          <p className="slide-eyebrow">{slide.eyebrow}</p>
          <h1 className="slide-cover__title">{slide.title}</h1>
          {slide.subtitle ? (
            <p className="slide-cover__subtitle">
              <RichText runs={slide.subtitle} />
            </p>
          ) : null}
          <SlideTextBlocks blocks={slide.body} />
          <SlideLinks links={slide.links} />
        </div>
        {hasMedia ? (
          <div className="slide-cover__media">
            <SlideMedia block={slide.media} />
          </div>
        ) : null}
      </div>
    );
  }

  if (slide.layout === "overview") {
    return (
      <div className="slide-layout slide-layout--overview">
        <div className="slide-overview__head">
          <p className="slide-eyebrow">{slide.eyebrow}</p>
          <h2 className="slide-overview__lead">
            <RichText runs={slide.lead} />
          </h2>
        </div>
        <div className="slide-overview__columns">
          {slide.columns.map((block, idx) => (
            <div key={block.id} className="slide-overview__col">
              <span className="slide-numeral" aria-hidden="true">
                {formatIndex(idx + 1)}
              </span>
              <p className="slide-paragraph">
                <RichText runs={block.richText} />
              </p>
            </div>
          ))}
        </div>
        <SlideLinks links={slide.links} />
      </div>
    );
  }

  if (slide.layout === "statement") {
    return (
      <div className="slide-layout slide-layout--statement">
        <div className="slide-statement__head">
          <div className="slide-kicker">
            {slide.badge ? <span className="slide-numeral">{slide.badge}</span> : null}
            <p className="slide-eyebrow">{slide.eyebrow}</p>
          </div>
          {slide.heading ? (
            <h2 className="slide-heading">
              <RichText runs={slide.heading} />
            </h2>
          ) : null}
        </div>
        <div className="slide-statement__body">
          <SlideTextBlocks blocks={slide.body} />
          <SlideLinks links={slide.links} />
        </div>
      </div>
    );
  }

  if (slide.layout === "split") {
    return (
      <div className="slide-layout slide-layout--split">
        <div className="slide-split__text">
          <div className="slide-kicker">
            {slide.badge ? <span className="slide-numeral">{slide.badge}</span> : null}
            <p className="slide-eyebrow">{slide.eyebrow}</p>
          </div>
          {slide.heading ? (
            <h2 className="slide-heading slide-heading--split">
              <RichText runs={slide.heading} />
            </h2>
          ) : null}
          <SlideTextBlocks blocks={slide.body} />
          <SlideLinks links={slide.links} />
        </div>
        <div className="slide-split__media">
          <SlideMedia block={slide.media} />
        </div>
      </div>
    );
  }

  if (slide.layout === "media") {
    return (
      <div className="slide-layout slide-layout--media">
        <div className="slide-media-header">
          <p className="slide-eyebrow">{slide.eyebrow}</p>
          {slide.title ? <h2 className="slide-media-title">{slide.title}</h2> : null}
        </div>
        <div className="slide-media-stage">
          <SlideMedia block={slide.media} />
        </div>
      </div>
    );
  }

  if (slide.layout === "gallery") {
    return (
      <div className="slide-layout slide-layout--gallery">
        <div className="slide-gallery__head">
          <p className="slide-eyebrow">{slide.eyebrow}</p>
          {slide.heading ? (
            <h2 className="slide-heading slide-heading--compact">
              <RichText runs={slide.heading} />
            </h2>
          ) : null}
        </div>
        <div className="slide-gallery__grid">
          {slide.items.map((item) => (
            <SlideImage key={item.id || item.url} block={item} variant="gallery" />
          ))}
        </div>
        <SlideLinks links={slide.links} />
      </div>
    );
  }

  return null;
}

export default function ProjectSlidePage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const deckRef = useRef(null);
  const touchStartRef = useRef(null);

  const project = projects.find((item) => item.slug === slug && item.published);
  const doc = getProjectDoc(slug);
  const enabled = isSlideDeckAvailable(slug);

  const slides = useMemo(() => {
    if (!project || !doc || !enabled) return [];
    return buildProjectSlides(doc, project);
  }, [doc, enabled, project]);

  const deckProjects = useMemo(() => {
    const allowed = new Set(getSlideEnabledSlugs());
    return projects.filter((item) => item.published && allowed.has(item.slug) && getProjectDoc(item.slug)?.blocks?.length);
  }, []);

  const parseInitialSlide = useCallback(() => {
    const raw = Number.parseInt(searchParams.get("s") || "1", 10);
    if (!Number.isFinite(raw) || slides.length === 0) return 0;
    return Math.min(Math.max(raw - 1, 0), slides.length - 1);
  }, [searchParams, slides.length]);

  const [currentIndex, setCurrentIndex] = useState(parseInitialSlide);
  const [transitionDir, setTransitionDir] = useState("next");
  const [restartCount, setRestartCount] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Reset slide index when navigating between different project slide decks
  useEffect(() => {
    const raw = Number.parseInt(searchParams.get("s") || "1", 10);
    const nextIdx = Number.isFinite(raw) && slides.length > 0
      ? Math.min(Math.max(raw - 1, 0), slides.length - 1)
      : 0;
    setCurrentIndex(nextIdx);
    setTransitionDir("next");
  }, [slug, slides.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync URL ?s=N without adding history entries per slide
  useEffect(() => {
    if (!slides.length) return;
    const expected = currentIndex === 0 ? null : String(currentIndex + 1);
    const currentParam = searchParams.get("s");
    if (expected !== currentParam) {
      const nextParams = new URLSearchParams(searchParams);
      if (expected) {
        nextParams.set("s", expected);
      } else {
        nextParams.delete("s");
      }
      setSearchParams(nextParams, { replace: true });
    }
  }, [currentIndex, searchParams, setSearchParams, slides.length]);

  // Update page title only when rendering an active slide deck
  useEffect(() => {
    if (!project || !enabled || slides.length === 0) return;
    const prevTitle = document.title;
    document.title = `${doc?.title || project.title} — Slides · Annie Zhou`;
    return () => {
      document.title = prevTitle;
    };
  }, [doc?.title, enabled, project, slides.length]);

  // Preload deck images so advancing slides is instantaneous
  useEffect(() => {
    if (!slides.length) return;
    const urls = new Set();
    const collect = (block) => {
      if (!block) return;
      if (block.type === "image" && block.url) urls.add(block.url);
      if (block.type === "column_list") {
        extractColumnImages(block).forEach((img) => urls.add(img.url));
      }
    };
    slides.forEach((slide) => {
      collect(slide.media);
      (slide.items || []).forEach(collect);
    });
    const preloaded = [...urls].map((url) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = url;
      return img;
    });
    return () => {
      preloaded.length = 0;
    };
  }, [slides]);

  // Track fullscreen state
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const totalSlides = slides.length;
  const safeIndex = Math.min(currentIndex, Math.max(totalSlides - 1, 0));
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === totalSlides - 1;

  const goTo = useCallback(
    (nextIndex) => {
      if (totalSlides === 0) return;
      const clamped = Math.min(Math.max(nextIndex, 0), totalSlides - 1);
      setCurrentIndex((prev) => {
        if (clamped === prev) return prev;
        setTransitionDir(clamped > prev ? "next" : "prev");
        return clamped;
      });
    },
    [totalSlides]
  );

  const goNext = useCallback(() => {
    if (safeIndex < totalSlides - 1) {
      setTransitionDir("next");
      setCurrentIndex(safeIndex + 1);
    }
  }, [safeIndex, totalSlides]);

  const goPrev = useCallback(() => {
    if (safeIndex > 0) {
      setTransitionDir("prev");
      setCurrentIndex(safeIndex - 1);
    }
  }, [safeIndex]);

  const restart = useCallback(() => {
    setTransitionDir("reset");
    setCurrentIndex(0);
    setRestartCount((count) => count + 1);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenEnabled) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      deckRef.current?.requestFullscreen?.().catch(() => {});
    }
  }, []);

  // Keyboard navigation
  useEffect(() => {
    if (!totalSlides) return;

    const onKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable) {
        return;
      }

      if (event.key === "ArrowRight" || event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        goNext();
        return;
      }

      if (event.key === " " || event.code === "Space") {
        // Don't hijack Space when focused on interactive buttons, links, or media controls
        if (tag === "button" || tag === "a" || tag === "video") return;
        event.preventDefault();
        if (event.shiftKey) goPrev();
        else goNext();
        return;
      }

      if (event.key === "ArrowLeft" || event.key === "ArrowUp" || event.key === "PageUp" || event.key === "Backspace") {
        event.preventDefault();
        goPrev();
        return;
      }

      if (event.key === "Home" || event.key === "r" || event.key === "R") {
        event.preventDefault();
        restart();
        return;
      }

      if (event.key === "End") {
        event.preventDefault();
        goTo(totalSlides - 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, goTo, restart, totalSlides]);

  if (!project || !doc?.blocks?.length) {
    return <Navigate to="/" replace />;
  }

  if (!enabled || totalSlides === 0) {
    return <Navigate to={`/projects/${slug}`} replace />;
  }

  const activeSlide = slides[safeIndex];

  const handleStageClick = (event) => {
    if (window.getSelection?.()?.toString().trim()) return;
    if (event.target.closest("a, button, video, iframe, input, textarea, [data-no-slide-nav]")) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const relativeX = (event.clientX - rect.left) / rect.width;
    if (relativeX < 0.24) {
      goPrev();
    } else {
      goNext();
    }
  };

  const handleTouchStart = (event) => {
    if (event.touches.length !== 1) return;
    touchStartRef.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  };

  const handleTouchEnd = (event) => {
    if (!touchStartRef.current || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = event.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  return (
    <div
      ref={deckRef}
      className="slide-deck"
      role="region"
      aria-roledescription="presentation"
      aria-label={`${doc.title || project.title} presentation`}
    >
      <header className="slide-topbar">
        <div className="slide-topbar__left">
          <Link id="slide-back-link" className="slide-back-link" to={`/projects/${slug}`}>
            <span aria-hidden="true">←</span>
            <span>Case study</span>
          </Link>
        </div>

        <nav className="slide-deck-switcher" aria-label="Presentation decks">
          {deckProjects.map((item) => {
            const active = item.slug === slug;
            return (
              <Link
                key={item.slug}
                to={`/projects/${item.slug}/slide`}
                className={`slide-deck-switcher__link${active ? " slide-deck-switcher__link--active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                {getDeckShortTitle(item)}
              </Link>
            );
          })}
        </nav>

        <div className="slide-topbar__right">
          <span className="slide-counter" aria-live="polite" aria-atomic="true">
            {formatIndex(safeIndex + 1)} <span className="slide-counter__sep">/</span> {formatIndex(totalSlides)}
          </span>
          {typeof document !== "undefined" && document.fullscreenEnabled ? (
            <button
              id="slide-fullscreen"
              type="button"
              className="slide-icon-btn"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          ) : null}
        </div>
      </header>

      <main
        className="slide-stage"
        onClick={handleStageClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <button
          type="button"
          className="slide-edge-nav slide-edge-nav--prev"
          onClick={(e) => {
            e.stopPropagation();
            goPrev();
          }}
          disabled={isFirst}
          aria-label="Previous slide"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M12.5 4.5L7 10l5.5 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <section
          key={`${slug}-${activeSlide.id}-${restartCount}`}
          className={`slide-canvas slide-canvas--${transitionDir}`}
          aria-roledescription="slide"
          aria-label={`Slide ${safeIndex + 1} of ${totalSlides}: ${activeSlide.label}`}
        >
          <SlideContent slide={activeSlide} />
        </section>

        <button
          type="button"
          className="slide-edge-nav slide-edge-nav--next"
          onClick={(e) => {
            e.stopPropagation();
            goNext();
          }}
          disabled={isLast}
          aria-label="Next slide"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M7.5 4.5L13 10l-5.5 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </main>

      <footer className="slide-footer">
        <div className="slide-progress" role="tablist" aria-label="Slide navigation">
          {slides.map((slide, idx) => {
            const isCurrent = idx === safeIndex;
            const isPast = idx < safeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Slide ${idx + 1} of ${totalSlides}: ${slide.label}`}
                title={`${formatIndex(idx + 1)} · ${slide.label}`}
                className={`slide-progress__seg${isCurrent ? " slide-progress__seg--active" : ""}${isPast ? " slide-progress__seg--past" : ""}`}
                onClick={() => goTo(idx)}
              />
            );
          })}
        </div>

        <div className="slide-controls">
          <div className="slide-controls__meta">
            <span className="slide-controls__label">{activeSlide.label}</span>
            <span className="slide-controls__hint" aria-hidden="true">
              ← → or click · R to restart
            </span>
          </div>

          <div className="slide-controls__actions">
            <button
              id="slide-restart"
              type="button"
              className={`slide-btn slide-btn--restart${isLast ? " slide-btn--accent" : ""}`}
              onClick={restart}
              aria-label="Restart presentation from slide 1"
              title="Restart (R)"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M2.75 7.5a5.25 5.25 0 1 1 1.35 3.55M2.75 3.75v3.75H6.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Restart</span>
            </button>

            <div className="slide-nav-group">
              <button
                id="slide-prev"
                type="button"
                className="slide-btn slide-btn--nav"
                onClick={goPrev}
                disabled={isFirst}
                aria-label="Previous slide"
                title="Previous (←)"
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M10 3.5L5.5 8l4.5 4.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Prev</span>
              </button>

              <button
                id="slide-next"
                type="button"
                className="slide-btn slide-btn--nav"
                onClick={goNext}
                disabled={isLast}
                aria-label="Next slide"
                title="Next (→)"
              >
                <span>Next</span>
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
