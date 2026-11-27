"use client";

import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";
import { tools } from "../data/tools";
import { useRecentTools } from "../hooks/useRecentTools";
import ToolCard from "./ToolCard";

export default function RecentlyUsedSection({ limit = 4 }) {
  const { recentSlugs } = useRecentTools();
  const recentTools = recentSlugs
    .map((slug) => tools.find((t) => t.slug === slug))
    .filter(Boolean)
    .slice(0, limit);

  if (recentTools.length === 0) return null;

  return (
    <section className="ilc-section ilc-container">
      <div className="ilc-section-head">
        <div className="ilc-section-heading-group">
          <span className="ilc-eyebrow">
            <Clock size={13} /> History
          </span>
          <h2 className="ilc-section-title">Recently Used</h2>
        </div>
        <Link href="/recently-used/" className="ilc-section-more">
          <span>View all</span>
          <ArrowRight size={14} />
        </Link>
      </div>
      <div className="ilc-grid-4">
        {recentTools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} compact />
        ))}
      </div>
    </section>
  );
}
