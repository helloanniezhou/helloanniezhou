import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import RichText from "../components/content/RichText";
import aboutProjectsDoc from "../content/about-projects.json";
import "./AboutPage.css";

const PROJECT_MEDIA = {
  "/project-genie": {
    src: "/project-images/project-genie/gallery.gif",
    alt: "Project Genie hero app gallery",
    label: "Project Genie",
  },
  "/google-health": {
    src: "/project-images/ask-health/Ask_Coach.width-1000.format-webp.webp",
    alt: "Google Health Coach Ask Coach experience",
    label: "Google Health Coach",
  },
  "/pixel-watch-3": {
    src: "/project-images/fitness-for-fitbit/pixel-watch-3-running-features.avif",
    alt: "Pixel Watch 3 running and fitness features",
    label: "Pixel Watch 3",
  },
  "/airwallex": {
    src: "/project-images/airwallex/341bef17e0358057b64ee383adc7093d.png",
    alt: "Airwallex Payment Links experience",
    label: "Airwallex Payment Links",
  },
  "/google-go": {
    src: "/project-images/google-go/341bef17e035804cbbe2c884f9c11af7.jpg",
    alt: "Google Go lightweight search app",
    label: "Google Go",
  },
  "Google Pay": {
    src: "/project-images/google-pay/googlepay.png",
    alt: "Google Pay redesigned Plex account and savings goals screens",
    label: "Google Pay",
  },
  "Google Assistant": {
    src: "/project-images/google-home/GoogleHome_TA.webp",
    alt: "Google Home smart speaker powered by Google Assistant",
    label: "Google Assistant",
  },
};

