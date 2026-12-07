import React from "react";
import "./Disclosure.css";

/** Native disclosure: Projects defaults open; secondary content defaults closed. */
export default function Disclosure({ id, label, defaultOpen = false, heading = false, className = "", children }) {
  return (
    <details className={`disclosure ${className}`} open={defaultOpen || undefined}>
      <summary className="disclosure__trigger">
        <svg className="disclosure__icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {heading ? <h2 id={id} className="disclosure__label">{label}</h2> : <span id={id}>{label}</span>}
      </summary>
      <div className="disclosure__content">{children}</div>
    </details>
  );
}
