"use client";

import { useState, useMemo, useEffect } from "react";
import { tools, categories } from "../data/tools";
import { POPULAR_TOOL_SLUGS } from "../lib/site";
import { useFavorites } from "../hooks/useFavorites";
import { useRecentTools } from "../hooks/useRecentTools";
import SearchBar from "./SearchBar";
import ToolCard from "./ToolCard";
import { SearchX } from "lucide-react";

const SPECIAL_FILTERS = [
  { id: "all", label: "All Tools" },
  { id: "new", label: "New tools" },
  { id: "popular", label: "Popular" },
  { id: "recent", label: "Recently Used" },
  { id: "favorites", label: "Favorites" },
];

export default function AllToolsClient() {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const { favorites } = useFavorites();
  const { recentSlugs } = useRecentTools();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const id = requestAnimationFrame(() => {
      const q = new URLSearchParams(window.location.search).get("q");
      if (q) setQuery(q);
      const f = new URLSearchParams(window.location.search).get("filter");
      if (f && (f === "new" || f === "popular" || categories.some((c) => c.id === f))) setActiveFilter(f);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const filteredTools = useMemo(() => {
    let list = tools;

    if (activeFilter === "new") {
      list = tools.filter((t) => t.isNew);
    } else if (activeFilter === "popular") {
      list = POPULAR_TOOL_SLUGS.map((s) => tools.find((t) => t.slug === s)).filter(
        Boolean
      );
    } else if (activeFilter === "recent") {
      list = recentSlugs
        .map((s) => tools.find((t) => t.slug === s))
        .filter(Boolean);
    } else if (activeFilter === "favorites") {
      list = favorites
        .map((s) => tools.find((t) => t.slug === s))
        .filter(Boolean);
    } else if (activeFilter !== "all") {
      list = tools.filter((t) => t.category === activeFilter);
    }

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.desc.toLowerCase().includes(q) ||
          t.keywords.toLowerCase().includes(q)
      );
    }

    return list;
  }, [activeFilter, query, favorites, recentSlugs]);

  const filterCount = (id) => {
    if (id === "all") return tools.length;
    if (id === "new") return tools.filter((t) => t.isNew).length;
    if (id === "popular") return POPULAR_TOOL_SLUGS.length;
    if (id === "recent") return recentSlugs.length;
    if (id === "favorites") return favorites.length;
    return tools.filter((t) => t.category === id).length;
  };

  return (
    <div>
      <div className="ilc-page-header">
        <div>
          <h1 className="ilc-page-title">All Tools ({tools.length})</h1>
          <p className="ilc-page-desc">
            Search and filter every tool. Each one runs in your browser, so your files stay on your device.
          </p>
        </div>

        <SearchBar
          value={query}
          onChange={setQuery}
          mode="filter"
          placeholder="Filter tools by name or description..."
        />
      </div>

      {/* Mobile horizontal filter pills */}
      <div className="ilc-mobile-filter-tabs" role="tablist" aria-label="Tool filters">
        {[...SPECIAL_FILTERS, ...categories.map((c) => ({ id: c.id, label: c.name }))].map(
          (item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === item.id}
              className={`ilc-mobile-tab ${activeFilter === item.id ? "is-active" : ""}`}
              onClick={() => setActiveFilter(item.id)}
            >
              {item.label} ({filterCount(item.id)})
            </button>
          )
        )}
      </div>

      <div className="ilc-directory-layout">
        <aside className="ilc-directory-sidebar" aria-label="Filter directory">
          <div className="ilc-sidebar-heading">Collections</div>
          {SPECIAL_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`ilc-filter-btn ${activeFilter === item.id ? "is-active" : ""}`}
              onClick={() => setActiveFilter(item.id)}
            >
              <span>{item.label}</span>
              <span className="ilc-filter-count">{filterCount(item.id)}</span>
            </button>
          ))}

          <div className="ilc-sidebar-heading" style={{ marginTop: "0.5rem" }}>
            Categories
          </div>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`ilc-filter-btn ${activeFilter === cat.id ? "is-active" : ""}`}
              onClick={() => setActiveFilter(cat.id)}
            >
              <span>{cat.name}</span>
              <span className="ilc-filter-count">{filterCount(cat.id)}</span>
            </button>
          ))}
        </aside>

        <div>
          {filteredTools.length > 0 ? (
            <div className="ilc-grid-3">
              {filteredTools.map((tool) => (
                <ToolCard key={tool.slug} tool={tool} />
              ))}
            </div>
          ) : (
            <div className="ilc-empty-state">
              <SearchX size={36} className="ilc-empty-icon" />
              <h2>No matching tools</h2>
              <p>
                {activeFilter === "favorites"
                  ? "Bookmark tools with the heart icon to build your personal quick-access list."
                  : activeFilter === "recent"
                  ? "Tools you open will automatically appear in your recent history."
                  : `Nothing matched "${query}". Try clearing your search or switching back to All Tools.`}
              </p>
              <button
                type="button"
                className="ilc-btn ilc-btn-primary"
                onClick={() => {
                  setQuery("");
                  setActiveFilter("all");
                }}
              >
                Show All {tools.length} Tools
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
