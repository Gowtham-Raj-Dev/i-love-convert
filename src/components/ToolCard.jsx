"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORY_STYLE, catVars } from "../lib/site";
import { toolIcon } from "../lib/toolIcons";
import FavoriteButton from "./FavoriteButton";

export default function ToolCard({ tool, compact = false, showCategory = true }) {
  const meta = CATEGORY_STYLE[tool.category];
  const Icon = toolIcon(tool.slug, tool.category);
  const href = `/tools/${tool.category}/${tool.slug}/`;

  if (compact) {
    return (
      <Link href={href} className="tk-card-compact" style={catVars(tool.category)}>
        <span className="tk-tool-icon is-sm" aria-hidden="true">
          <Icon size={18} />
        </span>
        <span className="tk-card-compact-text">
          <span className="tk-card-title">{tool.name}</span>
          {showCategory && meta ? <span className="tk-card-cat">{meta.short}</span> : null}
        </span>
        {tool.isNew ? <span className="tk-new-badge">New</span> : null}
        <ArrowRight size={15} className="tk-card-arrow" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <article className="tk-card" style={catVars(tool.category)}>
      <div className="tk-card-top">
        <span className="tk-tool-icon" aria-hidden="true">
          <Icon size={22} />
        </span>
        <div className="tk-card-flags">
          {tool.isNew ? <span className="tk-new-badge">New</span> : null}
          <FavoriteButton slug={tool.slug} />
        </div>
      </div>
      <Link href={href} className="tk-card-link">
        <h3 className="tk-card-title">{tool.name}</h3>
        <p className="tk-card-desc">{tool.desc}</p>
        <span className="tk-card-cta">
          Open tool <ArrowRight size={14} aria-hidden="true" />
        </span>
      </Link>
    </article>
  );
}
