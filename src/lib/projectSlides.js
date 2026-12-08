const SLIDE_ENABLED_SLUGS = new Set(["project-genie", "fitness-for-fitbit"]);

export function isSlideDeckAvailable(slug) {
  return SLIDE_ENABLED_SLUGS.has(slug);
}

export function getSlideEnabledSlugs() {
  return [...SLIDE_ENABLED_SLUGS];
}

function getPlainText(runs = []) {
  return runs.map((run) => run.text ?? "").join("").trim();
}

function isHeading(block) {
  return block?.type === "heading_1" || block?.type === "heading_2" || block?.type === "heading_3";
}

function isMediaBlock(block) {
  return block?.type === "image" || block?.type === "video" || block?.type === "column_list";
}

function isLinkOnlyParagraph(block) {
  if (block?.type !== "paragraph" || !block.richText?.length) return false;
  const nonEmpty = block.richText.filter((run) => (run.text ?? "").trim().length > 0);
  return nonEmpty.length > 0 && nonEmpty.every((run) => Boolean(run.href));
}

function isEmptyParagraph(block) {
  return block?.type === "paragraph" && getPlainText(block.richText).length === 0;
}

function splitBeforeFirstDivider(blocks) {
  const dividerIndex = blocks.findIndex((block) => block.type === "divider");
  if (dividerIndex === -1) {
    return { introBlocks: blocks, bodyBlocks: [] };
  }
  return {
    introBlocks: blocks.slice(0, dividerIndex),
    bodyBlocks: blocks.slice(dividerIndex + 1),
  };
}

function buildIntroSlides(docTitle, introBlocks) {
  const slides = [];
  const cleaned = introBlocks.filter((b) => !isEmptyParagraph(b));
  if (!cleaned.length) {
    slides.push({
      id: "cover",
      layout: "cover",
      eyebrow: "Case study",
      title: docTitle,
      subtitle: null,
      body: [],
      links: [],
      media: null,
    });
    return slides;
  }

  // Case A: Starts with a heading (e.g. Project Genie)
  // [heading, video?, paragraphs..., link?]
  if (isHeading(cleaned[0])) {
    const subtitleBlock = cleaned[0];
    const rest = cleaned.slice(1);
    const videos = rest.filter((b) => b.type === "video");
    const images = rest.filter((b) => b.type === "image");
    const links = rest.filter((b) => isLinkOnlyParagraph(b));
    const textBlocks = rest.filter((b) => !isMediaBlock(b) && !isLinkOnlyParagraph(b));

    slides.push({
      id: "cover",
      layout: "cover",
      eyebrow: "Case study",
      title: docTitle,
      subtitle: subtitleBlock.richText,
      body: textBlocks,
      links,
      media: images[0] || null,
    });

    videos.forEach((videoBlock, idx) => {
      slides.push({
        id: `intro-video-${idx}`,
        layout: "media",
        eyebrow: "Overview",
        title: videoBlock.title || docTitle,
        media: videoBlock,
      });
    });

    return slides;
  }

  // Case B: Starts with a summary paragraph followed by an Overview section (e.g. Google Health & Pixel Watch)
  const firstHeadingIdx = cleaned.findIndex(isHeading);
  const preHeading = firstHeadingIdx === -1 ? cleaned : cleaned.slice(0, firstHeadingIdx);
  const overviewHeading = firstHeadingIdx === -1 ? null : cleaned[firstHeadingIdx];
  const postHeading = firstHeadingIdx === -1 ? [] : cleaned.slice(firstHeadingIdx + 1);

  const heroImageIdx = postHeading.findIndex((b) => b.type === "image");
  const heroImage = heroImageIdx !== -1 ? postHeading[heroImageIdx] : null;
  const overviewTextBlocks = postHeading.filter((_, i) => i !== heroImageIdx);

  slides.push({
    id: "cover",
    layout: "cover",
    eyebrow: "Case study",
    title: docTitle,
    subtitle: preHeading[0]?.richText || null,
    body: preHeading.slice(1).filter((b) => !isMediaBlock(b) && !isLinkOnlyParagraph(b)),
    links: preHeading.filter(isLinkOnlyParagraph),
    media: heroImage,
  });

  if (overviewTextBlocks.length > 0) {
    const overviewLinks = overviewTextBlocks.filter(isLinkOnlyParagraph);
    const overviewNarrative = overviewTextBlocks.filter((b) => !isMediaBlock(b) && !isLinkOnlyParagraph(b));
    const overviewMedia = overviewTextBlocks.filter(isMediaBlock);

    if (overviewNarrative.length >= 3 && overviewMedia.length === 0) {
      slides.push({
        id: "overview",
        layout: "overview",
        eyebrow: overviewHeading ? getPlainText(overviewHeading.richText) : "Overview",
        lead: overviewNarrative[0].richText,
        columns: overviewNarrative.slice(1),
        links: overviewLinks,
      });
    } else if (overviewNarrative.length > 0 || overviewMedia.length > 0) {
      slides.push({
        id: "overview",
        layout: overviewMedia.length ? "split" : "statement",
        eyebrow: "Overview",
        heading: overviewHeading ? overviewHeading.richText : null,
        body: overviewNarrative,
        links: overviewLinks,
        media: overviewMedia[0] || null,
      });
    }
  }

  return slides;
}

/**
 * Groups post-intro blocks into thematic presentation sections.
 * Handles chapter kickers (consecutive headings like "The experiences we delivered"
 * followed by a feature heading, or "Three decisions that shaped the work" followed
 * by numbered decision headings across dividers).
 */
