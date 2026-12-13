import React from "react";
import "./PersonalProjectsPage.css";

export function PersonalProjectList({ heading: Heading = "h2" }) {
  return (
    <ul className="personal-projects">
      <li>
        <a href="/calendar.html" className="personal-project" target="_blank" rel="noopener" aria-label="AI yearbook (opens in a new tab)">
          <img src="/side-projects/ai-yearbook.jpg" width="960" height="640"
            alt="The yearbook open to January 29, the day Project Genie launched." />
          <div>
            <Heading>AI yearbook</Heading>
            <p>Scroll through 2026, one AI release at a time.</p>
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
