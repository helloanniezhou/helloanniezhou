# Portfolio design system

## Expand and collapse

Use `src/components/ui/Disclosure.jsx` for inline expandable sections in navigation and page content. It uses native `details` and `summary`, with built-in keyboard activation and expanded-state semantics.

- A chevron points right when collapsed and down when expanded. Sidebar Projects and Archive use `disclosure--trailing` to place it after the label.
- The entire label row is clickable, with a 44px minimum target height on mobile and in page content. Desktop sidebar disclosures match the natural height and typography of adjacent links, with 12px before expanded content.
- Labels use the 15px small-text token, medium weight, and sentence case.
- Use an 8px icon-to-label gap and 24px content indentation.
- Show a blue focus outline for keyboard users; hover uses the existing accent.
- Keep state changes immediate, without layout animation.
- Sidebar Projects starts expanded. Archive starts collapsed.
- Hidden links must not participate in mobile-menu focus trapping.
- Disclosure labels toggle content; ordinary navigation labels remain links.

Shared tokens live in `src/components/ui/Disclosure.css`: `--disclosure-gap`, `--disclosure-indent`, and `--disclosure-target`. Typography and colors reuse the global tokens in `src/App.css`.

```jsx
<Disclosure label="Projects" defaultOpen className="disclosure--trailing">
  <ProjectLinks />
</Disclosure>

<Disclosure id="archive-heading" label="Archive" heading className="disclosure--trailing">
  <ArchivedProjects />
</Disclosure>
```

Use `heading` when the disclosure label is a page section heading. Give it an `id` when the surrounding section uses `aria-labelledby`. Avoid adding redundant `aria-expanded`: the native summary exposes its state automatically.

## Mobile navigation overlay

Match the page’s 52rem centered column and 1.73077rem gutters in the overlay, including safe-area top padding. Menu and Close use matching 24px SVG boxes and 44px tap targets. Fade the overlay over 180ms without translation; morph the hamburger strokes into a cross and move navigation links by 6px during their entrance. Reverse these animations on close; respect reduced motion. Focus changes must preserve scroll position.