function FeaturedProjectList({ blocks }) {
  const items = blocks.map((block) => {
    const href = block.richText?.[0]?.href || null;
    const name = block.richText?.[0]?.text?.trim() || null;
    const media = (href && PROJECT_MEDIA[href]) || (name && PROJECT_MEDIA[name]) || null;
    return { block, href, media };
  });

  const [activeIndex, setActiveIndex] = useState(null);
  const [hoverIndex, setHoverIndex] = useState(null);
  const runwayRef = useRef(null);
  const stageRef = useRef(null);
  const listViewportRef = useRef(null);
  const lastPointerRef = useRef({ x: null, y: null });

  const handlePointerActivate = (idx, event) => {
    const { clientX, clientY } = event;
    if (lastPointerRef.current.x === clientX && lastPointerRef.current.y === clientY) return;
    lastPointerRef.current = { x: clientX, y: clientY };
    setHoverIndex((prev) => (prev === idx ? prev : idx));
  };

  useEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    if (!runway || !stage || !items.length) return;

    let rafId = 0;
    let lastScrollY = window.scrollY;

    const update = () => {
      rafId = 0;
      const rect = runway.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      const nextIndex = rect.top <= 1
        ? Math.min(items.length - 1, Math.floor(raw * items.length))
        : null;

      const viewport = listViewportRef.current;
      if (viewport) {
        const isDesktop = window.innerWidth > 900;
        const overflow = isDesktop ? Math.max(0, viewport.scrollHeight - viewport.clientHeight) : 0;
        viewport.scrollTop = overflow > 0 ? raw * overflow : 0;
      }

      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    const onScroll = () => {
      if (window.scrollY !== lastScrollY) {
        lastScrollY = window.scrollY;
        setHoverIndex(null);
      }
      scheduleUpdate();
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [items.length]);

  const currentIndex = hoverIndex ?? activeIndex;
  const active = items[currentIndex ?? 0] || items[0];
  if (!active) return null;

  return (
    <div
      ref={runwayRef}
      className="home-projects-runway"
      style={{ "--project-count": items.length }}
    >
      <div ref={stageRef} className="home-projects-stage">
        <div className="home-projects-stage__list-col">
          <div ref={listViewportRef} className="home-projects-stage__list-viewport">
            <ul
              className="home-projects home-projects--compact"
              onMouseLeave={() => setHoverIndex(null)}
            >
            {items.map(({ block, href, media }, idx) => {
              const isActive = idx === currentIndex;
              return (
                <li
                  key={block.id}
                  className={`home-project home-project--staged${href ? " home-project--linkable" : ""}${isActive ? " home-project--active" : ""}`}
                  onMouseEnter={(e) => handlePointerActivate(idx, e)}
                  onMouseMove={(e) => handlePointerActivate(idx, e)}
                  onFocus={() => setHoverIndex(idx)}
                  onBlur={() => setHoverIndex(null)}
                >
                  <div className="home-project__inner">
                    <div className="home-project__header">
                      <h3><RichText runs={block.richText.slice(0, 1)} /></h3>
                      {block.year && <span className="home-project__year">{block.year}</span>}
                    </div>
                    <p>
                      <RichText
                        runs={block.richText
                          .slice(1)
                          .map((run, index) =>
                            index === 0 ? { ...run, text: run.text.replace(/^\s*—\s*/, "") } : run
                          )}
                      />
                    </p>
                  </div>
                  {media && (
                    <div className="home-project__inline-media">
                      {href ? (
                        <Link to={href} className="home-project__media-link" tabIndex={-1} aria-hidden="true">
                          <img src={media.src} alt={media.alt} loading="lazy" decoding="async" />
                        </Link>
                      ) : (
                        <div className="home-project__media-link">
                          <img src={media.src} alt={media.alt} loading="lazy" decoding="async" />
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
            </ul>
          </div>
        </div>

        {active.media && (
          <aside className="home-projects-stage__sticky" aria-live="polite">
            {active.href ? (
              <Link to={active.href} className="home-projects-stage__frame" tabIndex={-1}>
                <div key={active.media.src} className="home-projects-stage__img-wrap">
                  <img src={active.media.src} alt={active.media.alt} decoding="async" />
                </div>
              </Link>
            ) : (
              <div className="home-projects-stage__frame">
                <div key={active.media.src} className="home-projects-stage__img-wrap">
                  <img src={active.media.src} alt={active.media.alt} decoding="async" />
                </div>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

function AboutPage() {
  const location = useLocation();

  const projectBlocks = (aboutProjectsDoc?.blocks || []).filter((block) => block.type === "bulleted_list_item");

  useLayoutEffect(() => {
    const sectionId = location.hash.slice(1);
    if (!["projects", "archive", "side-projects"].includes(sectionId)) return;
    document.getElementById(sectionId === "archive" ? "projects" : sectionId)?.scrollIntoView({ behavior: "auto", block: "start" });
  }, [location.pathname, location.hash]);

  return (
    <article className="md about-page">
      <div className="about-hero">
        <div className="about-hero__copy">
          <h1 className="about-title">
            About Annie Ye Zhou
            <svg className="about-title__look" viewBox="0 0 39 38" aria-hidden="true" focusable="false">
              <g className="look-open">
                <use href="/cursors/look.svg#left-outline" />
                <use href="/cursors/look.svg#right-outline" />
                <g className="look-pupils">
                  <use href="/cursors/look.svg#left-pupil" />
                  <use href="/cursors/look.svg#right-pupil" />
                </g>
              </g>
              <path className="look-lids" d="M3 23 Q8 29 15 23 M15 25 Q22 32 32 25" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <use href="/cursors/look.svg#left-brow" />
              <use href="/cursors/look.svg#right-brow" />
            </svg>
          </h1>
          <p className="intro-text intro-text--body">
            I&apos;m a product and design leader with 10+ years building AI and consumer products—from Google Assistant and emerging-market apps to wearables like Pixel Watch. I connect emerging technology, user needs, and business opportunity to help teams decide what to build and why, using prototypes to turn early possibilities into clear product direction.
          </p>
          <p className="intro-text intro-text--body" style={{ marginTop: "1rem" }}>
            Today, I lead design for Project Genie at Google Labs, bringing together a background in human-centered design and a Harvard MBA.
          </p>
          <p className="intro-text intro-text--body" style={{ marginTop: "1rem" }}>
            Feel free to reach out at{" "}
            <a href="mailto:anniezhou.red@gmail.com">anniezhou.red@gmail.com</a> or connect with me on{" "}
            <a href="https://www.linkedin.com/in/annieyezhou/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>.
          </p>
        </div>

        <div className="about-hero__portrait">
          <figure className="about-portrait-frame">
            <img src="/profile-photo.jpg" alt="Annie Ye Zhou" decoding="async" />
            <figcaption className="about-portrait-caption">
              I shape product direction through design.
            </figcaption>
          </figure>
        </div>
      </div>

      {projectBlocks.length > 0 && (
        <section id="projects" className="about-projects-section" aria-label="Projects">
          <FeaturedProjectList blocks={projectBlocks} />
        </section>
      )}
      <section id="side-projects" className="about-projects-section" aria-labelledby="side-projects-heading">
        <h2 id="side-projects-heading">Side projects</h2>
        <div className="home-project calendar-project">
          <div>
            <div className="home-project__header">
              <h3>
                <a href="/side-projects/ai-2026.html">A year in what people could do with AI</a>
              </h3>
              <span className="home-project__year">2026</span>
            </div>
            <p>I paired 69 AI releases with surreal images and a sentence about what each one let people do. Scroll through the year, one day at a time.</p>
          </div>
          <img src="/side-projects/ai-2026.webp" width="492" height="420" loading="lazy"
            alt="A man naps in the garden while his shadow keeps typing." />
        </div>
      </section>
    </article>
  );
}

export default AboutPage;
