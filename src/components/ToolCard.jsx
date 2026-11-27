"use client";

import Link from "next/link";
import {
  Image as ImageIcon,
  Sparkles,
  FileText,
  Code2,
  AlignLeft,
  Palette,
  QrCode,
  ArrowUpRight,
  Wrench,
} from "lucide-react";
import { CATEGORY_STYLE } from "../lib/site";
import FavoriteButton from "./FavoriteButton";

const CATEGORY_ICONS = {
  "image-tools": ImageIcon,
  "vector-tools": Sparkles,
  "document-tools": FileText,
  "developer-tools": Code2,
  "text-tools": AlignLeft,
  "color-tools": Palette,
  "web-tools": QrCode,
};

export default function ToolCard({ tool, compact = false }) {
  const meta = CATEGORY_STYLE[tool.category] || {
    short: "Utility",
    color: "#5B4EE8",
    tint: "rgba(91, 78, 232, 0.1)",
  };
  const Icon = CATEGORY_ICONS[tool.category] || Wrench;
  const href = `/tools/${tool.category}/${tool.slug}/`;

  return (
    <article
      className={`ilc-tool-card ${compact ? "is-compact" : ""}`}
      style={{
        "--cat-color": meta.color,
        "--cat-tint": meta.tint,
        "--cat-dark-color": meta.darkColor || meta.color,
        "--cat-dark-tint": meta.darkTint || meta.tint,
      }}
    >
      <div className="ilc-tool-card-top">
        <div className="ilc-cat-pill">
          <span className="ilc-cat-icon-box" aria-hidden="true">
            <Icon size={15} />
          </span>
          <span>{meta.short}</span>
        </div>
        <FavoriteButton slug={tool.slug} />
      </div>

      <Link href={href} className="ilc-tool-card-body">
        <h3 className="ilc-tool-card-title">{tool.name}</h3>
        <p className="ilc-tool-card-desc">{tool.desc}</p>
        <span className="ilc-tool-card-cta">
          <span>Launch tool</span>
          <ArrowUpRight size={14} className="ilc-tool-card-arrow" aria-hidden="true" />
        </span>
      </Link>
    </article>
  );
}
