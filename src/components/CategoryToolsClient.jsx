"use client";

import { useState, useMemo } from "react";
import SearchBar from "./SearchBar";
import ToolCard from "./ToolCard";
import { SearchX } from "lucide-react";

export default function CategoryToolsClient({ categoryTools, categoryName }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categoryTools;
    return categoryTools.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        t.keywords.toLowerCase().includes(q)
    );
  }, [categoryTools, query]);

  return (
    <div>
      <div style={{ marginBottom: "1.5rem" }}>
        <SearchBar
          value={query}
          onChange={setQuery}
          mode="filter"
          showShortcut={false}
          placeholder={`Search inside ${categoryName}...`}
        />
      </div>

      {filtered.length > 0 ? (
        <div className="ilc-grid-3">
          {filtered.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="ilc-empty-state">
          <SearchX size={34} className="ilc-empty-icon" />
          <h3>No matching tools in {categoryName}</h3>
          <p>Nothing matched &ldquo;{query}&rdquo;.</p>
          <button
            type="button"
            className="ilc-btn ilc-btn-primary"
            onClick={() => setQuery("")}
          >
            Reset Filter
          </button>
        </div>
      )}
    </div>
  );
}
