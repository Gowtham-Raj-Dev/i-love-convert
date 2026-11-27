"use client";

import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import Breadcrumbs from "../../components/Breadcrumbs";
import ToolCard from "../../components/ToolCard";
import { useFavorites } from "../../hooks/useFavorites";
import { tools } from "../../data/tools";

export default function FavoritesPage() {
  const { favorites, clearFavorites } = useFavorites();
  const favTools = favorites
    .map((slug) => tools.find((t) => t.slug === slug))
    .filter(Boolean);

  return (
    <div className="ilc-page-shell">
      <div className="ilc-container">
        <Breadcrumbs items={[{ label: "Favorites" }]} />

        <div className="ilc-page-header">
          <div>
            <h1 className="ilc-page-title">Saved Favorites ({favTools.length})</h1>
            <p className="ilc-page-desc">
              Tools you bookmark are stored locally inside your browser for instant one-click access.
            </p>
          </div>
          {favTools.length > 0 && (
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={clearFavorites}
            >
              <Trash2 size={14} />
              <span>Clear All</span>
            </button>
          )}
        </div>

        {favTools.length > 0 ? (
          <div className="ilc-grid-3">
            {favTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        ) : (
          <div className="ilc-empty-state">
            <Heart size={38} className="ilc-empty-icon" />
            <h2>No bookmarked tools yet</h2>
            <p>
              Click the heart icon on any tool card or inside a tool studio header to pin your most-used utilities here.
            </p>
            <Link href="/tools/" className="ilc-btn ilc-btn-primary">
              Explore All {tools.length} Tools
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
