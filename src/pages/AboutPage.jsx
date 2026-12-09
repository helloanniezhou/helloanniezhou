import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Disclosure from "../components/ui/Disclosure";
import RichText from "../components/content/RichText";
import aboutProjectsDoc from "../content/about-projects.json";
import "./AboutPage.css";

const PROJECT_PREVIEWS = {
  "/projects/project-genie": {
    src: "/project-images/project-genie/gallery.gif",
    alt: "Project Genie hero app gallery preview",
  },
  "/projects/fitness-for-fitbit": {
    src: "/project-images/ask-health/HealthCoach_Inline.width-2000.format-webp.webp",
    alt: "Google Health Coach preview",
  },
  "/projects/pixel-watch-3": {
    src: "/project-images/fitness-for-fitbit/readiness-watch-only.png",
    alt: "Pixel Watch 3 Daily Readiness preview",
  },
  "/projects/airwallex": {
    src: "/project-images/airwallex/341bef17e0358057b64ee383adc7093d.png",
    alt: "Airwallex Payment Links preview",
  },
  "/projects/google-go": {
    src: "/project-images/google-go/341bef17e035804cbbe2c884f9c11af7.jpg",
    alt: "Google Go preview",
  },
};

function FloatingProjectPreview({ active, pointerRef }) {
  const cardRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const card = cardRef.current;
    if (!card) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let x = pointerRef.current.x;
    let y = pointerRef.current.y;
    let vx = 0;

    function clampPos(targetX, targetY) {
      const w = 296;
      const h = 190;
      const pad = 16;
      const maxX = Math.max(pad, window.innerWidth - w - pad);
      const maxY = Math.max(pad, window.innerHeight - h - pad);
      const desiredX = targetX + 24;
      const desiredY = targetY - h * 0.55;
      return {
        cx: Math.min(Math.max(desiredX, pad), maxX),
        cy: Math.min(Math.max(desiredY, pad), maxY),
      };
    }

    const initial = clampPos(x, y);
    x = initial.cx;
    y = initial.cy;
    card.style.transform = `translate3d(${x}px, ${y}px, 0)`;

    if (reducedMotion) return;

    function tick() {
      const { cx, cy } = clampPos(pointerRef.current.x, pointerRef.current.y);
      const dx = cx - x;
      const dy = cy - y;
      vx = vx * 0.72 + dx * 0.28;
      x += dx * 0.16;
      y += dy * 0.16;
      const tilt = Math.max(-7, Math.min(7, vx * 0.18));
      card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      rafId = window.requestAnimationFrame(tick);
    }

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, pointerRef]);

  return (
    <div
      ref={cardRef}
      className={`home-preview-float${active ? " home-preview-float--visible" : ""}`}
      aria-hidden="true"
    >
      {active && (
        <div key={active.src} className="home-preview-float__inner">
          <img src={active.src} alt={active.alt} decoding="async" />
        </div>
      )}
    </div>
  );
}

function ProjectList({ blocks, onPreviewStart, onPreviewMove, onPreviewEnd }) {
  return (
    <ul className="home-projects">
      {blocks.map((block) => {
        const href = block.richText?.[0]?.href;
        const preview = href ? PROJECT_PREVIEWS[href] : null;
        return (
          <li key={block.id} className="home-project">
            <h3
              className={preview ? "home-project__title--has-preview" : undefined}
              onMouseEnter={preview ? (e) => onPreviewStart(preview, e) : undefined}
              onMouseMove={preview ? onPreviewMove : undefined}
              onMouseLeave={preview ? onPreviewEnd : undefined}
              onFocus={preview ? (e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                onPreviewStart(preview, { clientX: rect.right, clientY: rect.top + rect.height / 2 });
              } : undefined}
              onBlur={preview ? onPreviewEnd : undefined}
            >
              <RichText runs={block.richText.slice(0, 1)} />
            </h3>
            <p><RichText runs={block.richText.slice(1).map((run, index) => index === 0 ? { ...run, text: run.text.replace(/^\s*—\s*/, "") } : run)} /></p>
          </li>
        );
      })}
    </ul>
  );
}

function AboutPage() {
  const location = useLocation();
  const [activePreview, setActivePreview] = useState(null);
  const pointerRef = useRef({ x: 0, y: 0 });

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

  function handlePreviewStart(preview, event) {
    pointerRef.current = { x: event.clientX, y: event.clientY };
    setActivePreview(preview);
  }

  function handlePreviewMove(event) {
    pointerRef.current = { x: event.clientX, y: event.clientY };
  }

  function handlePreviewEnd() {
    setActivePreview(null);
  }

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
              <ProjectList
                blocks={section.blocks}
                onPreviewStart={handlePreviewStart}
                onPreviewMove={handlePreviewMove}
                onPreviewEnd={handlePreviewEnd}
              />
            </Disclosure>
          ) : (
            <>
              <h2 id={`${section.id}-heading`}>{section.title}</h2>
              <ProjectList
                blocks={section.blocks}
                onPreviewStart={handlePreviewStart}
                onPreviewMove={handlePreviewMove}
                onPreviewEnd={handlePreviewEnd}
              />
            </>
          )}
        </section>
      ))}

      <FloatingProjectPreview active={activePreview} pointerRef={pointerRef} />
    </article>
  );
}

export default AboutPage;
