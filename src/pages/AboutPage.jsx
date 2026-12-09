import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Disclosure from "../components/ui/Disclosure";
import RichText from "../components/content/RichText";
import aboutProjectsDoc from "../content/about-projects.json";
import "./AboutPage.css";

const PROJECT_MEDIA = {
  "/projects/project-genie": {
    src: "/project-images/project-genie/gallery.gif",
    alt: "Project Genie hero app gallery",
    label: "Project Genie",
  },
  "/projects/fitness-for-fitbit": {
    src: "/project-images/ask-health/HealthCoach_Inline.width-2000.format-webp.webp",
    alt: "Google Health Coach personalized insights and Ask Coach",
    label: "Google Health Coach",
  },
  "/projects/pixel-watch-3": {
    src: "/project-images/fitness-for-fitbit/readiness-watch-only.png",
    alt: "Pixel Watch 3 Daily Readiness and Cardio Load",
    label: "Pixel Watch 3",
  },
  "/projects/airwallex": {
    src: "/project-images/airwallex/341bef17e0358057b64ee383adc7093d.png",
    alt: "Airwallex Payment Links experience",
    label: "Airwallex Payment Links",
  },
  "/projects/google-go": {
    src: "/project-images/google-go/341bef17e035804cbbe2c884f9c11af7.jpg",
    alt: "Google Go lightweight search app",
    label: "Google Go",
  },
};

function FeaturedProjectList({ blocks }) {
  const items = blocks.map((block) => {
    const href = block.richText?.[0]?.href || null;
    const media = href ? PROJECT_MEDIA[href] : null;
    return { block, href, media };
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const stageRef = useRef(null);
  const railRef = useRef(null);
  const frameRef = useRef(null);
  const itemRefs = useRef([]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !items.length) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const focusY = window.innerHeight * 0.45;
      let bestIndex = 0;
      let bestDist = Infinity;

      itemRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height * 0.5;
        const dist = Math.abs(center - focusY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIndex = idx;
        }
        if (!reducedMotion) {
          const offset = Math.max(-1, Math.min(1, (center - focusY) / (window.innerHeight * 0.6)));
          el.style.setProperty("--item-parallax", offset.toFixed(3));
        } else {
          el.style.setProperty("--item-parallax", "0");
        }
      });

      setActiveIndex((prev) => (prev === bestIndex ? prev : bestIndex));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [items.length]);

  useLayoutEffect(() => {
    const alignMedia = () => {
      const stage = stageRef.current;
      const rail = railRef.current;
      const frame = frameRef.current;
      const item = itemRefs.current[activeIndex];
      if (!stage || !rail || !frame || !item) return;

      const stageRect = stage.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();
      const frameHeight = frame.offsetHeight;
      const rawY = (itemRect.top + itemRect.height / 2) - stageRect.top - frameHeight / 2;
      const clampedY = Math.max(0, Math.min(Math.max(0, stageRect.height - frameHeight), rawY));
      rail.style.setProperty("--media-y", `${clampedY.toFixed(1)}px`);
    };

    alignMedia();
    window.addEventListener("resize", alignMedia, { passive: true });
    return () => window.removeEventListener("resize", alignMedia);
  }, [activeIndex, items.length]);

  const active = items[activeIndex] || items[0];
  if (!active) return null;

  return (
    <div ref={stageRef} className="home-projects-stage">
      <ul className="home-projects">
        {items.map(({ block, href, media }, idx) => {
          const isActive = idx === activeIndex;
          return (
            <li
              key={block.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              className={`home-project home-project--staged${isActive ? " home-project--active" : ""}`}
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
            >
              <div className="home-project__inner">
                <h3><RichText runs={block.richText.slice(0, 1)} /></h3>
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
                  <Link to={href} className="home-project__media-link" tabIndex={-1} aria-hidden="true">
                    <img src={media.src} alt={media.alt} loading="lazy" decoding="async" />
                  </Link>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {active.media && (
        <aside ref={railRef} className="home-projects-stage__rail" aria-live="polite">
          <div ref={frameRef} className="home-projects-stage__track">
            <Link to={active.href} className="home-projects-stage__frame" tabIndex={-1}>
              <div key={active.media.src} className="home-projects-stage__img-wrap">
                <img src={active.media.src} alt={active.media.alt} decoding="async" />
              </div>
            </Link>
          </div>
        </aside>
      )}
    </div>
  );
}

function ArchiveProjectList({ blocks }) {
  return (
    <ul className="home-projects">
      {blocks.map((block) => (
        <li key={block.id} className="home-project">
          <h3><RichText runs={block.richText.slice(0, 1)} /></h3>
          <p><RichText runs={block.richText.slice(1).map((run, index) => index === 0 ? { ...run, text: run.text.replace(/^\s*—\s*/, "") } : run)} /></p>
        </li>
      ))}
    </ul>
  );
}

function AboutPage() {
  const location = useLocation();

  const projectBlocks = (aboutProjectsDoc?.blocks || []).filter((block) => block.type === "bulleted_list_item");
  const sections = [
    { id: "projects", title: "Projects", blocks: projectBlocks.filter((block) => !block.archived) },
    { id: "archive", title: "Older Projects", blocks: projectBlocks.filter((block) => block.archived) },
  ];

  useLayoutEffect(() => {
    const sectionId = location.hash.slice(1);
    if (!["projects", "archive"].includes(sectionId)) return;
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "auto", block: "start" });
  }, [location.pathname, location.hash]);

  return (
    <article className="md about-page">
      <h1 className="about-title">
        About Annie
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
      <p className="intro-text">
        <strong>I shape product direction through design.</strong>
      </p>
      <p className="intro-text intro-text--body">
        I&apos;m a product and design leader with 10+ years across AI and consumer products. I connect emerging technology, user needs, and business opportunity to help teams decide what to build and why. I partner with PMs to shape direction and use prototypes to make possibilities tangible.
      </p>
      <p className="intro-text intro-text--body" style={{ marginTop: "1rem" }}>
        I currently lead design for Project Genie at Google Labs, drawing on a background in human-centered design and a Harvard MBA.
      </p>

      {sections.filter((section) => section.blocks.length).map((section) => (
        <section key={section.id} id={section.id} className="about-projects-section" aria-labelledby={`${section.id}-heading`}>
          {section.id === "archive" ? (
            <Disclosure id="archive-heading" label="Older Projects" heading className="disclosure--trailing">
              <ArchiveProjectList blocks={section.blocks} />
            </Disclosure>
          ) : (
            <>
              <h2 id={`${section.id}-heading`}>{section.title}</h2>
              <FeaturedProjectList blocks={section.blocks} />
            </>
          )}
        </section>
      ))}
    </article>
  );
}

export default AboutPage;
