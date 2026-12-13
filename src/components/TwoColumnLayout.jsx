import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import "./TwoColumnLayout.css";
import ThemeSwatch from "./ThemeSwatch";

function linkClass({ isActive }) {
  return `tc-a${isActive ? " tc-a--on" : ""}`;
}

export default function TwoColumnLayout() {
  return (
    <div className="tc">
      <nav id="site-navigation" className="tc-side" aria-label="Site">
        <div className="tc-stack">
          <NavLink to="/" end className={linkClass}>
            Work
          </NavLink>
        </div>
        <div className="tc-stack">
          <NavLink to="/personal-projects" className={linkClass}>
            Personal projects
          </NavLink>
        </div>
        <div className="tc-stack">
          <NavLink to="/resume" className={linkClass}>
            Resume
          </NavLink>
        </div>
        <div className="tc-stack">
          <NavLink to="/artwork" className={linkClass}>
            Artwork
          </NavLink>
        </div>
        <div className="tc-side-tools">
          <div className="tc-socials">
            <a className="tc-social" href="https://www.linkedin.com/in/annieyezhou/" target="_blank" rel="noopener noreferrer" aria-label="Annie Zhou on LinkedIn (opens in a new tab)" title="LinkedIn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M5.4 7.5a2.1 2.1 0 1 0 0-4.2 2.1 2.1 0 0 0 0 4.2ZM3.6 9h3.6v12H3.6V9Zm5.9 0H13v1.6h.1c.5-.9 1.7-1.9 3.5-1.9 3.8 0 4.5 2.4 4.5 5.5V21h-3.6v-6c0-1.4 0-3.2-2-3.2s-2.3 1.5-2.3 3.1V21H9.5V9Z" />
              </svg>
            </a>
            <a className="tc-social" href="https://x.com/anniezhouu" target="_blank" rel="noopener noreferrer" aria-label="Annie Zhou on X (opens in a new tab)" title="X">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.3l7.2-8.3L1.8 2h6.5l4.4 6.8L18.9 2Zm-1.1 18h1.7L7.4 3.9H5.6L17.8 20Z" />
              </svg>
            </a>
          </div>
          <ThemeSwatch />
        </div>
      </nav>
      <main className="tc-body">
        <Outlet />
      </main>
    </div>
  );
}