function groupBodySections(bodyBlocks) {
  const sections = [];
  let activeChapter = null;
  let current = null;

  const pushCurrent = () => {
    if (current && (current.heading || current.blocks.length > 0)) {
      sections.push(current);
    }
    current = null;
  };

  for (let i = 0; i < bodyBlocks.length; i += 1) {
    const block = bodyBlocks[i];
    if (isEmptyParagraph(block)) continue;

    if (block.type === "divider") {
      pushCurrent();
      // Keep activeChapter if the next heading is a continuation of a numbered series (e.g. "2. ...", "3. ...")
      const nextBlock = bodyBlocks.slice(i + 1).find((b) => !isEmptyParagraph(b));
      const nextText = nextBlock && isHeading(nextBlock) ? getPlainText(nextBlock.richText) : "";
      if (!/^\d+\.\s/.test(nextText)) {
        activeChapter = null;
      }
      continue;
    }

    if (isHeading(block)) {
      const nextBlock = bodyBlocks.slice(i + 1).find((b) => !isEmptyParagraph(b));
      // A heading immediately followed by another heading acts as a chapter eyebrow.
      if (nextBlock && isHeading(nextBlock)) {
        pushCurrent();
        activeChapter = getPlainText(block.richText);
        continue;
      }

      pushCurrent();
      current = {
        id: block.id || `section-${sections.length}`,
        eyebrow: activeChapter,
        heading: block.richText,
        headingText: getPlainText(block.richText),
        blocks: [],
      };
      continue;
    }

    if (!current) {
      current = {
        id: block.id || `section-${sections.length}`,
        eyebrow: activeChapter,
        heading: null,
        headingText: "",
        blocks: [],
      };
    }
    current.blocks.push(block);
  }

  pushCurrent();
  return sections;
}

function extractNumberedHeading(runs = []) {
  if (!runs.length) return { badge: null, heading: runs };
  const firstText = runs[0].text ?? "";
  const match = firstText.match(/^(\d+)\.\s+(.*)$/);
  if (!match) return { badge: null, heading: runs };
  const updatedFirst = { ...runs[0], text: match[2] };
  return {
    badge: match[1].padStart(2, "0"),
    heading: [updatedFirst, ...runs.slice(1)],
  };
}

function sectionToSlides(section, statementCounter) {
  const slides = [];
  const links = section.blocks.filter(isLinkOnlyParagraph);
  const videos = section.blocks.filter((b) => b.type === "video");
  const standaloneImages = section.blocks.filter((b) => b.type === "image");
  const galleries = section.blocks.filter((b) => b.type === "column_list");
  const textBlocks = section.blocks.filter((b) => !isMediaBlock(b) && !isLinkOnlyParagraph(b));

  // Visual-only gallery section (e.g. "A closer look at Pixel Watch 3" with 4 images)
  if (textBlocks.length === 0 && standaloneImages.length >= 2 && galleries.length === 0 && videos.length === 0) {
    const perSlide = 2;
    const totalPages = Math.ceil(standaloneImages.length / perSlide);
    for (let page = 0; page < totalPages; page += 1) {
      const pair = standaloneImages.slice(page * perSlide, (page + 1) * perSlide);
      const rangeStart = String(page * perSlide + 1).padStart(2, "0");
      const rangeEnd = String(page * perSlide + pair.length).padStart(2, "0");
      slides.push({
        id: `${section.id}-gallery-${page}`,
        layout: "gallery",
        eyebrow: section.eyebrow || `Gallery · ${rangeStart}–${rangeEnd}`,
        heading: section.heading,
        title: section.headingText,
        items: pair,
        links: page === totalPages - 1 ? links : [],
      });
    }
    return slides;
  }

  const parsedHeading = extractNumberedHeading(section.heading || []);

  // Split slide: text paired with a gallery column_list or single image
  const primaryVisual = galleries[0] || (standaloneImages.length === 1 ? standaloneImages[0] : null);
  if (primaryVisual && (textBlocks.length > 0 || section.heading)) {
    slides.push({
      id: section.id,
      layout: "split",
      eyebrow: section.eyebrow || "Highlight",
      badge: parsedHeading.badge,
      heading: parsedHeading.heading,
      title: getPlainText(parsedHeading.heading),
      body: textBlocks,
      links,
      media: primaryVisual,
    });
  } else if (textBlocks.length > 0 || section.heading) {
    // Editorial narrative/statement slide
    const badge = parsedHeading.badge || String(statementCounter.next()).padStart(2, "0");
    slides.push({
      id: section.id,
      layout: "statement",
      eyebrow: section.eyebrow || "Key theme",
      badge,
      heading: parsedHeading.heading,
      title: getPlainText(parsedHeading.heading),
      body: textBlocks,
      links,
    });
  }

  // Standalone videos get their own full-stage showcase slide so they play crisp and large
  videos.forEach((videoBlock, idx) => {
    slides.push({
      id: `${section.id}-video-${idx}`,
      layout: "media",
      eyebrow: "Demo",
      title: videoBlock.title || section.headingText || "Demo",
      media: videoBlock,
    });
  });

  return slides;
}

export function buildProjectSlides(doc, project) {
  if (!doc?.blocks?.length) return [];
  const docTitle = doc.title || project?.title || "Project";
  const { introBlocks, bodyBlocks } = splitBeforeFirstDivider(doc.blocks);

  const slides = [...buildIntroSlides(docTitle, introBlocks)];
  const sections = groupBodySections(bodyBlocks);

  let count = 0;
  const statementCounter = {
    next() {
      count += 1;
      return count;
    },
  };

  sections.forEach((section) => {
    slides.push(...sectionToSlides(section, statementCounter));
  });

  return slides.map((slide, idx) => ({
    ...slide,
    index: idx,
    label: slide.title || (slide.heading ? getPlainText(slide.heading) : slide.eyebrow) || `Slide ${idx + 1}`,
  }));
}
