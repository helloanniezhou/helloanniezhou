import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export const THEME_STORAGE_KEY = "portfolio-theme";

export const THEMES = [
  {
    id: "blue",
    label: "Blue theme",
    ink: "#0000ff",
    favicon: "/cursors/pen.svg",
  },
  {
    id: "pink",
    label: "Baby pink theme",
    ink: "#d62f73",
    favicon: "/cursors/pen-small-pink.svg",
  },
  {
    id: "green",
    label: "Forest green dark theme",
    ink: "#cad63c",
    favicon: "/cursors/pen-small-green.svg",
  },
];

const VALID_THEME_IDS = new Set(THEMES.map((item) => item.id));

function normalizeThemeId(value) {
  if (value === "red") return "green";
  return value && VALID_THEME_IDS.has(value) ? value : null;
}

function readInitialTheme() {
  if (typeof document !== "undefined") {
    const preset = normalizeThemeId(document.documentElement.dataset.theme);
    if (preset) return preset;
  }
  try {
    const saved = normalizeThemeId(window.localStorage.getItem(THEME_STORAGE_KEY));
    if (saved) return saved;
  } catch {
    // Ignore storage access errors in restricted browsing modes.
  }
  return "blue";
}

const ThemeContext = createContext({
  theme: "blue",
  setTheme: () => {},
  currentTheme: THEMES[0],
  themes: THEMES,
});

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readInitialTheme);

  const setTheme = (nextTheme) => {
    if (!VALID_THEME_IDS.has(nextTheme)) return;
    setThemeState(nextTheme);
  };

  const currentTheme = useMemo(
    () => THEMES.find((item) => item.id === theme) || THEMES[0],
    [theme]
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors.
    }
    const favicon = document.querySelector('link[rel="icon"]');
    if (favicon && currentTheme.favicon) {
      favicon.setAttribute("href", currentTheme.favicon);
    }
  }, [theme, currentTheme]);

  const value = useMemo(
    () => ({ theme, setTheme, currentTheme, themes: THEMES }),
    [theme, currentTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
