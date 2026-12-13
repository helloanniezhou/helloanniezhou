import React, { useState } from "react";
import ThemeSwatch from "../components/ThemeSwatch";
import Disclosure from "../components/ui/Disclosure";
import { useTheme } from "../context/ThemeContext";
import "./DesignSystemPage.css";

const SECTIONS = [
  { id: "colors", label: "Colors" },
  { id: "typography", label: "Typography" },
  { id: "buttons", label: "Buttons & States" },
  { id: "grid", label: "Grid" },
  { id: "motion", label: "Motion" },
  { id: "cursors", label: "Cursors" },
  { id: "writing", label: "Writing" },
];

const LIVE_SWATCHES = [
  { token: "--surface-card", name: "Surface", blue: "#ffffff", pink: "#f1f1e9", bordered: true },
  { token: "--tc-black", name: "Primary Ink", blue: "hsl(240 10% 12%)", pink: "#ed4832" },
  { token: "--tc-grey", name: "Secondary Ink", blue: "hsl(240 8% 38%)", pink: "#b86c5e" },
  { token: "--accent", name: "Accent", blue: "#0000ff", pink: "#ed4832" },
  { token: "--tc-border", name: "Border", blue: "rgb(0 0 0 / 8%)", pink: "rgb(237 72 50 / 16%)", bordered: true },
  { token: "--selection-bg", name: "Selection", blue: "rgb(0 0 255 / 25%)", pink: "#ffbed2", bordered: true },
];

const CURSORS = [
  {
    name: "Pen (Default & Interactive)",
    token: "--cursor-pen",
    cursorValue: "var(--cursor-pen)",
    hotspot: "0 20",
    blueIcon: "/cursors/pen-small.svg",
    pinkIcon: "/cursors/pen-small-pink.svg",
    usage: "Global pointer on html, links, buttons, and disclosures. Nib tip aligns with InkTrail.",
  },
  {
    name: "Hand Grab",
    token: "--cursor-grab",
    cursorValue: "var(--cursor-grab)",
    hotspot: "12 12",
    blueIcon: "/cursors/hand-grab.svg",
    pinkIcon: "/cursors/hand-grab-pink.svg",
    usage: "Draggable artwork gallery (.artwork-row) at rest.",
  },
  {
    name: "Hand Grabbing",
    token: "--cursor-grabbing",
    cursorValue: "var(--cursor-grabbing)",
    hotspot: "12 12",
    blueIcon: "/cursors/hand-grabbing.svg",
    pinkIcon: "/cursors/hand-grabbing-pink.svg",
    usage: "Active drag state (.artwork-row.is-dragging).",
  },
  {
    name: "Text Input",
    token: "text",
    cursorValue: "text",
    hotspot: "native",
    blueIcon: null,
    pinkIcon: null,
    usage: "Inputs, textareas, and contenteditable regions (pauses InkTrail).",
  },
];

