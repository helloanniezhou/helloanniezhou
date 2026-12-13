# Portfolio Design System

Live tokens, color swatches, typography specimens, button states, grids, motion demos, and cursor pads live interactively at **`/design-system`** (`src/pages/DesignSystemPage.jsx`).

This document captures the **principles, writing guidelines, and behavioral rules** that a visual component library cannot express on its own.

---

## Design Principles

1. **Editorial restraint over chrome.** Let typography, whitespace, and 1px hairlines (`--tc-border`) carry hierarchy. Avoid filled button boxes, heavy shadows, or decorative cards.
2. **Two-tone ink + disciplined accent.** Every page uses `--tc-black` and `--tc-grey` on `--surface-card`. Reserve `--accent` strictly for interaction (hover/focus), active project titles, numbered eyebrows, featured quote rules, and signature doodles. Never hardcode hex colors inside standard pages so both `blue` and `pink` themes stay in sync.
3. **Sketchbook tactility.** The pen-nib cursor (`--cursor-pen`), canvas `InkTrail`, handwritten portrait caption (`Knewave`), and animated eyes doodle add human warmth without competing with case-study reading.
4. **Quiet, purposeful motion.** Animations orient the reader (route fade, scroll reveal, spread stagger, directional arrow nudges) and never delay reading or shift layout. Every animated element respects `prefers-reduced-motion: reduce`.

---

## Interaction & Accessibility Rules

- **Focus visibility**: Every interactive control must show a `2px solid var(--accent)` `:focus-visible` outline with clear offset. Focus changes must preserve scroll position.
- **Touch targets**: Maintain a `44px` minimum tap target on mobile (`<= 1024px`) and inside page content. On touch devices (`@media (hover: none)`), reveal hover-only controls (such as the slide-deck trigger and slide nav arrows) by default.
- **Expand and collapse (`src/components/ui/Disclosure.jsx`)**:
  - Use native `<details>` and `<summary>` for built-in keyboard activation and expanded-state semantics—do not add redundant `aria-expanded`.
  - Keep state changes immediate with no height/layout animation.
  - Use `heading` when the trigger acts as a section heading and `id` when paired with `aria-labelledby`.
  - Disclosure labels toggle content; ordinary navigation labels remain links. Hidden links must not participate in mobile focus trapping.
- **Cursor alignment**: Always pair custom pen cursors with the `0 20` hotspot (bottom-left nib tip) so `InkTrail` draws directly from the nib. Restore the native `text` cursor and pause `InkTrail` inside editable inputs, textareas, and `contenteditable` fields.
- **Mobile navigation overlay**: Match the page's centered column and gutters with safe-area top padding, `44px` tap targets, and `180ms` opacity fade without layout translation; respect reduced motion.

---

## Writing & Content Style Guide

### Voice & Persona
- Write in **first-person singular (`"I"`)** from the perspective of a product and design leader bridging emerging technology, user needs, and business outcomes.
- **Direct and grounded**: lead with what was built, why it mattered, and what shipped. Cut vague buzzwords (*"revolutionary"*, *"seamless"*, *"leveraged synergies"*).
- **Outcome-oriented**: tie craft and prototyping to concrete product direction and measurable results (*"$160K volume in two weeks"*, *"scaling Ask Coach from prototype to launch across Fitbit"*).
- **Candid about tension**: frame real problems and trade-offs honestly (*"Data-rich wearables still left users asking: what should I do today?"*, *"Good coaching leaves room to change the plan"*).

### Tone by Context
- **About / Bio**: Warm, confident, concise—three short paragraphs covering (1) breadth & approach, (2) current role & background, (3) a direct contact invitation.
- **Case Studies**: Analytical and editorial. Open each section with an insight, tension, or pivot rather than a generic process label (*"Research"*, *"Solution"*).
- **Captions & Credits**: Matter-of-fact—explain the takeaway in the visual and attribute external sources cleanly (` · Source: Google`).

### Length Rhythm
- **Project title**: 2–4 words (`Project Genie`, `Google Health Coach`).
- **Home project summary**: 1 sentence (~15–22 words) — role/action + what shipped + outcome.
- **Case study intro**: 1–2 sentences (~30–45 words) — ownership, product definition, and scope.
- **Section eyebrow**: `0N · 2–4 words` (`01 · The Problem`).
- **Spread heading (H3)**: 1 insight sentence (~8–14 words).
- **Body paragraph**: 1–3 sentences (~25–55 words) within the `44rem` reading measure; break dense points into a `stack` or `cards` block with bold lead-ins.
- **Featured quote**: 1–2 crisp sentences (~12–28 words) capturing a high-signal user quote or design principle.
- **Caption**: 1 short sentence (~8–18 words).

### Punctuation & Formatting
- **Sentence case** for titles, headings, and navigation; **UPPERCASE** only for small eyebrows, metadata keys, and pager labels (`PREVIOUS` / `NEXT`).
- **Dashes**: closed em-dashes (`—`) in prose; en-dashes (`–`) for date ranges (`2023–2024`, `Jun 2024 – Sep 2025`).
- **Separators**: spaced middle dot (` · `) between inline metadata, principles, and adjacent links.
- **External links**: append ` ↗` to links opening in a new tab.
- **Arrows**: `→` for transitions (*"0→1 PM"*, *"Next →"*) and `←` for *"← Previous"*.
