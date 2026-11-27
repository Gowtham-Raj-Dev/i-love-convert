"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "ilc_favorites";
const LEGACY_KEY = "convertix_favorites";

function readSnapshot() {
  if (typeof window === "undefined") return "[]";
  try {
    const current = localStorage.getItem(STORAGE_KEY);
    if (current) return current;
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      localStorage.setItem(STORAGE_KEY, legacy);
      return legacy;
    }
  } catch {}
  return "[]";
}

function subscribe(cb) {
  if (typeof window === "undefined") return () => {};
  const onEvent = () => cb();
  window.addEventListener("storage", onEvent);
  window.addEventListener("ilc-favorites-change", onEvent);
  return () => {
    window.removeEventListener("storage", onEvent);
    window.removeEventListener("ilc-favorites-change", onEvent);
  };
}

export function useFavorites() {
  const raw = useSyncExternalStore(subscribe, readSnapshot, () => "[]");
  const favorites = useMemo(() => {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [raw]);

  const toggleFavorite = useCallback((slug) => {
    let current = [];
    try {
      current = JSON.parse(readSnapshot());
      if (!Array.isArray(current)) current = [];
    } catch {}
    const updated = current.includes(slug)
      ? current.filter((s) => s !== slug)
      : [slug, ...current];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
    window.dispatchEvent(new Event("ilc-favorites-change"));
  }, []);

  const clearFavorites = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    } catch {}
    window.dispatchEvent(new Event("ilc-favorites-change"));
  }, []);

  const isFavorite = useCallback(
    (slug) => favorites.includes(slug),
    [favorites]
  );

  return { favorites, toggleFavorite, clearFavorites, isFavorite };
}