export default function DesignSystemPage() {
  const { theme } = useTheme();
  const [motionTick, setMotionTick] = useState(0);

  return (
    <article className="ds-page">
      <header className="ds-header">
        <span className="ds-eyebrow">Living Component Library</span>
        <h1>Design System</h1>
        <p className="ds-subtitle">
          Tokens, typography, interactive states, grids, motion, and cursors rendered live from the portfolio stylesheet. Toggle the theme swatch to preview both palettes in place.
        </p>
        <div className="ds-header-bar">
          <nav className="ds-toc" aria-label="Design system sections">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                {s.label}
              </a>
            ))}
          </nav>
          <div className="ds-theme-inline">
            <span className="ds-meta-label">Theme: {theme}</span>
            <ThemeSwatch />
          </div>
        </div>
      </header>

      {/* 1. COLORS */}
      <section id="colors" className="ds-section">
        <div className="ds-section-head">
          <span className="ds-eyebrow">01 · Color Swatches</span>
          <h2>Two-tone ink + single accent</h2>
        </div>
        <div className="ds-swatch-grid">
          {LIVE_SWATCHES.map((swatch) => (
            <div key={swatch.token} className="ds-swatch-card">
              <div
                className={`ds-swatch-chip${swatch.bordered ? " ds-swatch-chip--bordered" : ""}`}
                style={{ background: `var(${swatch.token})` }}
              />
              <div className="ds-swatch-info">
                <strong>{swatch.name}</strong>
                <code>{swatch.token}</code>
                <span className="ds-swatch-val">
                  {theme === "pink" ? swatch.pink : swatch.blue}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. TYPOGRAPHY */}
      <section id="typography" className="ds-section">
        <div className="ds-section-head">
          <span className="ds-eyebrow">02 · Font Guide</span>
          <h2>Instrument Sans + Knewave</h2>
        </div>

        <div className="ds-type-list">
          <div className="ds-type-row">
            <div className="ds-type-meta">
              <strong>Page Title</strong>
              <code>--tc-xl · 700 · 1.15 · -0.02em</code>
            </div>
            <div className="ds-type-sample ds-sample-title">Google Health Coach</div>
          </div>

          <div className="ds-type-row">
            <div className="ds-type-meta">
              <strong>Subtitle</strong>
              <code>--type-label · 400 · 1.5</code>
            </div>
            <div className="ds-type-sample ds-sample-subtitle">
              Initiated and led AI coaching grounded in wearable biometrics across Fitbit.
            </div>
          </div>

          <div className="ds-type-row">
            <div className="ds-type-meta">
              <strong>Section Heading</strong>
              <code>--tc-l · 500 · 1.25</code>
            </div>
            <div className="ds-type-sample ds-sample-h3">
              From early fitness experiments to a product-wide AI pivot
            </div>
          </div>

          <div className="ds-type-row">
            <div className="ds-type-meta">
              <strong>Project Footer Title</strong>
              <code>--type-project · 600 · 1.3</code>
            </div>
            <div className="ds-type-sample ds-sample-project">Pixel Watch 3</div>
          </div>

          <div className="ds-type-row">
            <div className="ds-type-meta">
              <strong>Eyebrow / Label</strong>
              <code>--tc-xs · 600 · uppercase · 0.08em</code>
            </div>
            <div className="ds-type-sample ds-sample-eyebrow">01 · The Problem</div>
          </div>

          <div className="ds-type-row">
            <div className="ds-type-meta">
              <strong>Body Text</strong>
              <code>--tc-m (1.2rem) · 400 · 1.65</code>
            </div>
            <div className="ds-type-sample ds-sample-body">
              I connect emerging technology, user needs, and business opportunity to help teams decide what to build and why, using prototypes to turn early possibilities into clear product direction.
            </div>
          </div>

          <div className="ds-type-row">
            <div className="ds-type-meta">
              <strong>Caption / Metadata</strong>
              <code>--tc-s · 400 · 1.45</code>
            </div>
            <div className="ds-type-sample ds-sample-caption">
              Google Health Coach: personalized guidance informed by your goals and biometric data. · Source: Google
            </div>
          </div>

          <div className="ds-type-row">
            <div className="ds-type-meta">
              <strong>Standard Quote</strong>
              <code>.content-quote · 3px border</code>
            </div>
            <div className="ds-type-sample md">
              <blockquote className="content-quote" style={{ margin: 0 }}>
                <p>Data without context leaves people guessing what to do next.</p>
              </blockquote>
            </div>
          </div>

          <div className="ds-type-row">
            <div className="ds-type-meta">
              <strong>Featured Quote</strong>
              <code>.content-quote--featured · 2px accent</code>
            </div>
            <div className="ds-type-sample md">
              <blockquote className="content-quote--featured" style={{ margin: 0 }}>
                <span className="content-quote__label">Design Principle</span>
                <p>Good coaching leaves room to change the plan.</p>
                <span className="content-quote__credit">Google Health Coach · 2025</span>
              </blockquote>
            </div>
          </div>

          <div className="ds-type-row">
            <div className="ds-type-meta">
              <strong>Handwritten Accent</strong>
              <code>Knewave · 400 · rotate(-3deg)</code>
            </div>
            <div className="ds-type-sample">
              <p className="about-portrait-caption" style={{ margin: 0, textAlign: "left" }}>
                I shape product direction through design.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. BUTTONS & INTERACTIVE STATES */}
      <section id="buttons" className="ds-section">
        <div className="ds-section-head">
          <span className="ds-eyebrow">03 · Buttons & Interactive States</span>
          <h2>Typographic & hairline controls</h2>
        </div>

        <div className="ds-control-groups">
          {/* Sidebar Nav Links */}
          <div className="ds-control-card">
            <h3>Sidebar Navigation (<code>.tc-a</code>)</h3>
            <div className="ds-state-row">
              <div className="ds-state-item">
                <a className="tc-a" href="#buttons" onClick={(e) => e.preventDefault()}>Work</a>
                <span className="ds-state-tag">Default</span>
              </div>
              <div className="ds-state-item">
                <a className="tc-a ds-force-hover" href="#buttons" onClick={(e) => e.preventDefault()}>Work</a>
                <span className="ds-state-tag">Hover</span>
              </div>
              <div className="ds-state-item">
                <a className="tc-a tc-a--on" href="#buttons" onClick={(e) => e.preventDefault()}>Work</a>
                <span className="ds-state-tag">Active</span>
              </div>
              <div className="ds-state-item">
                <a className="tc-a disabled" href="#buttons" onClick={(e) => e.preventDefault()}>Work</a>
                <span className="ds-state-tag">Disabled</span>
              </div>
              <div className="ds-state-item">
                <a className="tc-a ds-force-focus" href="#buttons" onClick={(e) => e.preventDefault()}>Work</a>
                <span className="ds-state-tag">Focus</span>
              </div>
            </div>
          </div>

          {/* Inline Links */}
          <div className="ds-control-card">
            <h3>Inline Prose Links (<code>.md a</code>)</h3>
            <div className="ds-state-row md">
              <div className="ds-state-item">
                <a href="#buttons" onClick={(e) => e.preventDefault()}>LinkedIn ↗</a>
                <span className="ds-state-tag">Default (dotted)</span>
              </div>
              <div className="ds-state-item">
                <a className="ds-force-hover" href="#buttons" onClick={(e) => e.preventDefault()}>LinkedIn ↗</a>
                <span className="ds-state-tag">Hover</span>
              </div>
              <div className="ds-state-item">
                <a className="ds-force-focus" href="#buttons" onClick={(e) => e.preventDefault()}>LinkedIn ↗</a>
                <span className="ds-state-tag">Focus-visible</span>
              </div>
            </div>
          </div>

          {/* Theme Swatch */}
          <div className="ds-control-card">
            <h3>Theme Swatch Toggle (<code>.theme-swatch__btn</code>)</h3>
            <div className="ds-state-row">
              <div className="ds-state-item">
                <ThemeSwatch />
                <span className="ds-state-tag">Interactive (click or ←/→)</span>
              </div>
              <div className="ds-state-item">
                <button type="button" className="theme-swatch__btn theme-swatch__btn--blue ds-swatch-hover" aria-label="Hover preview">
                  <span className="theme-swatch__dot" />
                </button>
                <span className="ds-state-tag">Hover (1.18×)</span>
              </div>
              <div className="ds-state-item">
                <button type="button" className="theme-swatch__btn theme-swatch__btn--pink ds-swatch-active" aria-label="Press preview">
                  <span className="theme-swatch__dot" />
                </button>
                <span className="ds-state-tag">Press (0.92×)</span>
              </div>
              <div className="ds-state-item">
                <button type="button" className="theme-swatch__btn theme-swatch__btn--blue is-active" aria-label="Selected preview">
                  <span className="theme-swatch__dot" />
                </button>
                <span className="ds-state-tag">Selected ring</span>
              </div>
            </div>
          </div>

          {/* Slide Deck Buttons */}
          <div className="ds-control-card">
            <h3>Slide Deck Controls (<code>.project-slides__nav button</code>)</h3>
            <div className="ds-state-row">
              <div className="ds-state-item">
                <div className="project-slides__nav">
                  <button type="button">←</button>
                  <button type="button">→</button>
                </div>
                <span className="ds-state-tag">Default (hover me)</span>
              </div>
              <div className="ds-state-item">
                <div className="project-slides__nav">
                  <button type="button" className="ds-slide-btn-hover">→</button>
                </div>
                <span className="ds-state-tag">Hover / Focus</span>
              </div>
              <div className="ds-state-item">
                <div className="project-slides__nav">
                  <button type="button" disabled>←</button>
                </div>
                <span className="ds-state-tag">Disabled (0.3)</span>
              </div>
              <div className="ds-state-item">
                <a className="tc-social" href="#buttons" onClick={(e) => e.preventDefault()} aria-label="Icon button sample">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 4h18M5 4v12h14V4M12 16v4m-4 2 4-2 4 2" />
                  </svg>
                </a>
                <span className="ds-state-tag">Icon (44×44)</span>
              </div>
            </div>
          </div>

          {/* Disclosure */}
          <div className="ds-control-card">
            <h3>Disclosure (<code>src/components/ui/Disclosure.jsx</code>)</h3>
            <div className="ds-disclosure-grid">
              <Disclosure label="Collapsed disclosure">
                <p className="ds-sample-caption">Immediate state toggle with 1.5rem indentation and 90° chevron rotation.</p>
              </Disclosure>
              <Disclosure label="Expanded trailing disclosure" defaultOpen className="disclosure--trailing">
                <p className="ds-sample-caption">Trailing chevron variant used in navigation lists.</p>
              </Disclosure>
            </div>
          </div>

          {/* Project Footer Navigation */}
          <div className="ds-control-card">
            <h3>Project Footer Pager (<code>.project-nav</code>)</h3>
            <div className="ds-pager-preview">
              <div className="project-nav__pager">
                <a className="project-nav__link project-nav__link--prev" href="#buttons" onClick={(e) => e.preventDefault()}>
                  <span className="project-nav__label">
                    <span className="project-nav__arrow" aria-hidden="true">←</span>
                    Previous
                  </span>
                  <span className="project-nav__title">Project Genie</span>
                </a>
                <a className="project-nav__link project-nav__link--next" href="#buttons" onClick={(e) => e.preventDefault()}>
                  <span className="project-nav__label">
                    Next
                    <span className="project-nav__arrow" aria-hidden="true">→</span>
                  </span>
                  <span className="project-nav__title">Pixel Watch 3</span>
                </a>
              </div>
              <ol className="project-nav__index">
                <li><a className="project-nav__item" href="#buttons" onClick={(e) => e.preventDefault()}>Project Genie</a></li>
                <li><a className="project-nav__item project-nav__item--active" aria-current="page" href="#buttons" onClick={(e) => e.preventDefault()}>Google Health Coach</a></li>
                <li><a className="project-nav__item" href="#buttons" onClick={(e) => e.preventDefault()}>Pixel Watch 3</a></li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 4. GRID SYSTEM */}
      <section id="grid" className="ds-section">
        <div className="ds-section-head">
          <span className="ds-eyebrow">04 · Grid System</span>
          <h2>Editorial proportions & reading measures</h2>
        </div>

        <div className="ds-measures">
          {[
            { label: "Markdown / Resume (.md)", width: "36rem", pct: "39%" },
            { label: "Prose & About Copy", width: "44rem", pct: "48%" },
            { label: "Featured Quote", width: "52rem", pct: "57%" },
            { label: "Case Study Canvas (.project-doc)", width: "72rem", pct: "78%" },
            { label: "Site Shell (.page--twocol)", width: "92rem", pct: "100%" },
          ].map((m) => (
            <div key={m.label} className="ds-measure-row">
              <div className="ds-measure-bar" style={{ width: m.pct }}>
                <span>{m.label}</span>
                <code>{m.width}</code>
              </div>
            </div>
          ))}
        </div>

        <div className="ds-grid-demos">
          <div>
            <p className="ds-meta-label">Editorial Spread — <code>1fr : 2fr</code> (sticky left col ≥ 901px)</p>
            <div className="ds-wire-grid ds-wire-grid--spread">
              <div className="ds-wire-cell">1fr · Sticky heading</div>
              <div className="ds-wire-cell">2fr · Media or stacked narrative</div>
            </div>
          </div>

          <div>
            <p className="ds-meta-label">2-Up Cards / Gallery — <code>repeat(2, 1fr)</code></p>
            <div className="ds-wire-grid ds-wire-grid--2">
              <div className="ds-wire-cell">1fr</div>
              <div className="ds-wire-cell">1fr</div>
            </div>
          </div>

          <div>
            <p className="ds-meta-label">3-Up Cards / Outcomes / Orbs — <code>repeat(3, 1fr)</code></p>
            <div className="ds-wire-grid ds-wire-grid--3">
              <div className="ds-wire-cell">1fr</div>
              <div className="ds-wire-cell">1fr</div>
              <div className="ds-wire-cell">1fr</div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. MOTION */}
      <section id="motion" className="ds-section">
        <div className="ds-section-head ds-section-head--row">
          <div>
            <span className="ds-eyebrow">05 · Motion Guide</span>
            <h2>Quiet, directional choreography</h2>
          </div>
          <button
            type="button"
            className="ds-replay-btn"
            onClick={() => setMotionTick((n) => n + 1)}
          >
            Replay animations ↻
          </button>
        </div>

        <div className="ds-motion-grid" key={motionTick}>
          <div className="ds-motion-card">
            <div className="ds-motion-stage">
              <div className="ds-motion-pill ds-anim-fade">Route Fade</div>
            </div>
            <strong>Page Fade-In</strong>
            <code>220ms · ease-out · opacity 0→1</code>
          </div>

          <div className="ds-motion-card">
            <div className="ds-motion-stage">
              <div className="ds-motion-pill ds-anim-reveal">Scroll Reveal</div>
            </div>
            <strong>Scroll Reveal</strong>
            <code>450ms · cubic-bezier(0.2, 0.65, 0.3, 1) · 8px Y</code>
          </div>

          <div className="ds-motion-card">
            <div className="ds-motion-stage ds-motion-stage--split">
              <div className="ds-motion-pill ds-anim-spread-1">Col 1</div>
              <div className="ds-motion-pill ds-anim-spread-2">Col 2</div>
            </div>
            <strong>Spread Stagger</strong>
            <code>520ms / 620ms (+240ms) · 16px Y</code>
          </div>

          <div className="ds-motion-card">
            <div className="ds-motion-stage">
              <svg className="about-title__look" viewBox="0 0 39 38" aria-hidden="true">
                <g className="look-open">
                  <use href="/cursors/look.svg#left-outline" />
                  <use href="/cursors/look.svg#right-outline" />
                  <g className="look-pupils">
                    <use href="/cursors/look.svg#left-pupil" />
                    <use href="/cursors/look.svg#right-pupil" />
                  </g>
                </g>
                <path className="look-lids" d="M3 23 Q8 29 15 23 M15 25 Q22 32 32 25" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                <use href="/cursors/look.svg#left-brow" />
                <use href="/cursors/look.svg#right-brow" />
              </svg>
            </div>
            <strong>About Eyes Doodle</strong>
            <code>Blink 4s · Glance 8s · ease-in-out</code>
          </div>
        </div>

        <p className="ds-sample-caption">
          <strong>Canvas Ink Trail:</strong> Move or click-drag anywhere on the page — hover strokes fade over <code>160ms</code> (2px, 0.45 alpha); drag strokes hold <code>200ms</code> and fade over <code>1000ms</code> (2.8px, 0.8 alpha).
        </p>
      </section>

      {/* 6. CURSORS */}
      <section id="cursors" className="ds-section">
        <div className="ds-section-head">
          <span className="ds-eyebrow">06 · Cursor Icons</span>
          <h2>Hover each pad to test the live cursor</h2>
        </div>

        <div className="ds-cursor-grid">
          {CURSORS.map((c) => (
            <div
              key={c.name}
              className="ds-cursor-card"
              style={{ cursor: c.cursorValue }}
            >
              <div className="ds-cursor-icons">
                {c.blueIcon ? (
                  <>
                    <span className="ds-cursor-preview ds-cursor-preview--blue" title="Blue theme">
                      <img src={c.blueIcon} alt={`${c.name} blue theme`} />
                    </span>
                    <span className="ds-cursor-preview ds-cursor-preview--pink" title="Pink theme">
                      <img src={c.pinkIcon} alt={`${c.name} pink theme`} />
                    </span>
                  </>
                ) : (
                  <span className="ds-cursor-preview ds-cursor-preview--text">I</span>
                )}
              </div>
              <strong>{c.name}</strong>
              <code>{c.token} · hotspot {c.hotspot}</code>
              <p>{c.usage}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. WRITING QUICK REF */}
      <section id="writing" className="ds-section">
        <div className="ds-section-head">
          <span className="ds-eyebrow">07 · Writing Style</span>
          <h2>Direct, first-person, outcome-led</h2>
        </div>
        <div className="ds-writing-grid">
          <div className="ds-writing-card">
            <h3>Voice & Tone</h3>
            <p>First-person (<em>“I initiated and led…”</em>). Grounded in real user tension, prototypes, and shipped impact—no buzzwords or hype.</p>
          </div>
          <div className="ds-writing-card">
            <h3>Length Rhythm</h3>
            <p>Home summaries: 1 sentence (15–22 words). Spread headings: 1 insight sentence (8–14 words). Body paragraphs: 1–3 sentences inside 44rem.</p>
          </div>
          <div className="ds-writing-card">
            <h3>Punctuation</h3>
            <p>Sentence case headings; uppercase eyebrows (<code>01 · Title</code>); closed em-dashes (<code>—</code>); en-dashes for years (<code>2023–2024</code>); <code>↗</code> for external links.</p>
          </div>
        </div>
      </section>
    </article>
  );
}
