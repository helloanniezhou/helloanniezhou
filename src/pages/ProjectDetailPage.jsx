import React from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import ContentBlocks from "../components/content/ContentBlocks";
import { getProjectDoc, projects } from "../content/projects";
import "./ProjectDetailPage.css";

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const project = projects.find((item) => item.slug === slug && item.published);
  const doc = getProjectDoc(slug);
  if (!project || !doc?.blocks?.length) return <Navigate to="/" replace />;
  return (
    <article className="project-doc">
      <header>
        <div className="project-title-row">
          <h1>{doc.title || project.title}</h1>
          {doc.slides && (
            <Link className="project-slide-link" to="slide" aria-label="View slides" title="View slides">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 4h18M5 4v12h14V4M12 16v4m-4 2 4-2 4 2" />
              </svg>
            </Link>
          )}
        </div>
        {doc.slides && <p>{doc.slides[0].body}</p>}
      </header>
      <ContentBlocks blocks={doc.blocks} />
    </article>
  );
}
