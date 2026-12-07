import React, { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import Disclosure from "../components/ui/Disclosure";
import RichText from "../components/content/RichText";
import aboutProjectsDoc from "../content/about-projects.json";
import "./AboutPage.css";



function ProjectList({ blocks }) {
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
    { id: "archive", title: "Archive", blocks: projectBlocks.filter((block) => block.archived) },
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
        <img
          className="about-title__look"
          src="/cursors/look.svg"
          alt=""
          decoding="async"
        />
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
            <Disclosure id="archive-heading" label="Archive" heading className="disclosure--trailing">
              <ProjectList blocks={section.blocks} />
            </Disclosure>
          ) : (
            <>
              <h2 id={`${section.id}-heading`}>{section.title}</h2>
              <ProjectList blocks={section.blocks} />
            </>
          )}
        </section>
      ))}

    </article>
  );
}

export default AboutPage;
