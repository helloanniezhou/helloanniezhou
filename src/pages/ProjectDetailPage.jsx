import React from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import ContentBlocks from "../components/content/ContentBlocks";
import { getProjectDoc, listCaseStudiesForNav, projects } from "../content/projects";
import "./ProjectDetailPage.css";

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const project = projects.find((item) => item.slug === slug && item.published);
  const doc = getProjectDoc(slug);
  if (!project || !doc?.blocks?.length) return <Navigate to="/" replace />;

  const navProjects = listCaseStudiesForNav();
  const currentIndex = navProjects.findIndex((item) => item.slug === project.slug);
  const prevProject = currentIndex > 0 ? navProjects[currentIndex - 1] : null;
  const nextProject =
    currentIndex >= 0 && currentIndex < navProjects.length - 1
      ? navProjects[currentIndex + 1]
      : null;

  return (
    <article className="project-doc">
      <header>
        <div className="project-title-row">
          <h1>{doc.title || project.title}</h1>
          <Link className="project-slide-link" to="slide" aria-label="View slides" title="View slides">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 4h18M5 4v12h14V4M12 16v4m-4 2 4-2 4 2" />
            </svg>
          </Link>
        </div>
        {doc.slides && <p>{doc.slides[0].body}</p>}
      </header>
      <ContentBlocks blocks={doc.blocks} />
      {navProjects.length > 1 && (
        <footer className="project-nav">
          <nav className="project-nav__inner" aria-labelledby="more-projects-heading">
            <h2 id="more-projects-heading" className="project-nav__heading">
              More projects
            </h2>
            <div className="project-nav__pager">
              {prevProject ? (
                <Link className="project-nav__link project-nav__link--prev" to={`/${prevProject.slug}`}>
                  <span className="project-nav__label">
                    <span className="project-nav__arrow" aria-hidden="true">←</span>
                    Previous
                  </span>
                  <span className="project-nav__title">{prevProject.title}</span>
                </Link>
              ) : (
                <span aria-hidden="true" />
              )}
              {nextProject ? (
                <Link className="project-nav__link project-nav__link--next" to={`/${nextProject.slug}`}>
                  <span className="project-nav__label">
                    Next
                    <span className="project-nav__arrow" aria-hidden="true">→</span>
                  </span>
                  <span className="project-nav__title">{nextProject.title}</span>
                </Link>
              ) : (
                <span aria-hidden="true" />
              )}
            </div>
            <ol className="project-nav__index" aria-label="All projects">
              {navProjects.map((item) => {
                const isCurrent = item.slug === project.slug;
                return (
                  <li key={item.slug}>
                    <Link
                      to={`/${item.slug}`}
                      className={`project-nav__item${isCurrent ? " project-nav__item--active" : ""}`}
                      aria-current={isCurrent ? "page" : undefined}
                    >
                      {item.title}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>
        </footer>
      )}
    </article>
  );
}
