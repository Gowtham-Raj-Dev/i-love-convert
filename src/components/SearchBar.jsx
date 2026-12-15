"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X, ArrowRight } from "lucide-react";
import { tools } from "../data/tools";
import { CATEGORY_STYLE, catVars } from "../lib/site";
import { toolIcon } from "../lib/toolIcons";

export default function SearchBar({
  value,
  onChange,
  placeholder = `Search all ${tools.length} tools...`,
  mode = "dropdown",
  showShortcut = true,
  className = "",
}) {
  const [localQuery, setLocalQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const router = useRouter();

  const query = value !== undefined ? value : localQuery;
  const setQuery = (val) => {
    if (onChange) onChange(val);
    else setLocalQuery(val);
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || mode !== "dropdown") return [];
    return tools
      .filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.desc.toLowerCase().includes(q) ||
          t.keywords.toLowerCase().includes(q)
      )
      .slice(0, 7);
  }, [query, mode]);

  useEffect(() => {
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const openCommandPalette = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("ilc-open-command"));
    }
  };

  return (
    <div ref={wrapRef} className={`ilc-searchbar-wrap ${className}`}>
      <div className="ilc-searchbar">
        <Search size={17} className="ilc-searchbar-icon" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (mode === "dropdown") setOpen(true);
          }}
          onFocus={() => mode === "dropdown" && setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && mode === "dropdown" && query.trim()) {
              e.preventDefault();
              const first = results[0];
              router.push(first ? `/tools/${first.category}/${first.slug}/` : `/tools/?q=${encodeURIComponent(query.trim())}`);
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          className="ilc-searchbar-input"
        />
        {query ? (
          <button
            type="button"
            className="ilc-searchbar-clear"
            onClick={() => setQuery("")}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        ) : (
          showShortcut && (
            <button
              type="button"
              onClick={openCommandPalette}
              className="ilc-kbd-trigger"
              title="Open Command Palette (Ctrl+K)"
            >
              Ctrl K
            </button>
          )
        )}
      </div>

      {mode === "dropdown" && open && results.length > 0 && (
        <div className="ilc-search-dropdown" role="listbox">
          {results.map((tool) => {
            const cat = CATEGORY_STYLE[tool.category]?.short || "Tool";
            const Icon = toolIcon(tool.slug, tool.category);
            return (
              <button
                key={tool.slug}
                type="button"
                className="ilc-search-option"
                style={catVars(tool.category)}
                onClick={() => {
                  setOpen(false);
                  setQuery("");
                  router.push(`/tools/${tool.category}/${tool.slug}/`);
                }}
              >
                <span className="tk-tool-icon is-xs" aria-hidden="true">
                  <Icon size={15} />
                </span>
                <div className="ilc-search-option-text">
                  <div className="ilc-search-option-top">
                    <span className="ilc-search-option-name">{tool.name}</span>
                    <span className="ilc-search-option-cat">{cat}</span>
                  </div>
                  <p className="ilc-search-option-desc">{tool.desc}</p>
                </div>
                <ArrowRight size={14} className="ilc-search-option-arrow" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
