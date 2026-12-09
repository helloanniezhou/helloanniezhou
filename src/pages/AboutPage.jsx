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
  const runwayRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    if (!runway || !stage || !items.length) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = runway.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      const scaled = raw * items.length;
      const nextIndex = Math.min(items.length - 1, Math.floor(scaled));
      const localProgress = Math.min(1, Math.max(0, scaled - nextIndex));

      if (!reducedMotion) {
        stage.style.setProperty("--chapter-progress", localProgress.toFixed(3));
      } else {
        stage.style.setProperty("--chapter-progress", "0.5");
      }

      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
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

  const jumpToProject = (idx) => {
    const runway = runwayRef.current;
    if (!runway) return;
    const runwayTop = runway.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
    const targetY = runwayTop + ((idx + 0.15) / items.length) * scrollable;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const active = items[activeIndex] || items[0];
  if (!active) return null;

  return (
    <>
      <div
        ref={runwayRef}
        className="home-projects-scrolly"
        style={{ "--project-count": items.length }}
      >
        <div ref={stageRef} className="home-projects-scrolly__sticky">
          <div className="home-projects-scrolly__copy">
            <div className="home-projects-scrolly__steps" aria-label="Featured projects">
              {items.map((item, idx) => (
                <button
                  key={item.block.id}
                  type="button"
                  className={`home-projects-scrolly__step${idx === activeIndex ? " is-active" : ""}`}
                  onClick={() => jumpToProject(idx)}
                  aria-label={`Jump to ${item.media?.label || `project ${idx + 1}`}`}
                  aria-current={idx === activeIndex ? "step" : undefined}
                />
              ))}
              <span className="home-projects-scrolly__counter">
                0{activeIndex + 1} / 0{items.length}
              </span>
            </div>

            <div key={active.block.id} className="home-projects-scrolly__text">
              <h3><RichText runs={active.block.richText.slice(0, 1)} /></h3>
              <p>
                <RichText
                  runs={active.block.richText
                    .slice(1)
                    .map((run, index) =>
                      index === 0 ? { ...run, text: run.text.replace(/^\s*—\s*/, "") } : run
                    )}
                />
              </p>
            </div>
          </div>

          <div className="home-projects-scrolly__media">
            {active.media && (
              <Link to={active.href} className="home-projects-stage__frame" tabIndex={-1}>
                <div key={active.media.src} className="home-projects-stage__img-wrap">
                  <img src={active.media.src} alt={active.media.alt} decoding="async" />
                </div>
              </Link>
            )}
          </div>
        </div>
      </div>

      <ul className="home-projects home-projects--mobile">
        {items.map(({ block, href, media }) => (
          <li key={block.id} className="home-project">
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
            {media && (
              <div className="home-project__inline-media">
                <Link to={href} className="home-project__media-link" tabIndex={-1} aria-hidden="true">
                  <img src={media.src} alt={media.alt} loading="lazy" decoding="async" />
                </Link>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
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
