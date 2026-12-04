"use client";

import { Moon, Sun } from "@phosphor-icons/react/dist/ssr";

export const THEME_KEY = "qk-theme";

export default function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // storage unavailable (private mode etc.) — the toggle still works for this visit
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label="Toggle light and dark theme"
      title="Toggle theme"
    >
      <Sun className="icon-sun" size={17} weight="duotone" aria-hidden="true" />
      <Moon
        className="icon-moon"
        size={17}
        weight="duotone"
        aria-hidden="true"
      />
    </button>
  );
}
