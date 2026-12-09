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
    label: "Cream, vermilion, and baby pink theme",
    ink: "#ed4832",
    favicon: "/cursors/pen-small-pink.svg",
  },
  {
    id: "red",
    label: "Chartreuse and dark mustard green theme",
    ink: "#CAD63C",
    favicon: "/cursors/pen-small-red.svg",
  },
];

const VALID_THEME_IDS = new Set(THEMES.map((item) => item.id));

function readInitialTheme() {
  if (typeof document !== "undefined") {
    const preset = document.documentElement.dataset.theme;
    if (preset && VALID_THEME_IDS.has(preset)) return preset;
  }
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && VALID_THEME_IDS.has(saved)) return saved;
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
