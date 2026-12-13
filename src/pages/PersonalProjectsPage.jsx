import React from "react";
import "./PersonalProjectsPage.css";

export function PersonalProjectList({ heading: Heading = "h2" }) {
  return (
    <ul className="personal-projects">
      <li>
        <a href="/calendar.html" className="personal-project">
          <img src="/side-projects/ai-2026.webp" width="492" height="420"
            alt="A man naps in the garden while his shadow keeps typing." />
          <div>
            <Heading>AI yearbook</Heading>
            <p>I paired 79 AI releases with surreal images to ask whether doing more made life better in 2026.</p>
          </div>
        </a>
      </li>
    </ul>
  );
}

export default function PersonalProjectsPage() {
  return (
    <article className="md personal-page">
      <h1>Personal projects</h1>
      <PersonalProjectList />
    </article>
  );
}
