import React, { useRef, useState } from "react";
import { useTheme } from "../context/ThemeContext";
import "./ThemeSwatch.css";

export default function ThemeSwatch() {
  const { theme, setTheme, themes } = useTheme();
  const [ripplingId, setRipplingId] = useState(null);
  const buttonRefs = useRef([]);

  const handleSelect = (id) => {
    setTheme(id);
    setRipplingId(null);
    window.requestAnimationFrame(() => {
      setRipplingId(id);
    });
  };

  const handleKeyDown = (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const currentIndex = buttonRefs.current.indexOf(document.activeElement);
    if (currentIndex === -1) return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (currentIndex + step + themes.length) % themes.length;
    const nextTheme = themes[nextIndex];
    buttonRefs.current[nextIndex]?.focus();
    handleSelect(nextTheme.id);
  };

  return (
    <div
      className="theme-swatch"
      role="group"
      aria-label="Color theme"
      onKeyDown={handleKeyDown}
    >
      {themes.map((item, index) => {
        const active = theme === item.id;
        return (
          <button
            key={item.id}
            id={`theme-swatch-${item.id}`}
            ref={(element) => {
              buttonRefs.current[index] = element;
            }}
            type="button"
            aria-pressed={active}
            aria-label={item.label}
            title={item.label}
            className={`theme-swatch__btn theme-swatch__btn--${item.id}${active ? " is-active" : ""}${ripplingId === item.id ? " is-rippling" : ""}`}
            onClick={() => handleSelect(item.id)}
            onAnimationEnd={() => {
              if (ripplingId === item.id) setRipplingId(null);
            }}
          >
            <span className="theme-swatch__dot" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
