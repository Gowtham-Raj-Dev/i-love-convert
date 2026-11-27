"use client";

import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { tools } from "../data/tools";
import { useFavorites } from "../hooks/useFavorites";
import ToolCard from "./ToolCard";

export default function FavoritesSection({ limit = 4 }) {
  const { favorites } = useFavorites();
  const favTools = favorites
    .map((slug) => tools.find((t) => t.slug === slug))
    .filter(Boolean)
    .slice(0, limit);

  if (favTools.length === 0) return null;

  return (
    <section className="ilc-section ilc-container">
      <div className="ilc-section-head">
        <div className="ilc-section-heading-group">
          <span className="ilc-eyebrow">
            <Heart size={13} /> Saved
          </span>
          <h2 className="ilc-section-title">Your Bookmarks</h2>
        </div>
        <Link href="/favorites/" className="ilc-section-more">
          <span>Manage favorites</span>
          <ArrowRight size={14} />
        </Link>
      </div>
      <div className="ilc-grid-4">
        {favTools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} compact />
        ))}
      </div>
    </section>
  );
}
