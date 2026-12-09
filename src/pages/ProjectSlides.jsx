import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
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

const STEP_CONTAINER_LAYOUTS = new Set(["stack", "cards-2", "cards-3", "outcomes", "orbs"]);

function countContainerItems(blocks) {
  let total = 0;
  let i = 0;
  while (i < (blocks || []).length) {
    const b = blocks[i];
    if (b.type === "bulleted_list_item" || b.type === "numbered_list_item") {
      const listType = b.type;
      while (i < blocks.length && blocks[i].type === listType) i += 1;
      total += 1;
    } else if (b.type === "column_list" && STEP_CONTAINER_LAYOUTS.has(b.layout)) {
      total += (b.children || []).length;
      i += 1;
    } else {
      total += 1;
      i += 1;
    }
  }
  return total;
}

function getSlideStepCount(slide) {
  if (!slide || slide.kind === "cover" || slide.kind === "quote") return 0;

  if (slide.kind === "spread") {
    const rightCol = slide.blocks[0]?.children?.[1];
    return countContainerItems(rightCol?.children);
  }

  if (slide.kind === "section") {
    const blocks = slide.blocks || [];
    const startIdx = ["label", "heading_2", "heading_3"].includes(blocks[0]?.type) ? 1 : 0;
    return countContainerItems(blocks.slice(startIdx));
  }

  return 0;
}

function isStepContainerElement(el) {
  return (
    el.classList.contains("content-column-list--stack") ||
    el.classList.contains("content-column-list--cards") ||
    el.classList.contains("content-column-list--outcomes") ||
    el.classList.contains("content-column-list--orbs")
  );
}

function getSubsectionElements(stage, kind) {
  if (!stage || kind === "cover" || kind === "quote") return [];

  if (kind === "spread") {
    const rightCol = stage.querySelector(
      ".content-column-list--spread > .content-blocks > .content-column:nth-child(2) > .content-blocks"
    );
    if (!rightCol) return [];
    const items = [];
    for (const child of rightCol.children) {
      if (isStepContainerElement(child)) {
        items.push(...child.querySelectorAll(":scope > .content-blocks > .content-column"));
      } else {
        items.push(child);
      }
    }
    return items;
  }

  if (kind === "section") {
    const root = stage.querySelector(".slide-doc > .content-blocks");
    if (!root) return [];
    const children = [...root.children];
    const startIdx =
      children[0]?.classList.contains("content-label") ||
      children[0]?.classList.contains("content-h2") ||
      children[0]?.classList.contains("content-h3")
        ? 1
        : 0;
    const items = [];
    for (let i = startIdx; i < children.length; i += 1) {
      const child = children[i];
      if (isStepContainerElement(child)) {
        items.push(...child.querySelectorAll(":scope > .content-blocks > .content-column"));
      } else {
        items.push(child);
      }
    }
    return items;
  }

  return [];
}

export default function ProjectSlides() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const project = projects.find((item) => item.slug === slug && item.published);
  const doc = getProjectDoc(slug);
  const slides = useMemo(() => buildSlidesFromDoc(doc, project), [doc, project]);
  const [view, setView] = useState({ index: 0, revealCount: 0 });
  const stageRef = useRef(null);
  const prevViewRef = useRef({ index: 0, revealCount: 0 });

  const count = slides.length;
  const safeIndex = Math.min(view.index, Math.max(0, count - 1));
  const slide = slides[safeIndex];
  const stepCount = getSlideStepCount(slide);
  const revealCount = Math.min(view.revealCount, stepCount);

  useEffect(() => {
    setView({ index: 0, revealCount: 0 });
  }, [slug]);

  useEffect(() => {
    stageRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }, [safeIndex]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || !slide) return;

    const elements = getSubsectionElements(stage, slide.kind);
    elements.forEach((el, idx) => {
      el.classList.add("slide-subsection");
      const visible = idx < revealCount;
      el.classList.toggle("slide-subsection--visible", visible);
      el.classList.toggle("slide-subsection--hidden", !visible);
    });

    const prev = prevViewRef.current;
    if (prev.index === safeIndex && revealCount > prev.revealCount) {
      const newlyRevealed = elements[revealCount - 1];
      if (newlyRevealed) {
        newlyRevealed.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
    prevViewRef.current = { index: safeIndex, revealCount };
  }, [safeIndex, revealCount, slide]);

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
        navigate(`/${slug}`);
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
        setView((prev) => {
          const curIndex = Math.min(prev.index, Math.max(0, count - 1));
          const curTotal = getSlideStepCount(slides[curIndex]);

          if (step > 0) {
            if (prev.revealCount < curTotal) {
              return { index: curIndex, revealCount: prev.revealCount + 1 };
            }
            if (curIndex < count - 1) {
              return { index: curIndex + 1, revealCount: 0 };
            }
            return prev;
          }

          if (prev.revealCount > 0) {
            return { index: curIndex, revealCount: prev.revealCount - 1 };
          }
          if (curIndex > 0) {
            const prevIndex = curIndex - 1;
            return { index: prevIndex, revealCount: getSlideStepCount(slides[prevIndex]) };
          }
          return prev;
        });
      } else if (event.key === "Home") {
        event.preventDefault();
        setView({ index: 0, revealCount: getSlideStepCount(slides[0]) });
      } else if (event.key === "End") {
        event.preventDefault();
        const lastIndex = Math.max(0, count - 1);
        setView({ index: lastIndex, revealCount: getSlideStepCount(slides[lastIndex]) });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [count, navigate, slides, slug]);

  if (!project) return <Navigate to="/" replace />;
  if (!count) return <Navigate to={`/${slug}`} replace />;

  const projectTitle = doc?.title || project.title;

  function goToPage(nextIndex) {
    const clamped = Math.max(0, Math.min(count - 1, nextIndex));
    setView({ index: clamped, revealCount: getSlideStepCount(slides[clamped]) });
  }

  function onStageClick(event) {
    if (
      event.target.closest("a, button, details, summary, video, iframe, input, textarea, select") ||
      window.getSelection()?.toString()
    ) {
      return;
    }
    const step = event.clientX < window.innerWidth / 2 ? -1 : 1;
    goToPage(safeIndex + step);
  }

  return (
    <main className="project-slides" aria-label={`${projectTitle} presentation`}>
      <header className="project-slides__header">
        <Link
          className="project-slides__close"
          to={`/${slug}`}
          aria-label="Close slide mode"
          title="Close (Esc)"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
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
        <nav className="project-slides__nav" aria-label="Slide navigation">
          <div className="project-slides__arrows">
            <button
              type="button"
              aria-label="Previous slide"
              disabled={safeIndex === 0}
              onClick={() => goToPage(safeIndex - 1)}
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next slide"
              disabled={safeIndex === count - 1}
              onClick={() => goToPage(safeIndex + 1)}
            >
              →
            </button>
          </div>
          <span className="project-slides__counter" aria-live="polite">
            {safeIndex + 1} / {count}
          </span>
        </nav>
      </footer>
    </main>
  );
}
