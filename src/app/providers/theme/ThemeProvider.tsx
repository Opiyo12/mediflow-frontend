import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ThemeContext } from "./ThemeContext";
import type { Theme } from "./ThemeContext";

// Keep in sync with the small script in index.html.
const STORAGE_KEY = "mediflow.theme";

/** The saved theme, or the computer's own setting if nothing was saved yet. */
function getStartingTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark") {
    return saved;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/** Remembers light/dark mode and applies it to the whole page. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getStartingTheme);

  // Whenever the theme changes: update <html class="dark"> and remember the choice.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  function toggleTheme() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
}
