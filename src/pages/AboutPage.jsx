import React, { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import RichText from "../components/content/RichText";
import aboutProjectsDoc from "../content/about-projects.json";
import "./AboutPage.css";



function AboutPage() {
  const location = useLocation();
  const prevPathRef = useRef(undefined);

  const projectBlocks = (aboutProjectsDoc?.blocks || []).filter((block) => block.type === "bulleted_list_item");
  const hasProjects = Boolean(projectBlocks?.length);

  useLayoutEffect(() => {
    const el = document.getElementById("projects");
    const prev = prevPathRef.current;
    prevPathRef.current = location.pathname;

    if (!el || location.hash !== "#projects") return;

    const navigatedHomeFromProject = prev != null && prev !== "/" && location.pathname === "/";
    const initialLoadWithHash = prev === undefined && location.hash === "#projects";
    if (navigatedHomeFromProject || initialLoadWithHash) {
      el.scrollIntoView({ behavior: "auto", block: "start" });
    }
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

      {hasProjects ? (
        <section id="projects" className="about-projects-section" aria-labelledby="projects-heading">
          <h2 id="projects-heading">Projects</h2>
          <ul className="home-projects">
            {projectBlocks.map((block) => (
              <li key={block.id} className="home-project">
                <h3><RichText runs={block.richText.slice(0, 1)} /></h3>
                <p><RichText runs={block.richText.slice(1).map((run, index) => index === 0 ? { ...run, text: run.text.replace(/^\s*—\s*/, "") } : run)} /></p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

    </article>
  );
}

export default AboutPage;
