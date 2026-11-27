"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Clock,
  Heart,
  FolderOpen,
  CornerDownLeft,
  X,
  ArrowRight,
} from "lucide-react";
import { tools, categories } from "../data/tools";
import { CATEGORY_STYLE } from "../lib/site";
import { useFavorites } from "../hooks/useFavorites";
import { useRecentTools } from "../hooks/useRecentTools";

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef(null);
  const router = useRouter();
  const { favorites } = useFavorites();
  const { recentSlugs } = useRecentTools();

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          if (next) {
            setQuery("");
            setActiveIdx(0);
          }
          return next;
        });
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onCustomOpen = () => {
      setQuery("");
      setActiveIdx(0);
      setOpen(true);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("ilc-open-command", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("ilc-open-command", onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 20);
      document.body.style.overflow = "hidden";
      return () => {
        clearTimeout(t);
        document.body.style.overflow = "";
      };
    }
    document.body.style.overflow = "";
    return undefined;
  }, [open]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (!q) {
      const recents = recentSlugs
        .map((s) => tools.find((t) => t.slug === s))
        .filter(Boolean)
        .slice(0, 4)
        .map((t) => ({
          type: "tool",
          group: "Recently Used",
          id: `recent-${t.slug}`,
          label: t.name,
          meta: CATEGORY_STYLE[t.category]?.short || "Tool",
          desc: t.desc,
          href: `/tools/${t.category}/${t.slug}/`,
        }));

      const favs = favorites
        .map((s) => tools.find((t) => t.slug === s))
        .filter(Boolean)
        .slice(0, 4)
        .map((t) => ({
          type: "tool",
          group: "Favorites",
          id: `fav-${t.slug}`,
          label: t.name,
          meta: CATEGORY_STYLE[t.category]?.short || "Tool",
          desc: t.desc,
          href: `/tools/${t.category}/${t.slug}/`,
        }));

      const cats = categories.map((c) => ({
        type: "category",
        group: "Categories",
        id: `cat-${c.id}`,
        label: c.name,
        meta: `${tools.filter((t) => t.category === c.id).length} tools`,
        desc: c.desc,
        href: `/category/${c.id}/`,
      }));

      return [...recents, ...favs, ...cats];
    }

    const matchedCats = categories
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.desc.toLowerCase().includes(q)
      )
      .map((c) => ({
        type: "category",
        group: "Categories",
        id: `cat-${c.id}`,
        label: c.name,
        meta: `${tools.filter((t) => t.category === c.id).length} tools`,
        desc: c.desc,
        href: `/category/${c.id}/`,
      }));

    const matchedTools = tools
      .filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.desc.toLowerCase().includes(q) ||
          t.keywords.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      )
      .slice(0, 12)
      .map((t) => ({
        type: "tool",
        group: "Tools",
        id: `tool-${t.slug}`,
        label: t.name,
        meta: CATEGORY_STYLE[t.category]?.short || "Tool",
        desc: t.desc,
        href: `/tools/${t.category}/${t.slug}/`,
      }));

    return [...matchedTools, ...matchedCats];
  }, [query, recentSlugs, favorites]);

  const navigateItem = (item) => {
    if (!item) return;
    setOpen(false);
    router.push(item.href);
  };

  const handleInputKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((prev) => (items.length ? (prev + 1) % items.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((prev) =>
        items.length ? (prev - 1 + items.length) % items.length : 0
      );
    } else if (e.key === "Enter" && items[activeIdx]) {
      e.preventDefault();
      navigateItem(items[activeIdx]);
    }
  };

  if (!open) return null;

  const groups = [];
  const seen = new Set();
  for (const item of items) {
    if (!seen.has(item.group)) {
      seen.add(item.group);
      groups.push(item.group);
    }
  }

  return (
    <div
      className="ilc-cmd-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette search"
      onClick={() => setOpen(false)}
    >
      <div className="ilc-cmd-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="ilc-cmd-header">
          <Search size={18} className="ilc-cmd-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search tools, formats, categories (e.g. pdf, png, json, qr)..."
            className="ilc-cmd-input"
          />
          <button
            type="button"
            className="ilc-cmd-close"
            onClick={() => setOpen(false)}
            aria-label="Close command palette"
          >
            <X size={16} />
          </button>
        </div>

        <div className="ilc-cmd-list" role="listbox">
          {items.length === 0 ? (
            <div className="ilc-cmd-empty">
              No matching tools or categories for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            groups.map((group) => (
              <div key={group} className="ilc-cmd-group">
                <div className="ilc-cmd-group-label">
                  {group === "Recently Used" && <Clock size={12} />}
                  {group === "Favorites" && <Heart size={12} />}
                  {(group === "Categories" || group === "Tools") && (
                    <FolderOpen size={12} />
                  )}
                  <span>{group}</span>
                </div>
                {items
                  .filter((i) => i.group === group)
                  .map((item) => {
                    const globalIdx = items.findIndex((x) => x.id === item.id);
                    const isSelected = globalIdx === activeIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`ilc-cmd-item ${isSelected ? "is-selected" : ""}`}
                        onMouseEnter={() => setActiveIdx(globalIdx)}
                        onClick={() => navigateItem(item)}
                      >
                        <div className="ilc-cmd-item-left">
                          <span className="ilc-cmd-item-name">{item.label}</span>
                          <span className="ilc-cmd-item-desc">{item.desc}</span>
                        </div>
                        <div className="ilc-cmd-item-right">
                          <span className="ilc-cmd-item-badge">{item.meta}</span>
                          <ArrowRight size={13} aria-hidden="true" />
                        </div>
                      </button>
                    );
                  })}
              </div>
            ))
          )}
        </div>

        <div className="ilc-cmd-footer">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> Navigate
          </span>
          <span>
            <kbd>
              <CornerDownLeft size={10} />
            </kbd>{" "}
            Open
          </span>
          <span>
            <kbd>Esc</kbd> Close
          </span>
        </div>
      </div>
    </div>
  );
}
