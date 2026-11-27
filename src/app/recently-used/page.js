"use client";

import Link from "next/link";
import { Clock, Trash2 } from "lucide-react";
import Breadcrumbs from "../../components/Breadcrumbs";
import ToolCard from "../../components/ToolCard";
import { useRecentTools } from "../../hooks/useRecentTools";
import { tools } from "../../data/tools";

export default function RecentlyUsedPage() {
  const { recentSlugs, clearRecentTools } = useRecentTools();
  const recentTools = recentSlugs
    .map((slug) => tools.find((t) => t.slug === slug))
    .filter(Boolean);

  return (
    <div className="ilc-page-shell">
      <div className="ilc-container">
        <Breadcrumbs items={[{ label: "Recently Used" }]} />

        <div className="ilc-page-header">
          <div>
            <h1 className="ilc-page-title">Recently Used ({recentTools.length})</h1>
            <p className="ilc-page-desc">
              Your local session history keeps the last 8 utilities you opened ready to resume.
            </p>
          </div>
          {recentTools.length > 0 && (
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={clearRecentTools}
            >
              <Trash2 size={14} />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {recentTools.length > 0 ? (
          <div className="ilc-grid-3">
            {recentTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        ) : (
          <div className="ilc-empty-state">
            <Clock size={38} className="ilc-empty-icon" />
            <h2>No recent tools yet</h2>
            <p>
              Open any image, PDF, developer, text, color, or web tool and it will automatically appear here.
            </p>
            <Link href="/tools/" className="ilc-btn ilc-btn-primary">
              Browse All {tools.length} Tools
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
