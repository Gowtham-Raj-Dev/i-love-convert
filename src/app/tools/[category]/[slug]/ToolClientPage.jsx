"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Share2, Check, ShieldCheck, ArrowLeft } from "lucide-react";
import { useRecentTools } from "../../../../hooks/useRecentTools";
import { CATEGORY_STYLE } from "../../../../lib/site";
import ToolRenderer from "../../../../tools/ToolRenderer";
import FavoriteButton from "../../../../components/FavoriteButton";
import ToolWorkspace from "../../../../components/ToolWorkspace";
import ToolCard from "../../../../components/ToolCard";
import FAQAccordion from "../../../../components/FAQAccordion";

export default function ToolClientPage({ tool, categoryName, relatedTools = [] }) {
  const { addRecentTool } = useRecentTools();
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    addRecentTool(tool.slug);
  }, [tool.slug, addRecentTool]);

  const handleShare = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 1800);
  };

  const catStyle = CATEGORY_STYLE[tool.category];

  return (
    <div>
      {/* Above-the-fold Studio Header */}
      <header className="ilc-studio-head">
        <div>
          <span
            className="ilc-badge-subtle"
            style={{
              color: catStyle?.color || "var(--accent)",
              backgroundColor: catStyle?.tint || "var(--accent-light)",
              marginBottom: "0.35rem",
            }}
          >
            {categoryName}
          </span>
          <h1 className="ilc-studio-title">{tool.h1 || tool.name}</h1>
          <p className="ilc-studio-desc">{tool.desc}</p>
        </div>

        <div className="ilc-studio-actions">
          <FavoriteButton slug={tool.slug} variant="pill" />
          <button
            type="button"
            onClick={handleShare}
            className="ilc-btn ilc-btn-secondary"
          >
            {shareCopied ? (
              <Check size={15} color="var(--success)" />
            ) : (
              <Share2 size={15} />
            )}
            <span>{shareCopied ? "Copied" : "Share"}</span>
          </button>
        </div>
      </header>

      {/* Main Studio Workspace (Above the fold) */}
      <ToolWorkspace>
        <ToolRenderer slug={tool.slug} />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "0.75rem",
            marginTop: "1rem",
            paddingTop: "0.9rem",
            borderTop: "1px solid var(--border)",
            fontSize: "0.8rem",
            color: "var(--text-secondary)",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
            <ShieldCheck size={14} color="var(--accent)" />
            Processed locally inside your browser — files never upload to a server.
          </span>
          <Link
            href={`/category/${tool.category}/`}
            style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontWeight: 600 }}
          >
            <ArrowLeft size={13} />
            <span>Back to {categoryName}</span>
          </Link>
        </div>
      </ToolWorkspace>

      {/* Instructions & Architecture Notes Below Workspace */}
      <div className="ilc-studio-docs">
        <section className="ilc-doc-card">
          <h2>How to use {tool.name}</h2>
          <ol className="ilc-steps-list">
            {tool.steps.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </section>

        <section className="ilc-doc-card">
          <h2>Privacy &amp; Studio Highlights</h2>
          <ul className="ilc-feature-list">
            <li>
              <span className="ilc-feature-dot" aria-hidden="true" />
              <span>
                <strong>Client-side execution:</strong> Transformations run inside your browser sandbox with no remote server queue.
              </span>
            </li>
            <li>
              <span className="ilc-feature-dot" aria-hidden="true" />
              <span>
                <strong>Zero accounts:</strong> Launch and export directly without registration or daily usage throttles.
              </span>
            </li>
            <li>
              <span className="ilc-feature-dot" aria-hidden="true" />
              <span>
                <strong>Device compatibility:</strong> Clean, touch-ready studio layout across desktop, tablet, and phone screens.
              </span>
            </li>
          </ul>
        </section>
      </div>

      {/* Collapsible FAQs */}
      {tool.faqs?.length > 0 && (
        <section style={{ marginTop: "2.25rem", maxWidth: "820px" }}>
          <h2 className="ilc-section-title" style={{ marginBottom: "1rem" }}>
            Frequently Asked Questions
          </h2>
          <FAQAccordion faqs={tool.faqs} />
        </section>
      )}

      {/* Related Tools */}
      {relatedTools.length > 0 && (
        <section style={{ marginTop: "3rem" }}>
          <div className="ilc-section-head">
            <div>
              <h2 className="ilc-section-title">Related {categoryName}</h2>
              <p className="ilc-section-subtitle">
                Continue your workflow with neighboring tools in this category.
              </p>
            </div>
            <Link href={`/category/${tool.category}/`} className="ilc-section-more">
              View all in {categoryName}
            </Link>
          </div>
          <div className="ilc-grid-4">
            {relatedTools.map((rel) => (
              <ToolCard key={rel.slug} tool={rel} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
