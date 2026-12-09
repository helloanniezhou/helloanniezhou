import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import ContentBlocks from "../components/content/ContentBlocks";
import { getProjectDoc, projects } from "../content/projects";
import "./ProjectSlides.css";

function isNonEmptyBlock(block) {
  if (!block || block.unsupported) return false;
  if (block.type === "paragraph" && !block.richText?.length) return false;
  if (block.type === "heading_3" && !block.richText?.length) return false;
  return true;
}

function buildSlidesFromDoc(doc, project) {
  const blocks = (doc?.blocks || []).filter(isNonEmptyBlock);
  if (!blocks.length) return [];

  const title = doc.title || project?.title || "";
  const subtitle = doc.slides?.[0]?.body || "";
  const hasSpreads = blocks.some((b) => b.type === "column_list" && b.layout === "spread");

  const slides = [];

  if (hasSpreads) {
    const isSectionStart = (b) =>
      (b.type === "column_list" && (b.layout === "spread" || b.layout === "cards-2" || b.layout === "cards-3")) ||
      b.type === "quote" ||
      b.type === "label";

    let i = 0;
    const introBlocks = [];
    while (i < blocks.length && !isSectionStart(blocks[i])) {
      introBlocks.push(blocks[i]);
      i += 1;
    }

    const heroIdx = introBlocks.findIndex((b) => b.type === "video" || b.type === "image");
    const heroBlock = heroIdx >= 0 ? introBlocks[heroIdx] : null;
    const introCopyBlocks = introBlocks.filter((_, idx) => idx !== heroIdx);

    slides.push({
      id: "cover",
      kind: "cover",
      title,
      subtitle,
      heroBlock,
      blocks: introCopyBlocks,
    });

    while (i < blocks.length) {
      const current = blocks[i];
      if (current.type === "column_list" && current.layout === "spread") {
        slides.push({ id: current.id, kind: "spread", blocks: [current] });
        i += 1;
      } else if (current.type === "quote") {
        slides.push({ id: current.id, kind: "quote", blocks: [current] });
        i += 1;
      } else if (current.type === "label" && blocks[i + 1]?.type === "column_list") {
        slides.push({ id: current.id, kind: "section", blocks: [current, blocks[i + 1]] });
        i += 2;
      } else {
        const group = [current];
        i += 1;
        while (i < blocks.length && !isSectionStart(blocks[i])) {
          group.push(blocks[i]);
          i += 1;
        }
        slides.push({ id: group[0].id, kind: "section", blocks: group });
      }
    }
    return slides;
  }

  // Fallback for projects without `spread` blocks: split into cover + heading sections.
  let i = 0;
  const introBlocks = [];
  while (i < blocks.length && blocks[i].type !== "divider" && blocks[i].type !== "heading_3") {
    introBlocks.push(blocks[i]);
    i += 1;
  }
  const heroIdx = introBlocks.findIndex((b) => b.type === "video" || b.type === "image");
  const heroBlock = heroIdx >= 0 ? introBlocks[heroIdx] : null;
  const introCopyBlocks = introBlocks.filter((_, idx) => idx !== heroIdx);
  slides.push({
    id: "cover",
    kind: "cover",
    title,
    subtitle,
    heroBlock,
    blocks: introCopyBlocks,
  });

  while (i < blocks.length) {
    if (blocks[i].type === "divider") {
      i += 1;
      continue;
    }
    const group = [blocks[i]];
    i += 1;
    while (i < blocks.length && blocks[i].type !== "divider" && blocks[i].type !== "heading_3") {
      group.push(blocks[i]);
      i += 1;
    }
    slides.push({ id: group[0].id, kind: "section", blocks: group });
  }

  return slides;
}

export default function ProjectSlides() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const project = projects.find((item) => item.slug === slug && item.published);
  const doc = getProjectDoc(slug);
  const slides = useMemo(() => buildSlidesFromDoc(doc, project), [doc, project]);
  const [index, setIndex] = useState(0);
  const stageRef = useRef(null);

  const count = slides.length;
  const safeIndex = Math.min(index, Math.max(0, count - 1));

  useEffect(() => {
    setIndex(0);
  }, [slug]);

  useEffect(() => {
    stageRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }, [safeIndex]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      if (event.key === "Escape") {
        event.preventDefault();
        navigate(`/projects/${slug}`);
        return;
      }

      if (event.shiftKey) return;

      const step = {
        ArrowLeft: -1,
        ArrowUp: -1,
        PageUp: -1,
        ArrowRight: 1,
        ArrowDown: 1,
        PageDown: 1,
      }[event.key];

      if (step) {
        event.preventDefault();
        setIndex((i) => Math.max(0, Math.min(count - 1, i + step)));
      } else if (event.key === "Home") {
        event.preventDefault();
        setIndex(0);
      } else if (event.key === "End") {
        event.preventDefault();
        setIndex(count - 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [count, navigate, slug]);

  if (!project || !count) return <Navigate to={`/projects/${slug}`} replace />;

  const slide = slides[safeIndex];
  const projectTitle = doc?.title || project.title;

  function onStageClick(event) {
    if (
      event.target.closest("a, button, details, summary, video, iframe, input, textarea, select") ||
      window.getSelection()?.toString()
    ) {
      return;
    }
    const step = event.clientX < window.innerWidth / 2 ? -1 : 1;
    setIndex((i) => Math.max(0, Math.min(count - 1, i + step)));
  }

  return (
    <main className="project-slides" aria-label={`${projectTitle} presentation`}>
      <header className="project-slides__header">
        <Link className="project-slides__back" to={`/projects/${slug}`}>
          <span aria-hidden="true">←</span> Back <kbd>Esc</kbd>
        </Link>
        <span className="project-slides__title">{projectTitle}</span>
      </header>

      <section
        ref={stageRef}
        key={slide.id}
        className={`slide-stage slide-stage--${slide.kind}`}
        onClick={onStageClick}
        aria-label={`Slide ${safeIndex + 1} of ${count}`}
      >
        <article className="project-doc slide-doc">
          {slide.kind === "cover" ? (
            <div className={`slide-cover-grid${slide.heroBlock ? "" : " slide-cover-grid--single"}`}>
              <div className="slide-cover-copy">
                <header>
                  <h1>{slide.title}</h1>
                  {slide.subtitle ? <p>{slide.subtitle}</p> : null}
                </header>
                {slide.blocks.length ? <ContentBlocks blocks={slide.blocks} /> : null}
              </div>
              {slide.heroBlock ? (
                <div className="slide-cover-media">
                  <ContentBlocks blocks={[slide.heroBlock]} />
                </div>
              ) : null}
            </div>
          ) : (
            <ContentBlocks blocks={slide.blocks} />
          )}
        </article>
      </section>

      <footer className="project-slides__footer">
        <span className="project-slides__hint">← → navigate · Esc back</span>
        <nav className="project-slides__nav" aria-label="Slide navigation">
          <button
            type="button"
            aria-label="Previous slide"
            disabled={safeIndex === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
          >
            ←
          </button>
          <span className="project-slides__counter" aria-live="polite">
            {safeIndex + 1} / {count}
          </span>
          <button
            type="button"
            aria-label="Next slide"
            disabled={safeIndex === count - 1}
            onClick={() => setIndex((i) => Math.min(count - 1, i + 1))}
          >
            →
          </button>
        </nav>
      </footer>
    </main>
  );
}
