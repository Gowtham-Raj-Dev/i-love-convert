"use client";

import { Sun, Moon } from "lucide-react";
import { useTheme } from "../hooks/useTheme";

export default function ThemeToggle({ className = "" }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`ilc-icon-btn ilc-theme-btn ${className}`}
      aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      title={theme === "dark" ? "Light mode" : "Dark mode"}
    >
      <Sun size={18} data-theme-icon="dark" aria-hidden="true" />
      <Moon size={18} data-theme-icon="light" aria-hidden="true" />
    </button>
  );
}
