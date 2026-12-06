import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { usePublishedPosts } from "../context/PublishedPostsContext";
import { listCaseStudiesForNav } from "../content/projects";
import "./TwoColumnLayout.css";

function linkClass({ isActive }) {
  return `tc-a${isActive ? " tc-a--on" : ""}`;
}

function ProjectsSideLink() {
  const location = useLocation();
  const navigate = useNavigate();
  const onAbout = location.pathname === "/";

  const handleClick = (e) => {
    if (!onAbout) return;
    e.preventDefault();
    const el = document.getElementById("projects");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    navigate({ pathname: "/", hash: "projects" }, { replace: true });
  };

  return (
    <Link to={{ pathname: "/", hash: "projects" }} className="tc-a" onClick={handleClick}>
      Projects
    </Link>
  );
}

export default function TwoColumnLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuClosing, setMenuClosing] = useState(false);
  const menuButtonRef = useRef(null);
  const navigationRef = useRef(null);

  useEffect(() => {
    if (!menuClosing) return;
    const timeout = window.setTimeout(() => {
      setMenuOpen(false);
      setMenuClosing(false);
    }, 180);
    return () => window.clearTimeout(timeout);
  }, [menuClosing]);

  useEffect(() => {
    if (!menuOpen) return;
    const page = menuButtonRef.current?.closest(".page");
    const previousOverflow = document.body.style.overflow;
    const previousInert = page?.inert;
    document.body.style.overflow = "hidden";
    if (page) page.inert = true;
    navigationRef.current?.querySelector("button")?.focus();
    const media = window.matchMedia("(max-width: 1024px)");
    const onResize = () => { if (!media.matches) setMenuOpen(false); };
    media.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      if (page) page.inert = previousInert;
      media.removeEventListener("change", onResize);
      menuButtonRef.current?.focus();
    };
  }, [menuOpen]);
  const closeMenu = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMenuOpen(false);
    } else {
      setMenuClosing(true);
    }
  };
  const { isSlugPublished } = usePublishedPosts();
  const caseStudies = listCaseStudiesForNav().filter(
    ({ slug }) => isSlugPublished(slug)
  );

  const navigation = (
      <nav
        ref={navigationRef}
        id="site-navigation"
        className={`tc-side${menuOpen ? " tc-side--open" : ""}${menuClosing ? " tc-side--closing" : ""}`}
        aria-label="Site"
        onClick={(event) => {
          if (menuOpen && event.target.closest("a")) closeMenu();
        }}
        onKeyDown={(event) => {
          if (!menuOpen) return;
          if (event.key === "Escape") closeMenu();
          if (event.key === "Tab") {
            const controls = navigationRef.current.querySelectorAll("button, a[href]");
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault(); last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault(); first.focus();
            }
          }
        }}
      >
        <button className="tc-menu-toggle tc-menu-close" type="button" onClick={closeMenu} aria-label="Close navigation menu">
          <span aria-hidden="true">×</span> Close
        </button>
        <div className="tc-stack">
          <NavLink to="/" end className={linkClass}>
            About
          </NavLink>
        </div>
        <div className="tc-stack">
          <ProjectsSideLink />
          <ul className="tc-stack tc-stack--tight">
            {caseStudies.map(({ slug, title }) => (
              <li key={slug}>
                <NavLink to={`/projects/${slug}`} className={linkClass}>
                  {slug === "fitness-for-fitbit" ? "Health Coach" : title}
                </NavLink>
              </li>
            ))}
          </ul>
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
      </nav>
  );

  return (
    <div className="tc">
      <button
        ref={menuButtonRef}
        className="tc-menu-toggle"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="site-navigation"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => {
          if (menuOpen) closeMenu();
          else { setMenuClosing(false); setMenuOpen(true); }
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d={menuOpen ? "M6 6l12 12M6 18L18 6" : "M3 6h18M3 12h18M3 18h18"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span>{menuOpen ? "Close" : "Menu"}</span>
      </button>
      {menuOpen ? createPortal(navigation, document.body) : navigation}

      <main className="tc-body">
        <Outlet />
      </main>
    </div>
  );
}
