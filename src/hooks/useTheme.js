"use client";

import { useCallback, useSyncExternalStore } from "react";

export const THEME_KEY = "ilc_theme";
const LEGACY_THEME_KEY = "theme";

export const THEME_SCRIPT = `
(function(){
  try {
    var k = '${THEME_KEY}';
    var saved = localStorage.getItem(k) || localStorage.getItem('${LEGACY_THEME_KEY}');
    var t = saved === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    document.documentElement.style.colorScheme = t;
  } catch (e) {
    document.documentElement.dataset.theme = 'light';
  }
})();
`;

function subscribe(cb) {
  if (typeof window === "undefined") return () => {};
  const onEvent = () => cb();
  window.addEventListener("storage", onEvent);
  window.addEventListener("ilc-theme-change", onEvent);
  return () => {
    window.removeEventListener("storage", onEvent);
    window.removeEventListener("ilc-theme-change", onEvent);
  };
}

function getSnapshot() {
  if (typeof document === "undefined") return "light";
  try {
    const attr = document.documentElement.dataset.theme;
    if (attr === "dark" || attr === "light") return attr;
    const saved =
      localStorage.getItem(THEME_KEY) || localStorage.getItem(LEGACY_THEME_KEY);
    return saved === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function useTheme() {
  // The <head> THEME_SCRIPT sets data-theme before paint and setTheme() updates it.
  // Do not write the attribute from an effect here: during hydration the server
  // snapshot ("light") would overwrite a saved dark theme.
  const theme = useSyncExternalStore(subscribe, getSnapshot, () => "light");

  const setTheme = useCallback((next) => {
    const val = next === "dark" ? "dark" : "light";
    try {
      localStorage.setItem(THEME_KEY, val);
      localStorage.setItem(LEGACY_THEME_KEY, val);
    } catch {}
    document.documentElement.dataset.theme = val;
    document.documentElement.style.colorScheme = val;
    window.dispatchEvent(new Event("ilc-theme-change"));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(getSnapshot() === "dark" ? "light" : "dark");
  }, [setTheme]);

  return { theme, setTheme, toggleTheme };
}
