import React from "react";
import { Link } from "react-router-dom";
import "./SketchbookPage.css";

const projects = [
  {
    number: "01",
    title: "Project Genie",
    kind: "AI · World models",
    description: "Shaping a product vision for an emerging world model through cross-functional prototyping.",
    image: "/project-images/project-genie/library-cat.webp",
    alt: "A character and scene created for Project Genie",
    className: "sketch-card--genie",
    slug: "project-genie",
  },
  {
    number: "02",
    title: "Fitbit & Pixel Watch",
    kind: "Health · Wearables",
    description: "Turning wearable data into personalized guidance across health and fitness.",
    image: "/project-images/fitness-for-fitbit/readiness-watch-only.png",
    alt: "Fitbit readiness experience on a smartwatch",
    className: "sketch-card--fitbit",
    slug: "fitness-for-fitbit",
  },
  {
    number: "03",
    title: "Google Go",
    kind: "Search · Emerging markets",
    description: "Building a fast, low-data search experience for emerging markets.",
    image: "/project-images/google-go/340bef17e035803d9c95e32ac94d30e0.gif",
    alt: "Google Go search experience",
    className: "sketch-card--google-go",
    slug: "google-go",
  },
  {
    number: "04",
    title: "Airwallex",
    kind: "Fintech · Payments",
    description: "Launching no-code payment acceptance for businesses operating across borders.",
    image: "/project-images/airwallex/341bef17e035807991d8f683a4709f29.png",
    alt: "Airwallex payment link creation interface",
    className: "sketch-card--airwallex",
    slug: "airwallex",
  },
];

function SketchCard({ project }) {
  return (
    <Link className={`sketch-card ${project.className}`} to={`/projects/${project.slug}`}>
      <div className="sketch-card__image-wrap">
        <img src={project.image} alt={project.alt} loading="lazy" decoding="async" />
        <span className="sketch-card__arrow" aria-hidden="true">↗</span>
      </div>
      <div className="sketch-card__meta">
        <span className="sketch-card__number">{project.number}</span>
        <span className="sketch-card__kind">{project.kind}</span>
      </div>
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      <span className="sketch-card__read">Read the story <span aria-hidden="true">↗</span></span>
    </Link>
  );
}

export default function SketchbookPage() {
  return (
    <main className="sketchbook-page">
      <a className="sketch-skip" href="#sketch-work">Skip to selected work</a>
      <header className="sketch-topbar">
        <Link className="sketch-mark" to="/" aria-label="Annie Zhou home">
          <span>Annie Zhou<br /><small>Product &amp; design leader</small></span>
        </Link>
        <nav className="sketch-nav" aria-label="Main navigation">
          <a href="#sketch-work">Work</a>
          <a href="#sketch-about">About</a>
          <a href="https://www.linkedin.com/in/annieyezhou/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
        </nav>
        <Link className="sketch-version-link" to="/">Original portfolio ↗</Link>
      </header>

      <section className="sketch-hero" aria-labelledby="sketch-title">
        <div className="sketch-hero__copy">
          <p className="sketch-eyebrow"><span className="sketch-dot" /> Annie Zhou · Portfolio</p>
          <h1 id="sketch-title">Designing<br />what comes <em>next.</em></h1>
          <p className="sketch-hero__lede">I’m a product and design leader with 10+ years building 0→1 experiences across AI and consumer products.</p>
          <a className="sketch-hero__cta" href="#sketch-work">View selected work <span aria-hidden="true">↓</span></a>
        </div>
        <div className="sketch-hero__art" aria-label="Project Genie generated world imagery">
          <div className="sketch-hero__collage">
            <img className="sketch-hero__world" src="/project-images/project-genie/library-cat.webp" alt="A character inside a generated library world" fetchPriority="high" />
            <img className="sketch-hero__world-detail sketch-hero__world-detail--one" src="/project-images/project-genie/folded-flyer.webp" alt="A paper airplane flying through a generated landscape" />
            <img className="sketch-hero__world-detail sketch-hero__world-detail--two" src="/project-images/project-genie/clayplace.webp" alt="A ladybug in a colorful generated world" />
          </div>
          <div className="sketch-hero__caption"><span>Featured work</span><strong>Project Genie</strong><span>Google Labs · Design lead</span></div>
        </div>
        <div className="sketch-hero__footnote"><span>Currently</span> Leading design for Project Genie at Google Labs</div>
      </section>

      <section className="sketch-work" id="sketch-work" aria-labelledby="sketch-work-title">
        <div className="sketch-section-head">
          <div>
            <p className="sketch-eyebrow">Product design · Strategy · 0→1</p>
            <h2 id="sketch-work-title">Selected work<span className="sketch-blue-period">.</span></h2>
          </div>
          <p className="sketch-section-head__aside">AI, health, search, and global payments.</p>
        </div>
        <div className="sketch-grid">
          {projects.map((project) => <SketchCard key={project.slug} project={project} />)}
        </div>
      </section>

      <section className="sketch-about" id="sketch-about" aria-labelledby="sketch-about-title">
        <div className="sketch-about__label">About</div>
        <div className="sketch-about__body">
          <h2 id="sketch-about-title">Human-centered design<br /><em>for emerging technology.</em></h2>
          <div className="sketch-about__text">
            <p>I bring together AI-native design, consumer product intuition, and product strategy. My background in human-centered design and a Harvard MBA helps me move between the details of an interaction and the bigger questions behind it.</p>
            <p>These days, I lead design for Project Genie at Google Labs—working across product and research to explore what emerging technology can make possible.</p>
            <Link to="/resume">View resume <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>

      <footer className="sketch-footer">
        <div><span>Annie Zhou</span></div>
        <a href="https://www.linkedin.com/in/annieyezhou/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
        <span>Designed and developed by Annie Zhou · <Link to="/">Back to original site</Link></span>
      </footer>
    </main>
  );
}
