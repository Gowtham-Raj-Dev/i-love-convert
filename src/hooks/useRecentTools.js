"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "ilc_recent_tools";
const LEGACY_KEY = "convertix_recent_tools";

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
  window.addEventListener("ilc-recent-change", onEvent);
  return () => {
    window.removeEventListener("storage", onEvent);
    window.removeEventListener("ilc-recent-change", onEvent);
  };
}

export function useRecentTools() {
  const raw = useSyncExternalStore(subscribe, readSnapshot, () => "[]");
  const recentSlugs = useMemo(() => {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [raw]);

  const addRecentTool = useCallback((slug) => {
    if (!slug) return;
    let current = [];
    try {
      current = JSON.parse(readSnapshot());
      if (!Array.isArray(current)) current = [];
    } catch {}
    if (current[0] === slug) return;
    const updated = [slug, ...current.filter((s) => s !== slug)].slice(0, 8);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
    window.dispatchEvent(new Event("ilc-recent-change"));
  }, []);

  const clearRecentTools = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    } catch {}
    window.dispatchEvent(new Event("ilc-recent-change"));
  }, []);

  return { recentSlugs, addRecentTool, clearRecentTools };
}
