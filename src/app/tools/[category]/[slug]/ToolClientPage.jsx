"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Gift, MonitorSmartphone, Share2, ShieldCheck, UserX, Zap } from "lucide-react";
import { useRecentTools } from "../../../../hooks/useRecentTools";
import { catVars } from "../../../../lib/site";
import { toolIcon } from "../../../../lib/toolIcons";
import ToolRenderer from "../../../../tools/ToolRenderer";
import FavoriteButton from "../../../../components/FavoriteButton";
import ToolWorkspace from "../../../../components/ToolWorkspace";
import ToolCard from "../../../../components/ToolCard";
import FAQAccordion from "../../../../components/FAQAccordion";
import Breadcrumbs from "../../../../components/Breadcrumbs";
import ToolFeedback from "../../../../components/ToolFeedback";

const PERKS = [
  { icon: ShieldCheck, title: "Private", text: "Your files are processed in this browser tab and never uploaded." },
  { icon: Zap, title: "Fast", text: "No upload queue. Results show up in seconds." },
  { icon: Gift, title: "Free", text: "No sign-up, no watermark, and no daily limit." },
  { icon: MonitorSmartphone, title: "Any device", text: "Works on phones, tablets, and computers." },
];

export default function ToolClientPage({ tool, categoryName, relatedTools = [], moreTools = [], children }) {
  const { addRecentTool } = useRecentTools();
  const [shareCopied, setShareCopied] = useState(false);
  const Icon = toolIcon(tool.slug, tool.category);

  useEffect(() => {
    addRecentTool(tool.slug);
  }, [tool.slug, addRecentTool]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: tool.name, url });
        return;
      } catch {
        // fall back to copy
      }
    }
    navigator.clipboard?.writeText(url);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 1800);
  };

  return (
    <div style={catVars(tool.category)}>
      <section className="tk-tool-hero">
        <div className="ilc-container">
          <Breadcrumbs
            items={[
              { label: categoryName, url: `/category/${tool.category}/` },
              { label: tool.name },
            ]}
          />
          <div className="tk-tool-head">
            <span className="tk-tool-icon is-lg" aria-hidden="true">
              <Icon size={28} />
            </span>
            <div className="tk-tool-head-text">
              <div className="tk-tool-badges">
                <Link href={`/category/${tool.category}/`} className="tk-cat-pill">
                  {categoryName}
                </Link>
                {tool.isNew ? <span className="tk-new-badge">New</span> : null}
              </div>
              <h1 className="tk-tool-title">{tool.h1 || tool.name}</h1>
              <p className="tk-tool-desc">{tool.desc}</p>
            </div>
            <div className="tk-tool-actions">
              <FavoriteButton slug={tool.slug} variant="pill" />
              <button type="button" onClick={handleShare} className="ilc-btn ilc-btn-secondary">
                {shareCopied ? <Check size={15} /> : <Share2 size={15} />}
                <span>{shareCopied ? "Link copied" : "Share"}</span>
              </button>
            </div>
          </div>
          <ul className="tk-tool-trust">
            <li>
              <ShieldCheck size={15} aria-hidden="true" /> Runs in your browser
            </li>
            <li>
              <UserX size={15} aria-hidden="true" /> No sign-up
            </li>
            <li>
              <Gift size={15} aria-hidden="true" /> Free, no watermark
            </li>
          </ul>
        </div>
      </section>

      <div className="ilc-container tk-tool-body">
        <ToolWorkspace className="tk-workspace">
          <ToolRenderer slug={tool.slug} />
        </ToolWorkspace>

        <ToolFeedback tool={tool} />

        <div className="tk-tool-info">
          <section className="tk-info-card">
            <h2>How to use {tool.name}</h2>
            <ol className="tk-steps-list">
              {tool.steps.map((step, idx) => (
                <li key={idx}>
                  <span className="tk-step-dot">{idx + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>
          <section className="tk-info-card">
            <h2>Why use this tool</h2>
            <ul className="tk-perk-list">
              {PERKS.map((p) => {
                const PIcon = p.icon;
                return (
                  <li key={p.title}>
                    <span className="tk-perk-icon" aria-hidden="true">
                      <PIcon size={16} />
                    </span>
                    <span>
                      <strong>{p.title}.</strong> {p.text}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        {children}

        {tool.faqs?.length > 0 && (
          <section className="tk-section tk-faq-wrap is-left">
            <h2 className="tk-h2 is-sm">Frequently asked questions</h2>
            <FAQAccordion faqs={tool.faqs} />
          </section>
        )}

        {relatedTools.length > 0 && (
          <section className="tk-section">
            <div className="tk-section-head">
              <div>
                <h2 className="tk-h2 is-sm">More {categoryName.toLowerCase()}</h2>
              </div>
              <Link href={`/category/${tool.category}/`} className="tk-link-btn">
                See all <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <div className="tk-compact-grid">
              {relatedTools.map((rel) => (
                <ToolCard key={rel.slug} tool={rel} compact showCategory={false} />
              ))}
            </div>
          </section>
        )}

        {moreTools.length > 0 && (
          <section className="tk-section" style={{ paddingTop: 0 }}>
            <div className="tk-section-head">
              <div>
                <h2 className="tk-h2 is-sm">Popular tools</h2>
              </div>
              <Link href="/tools/" className="tk-link-btn">
                All tools <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <div className="tk-compact-grid">
              {moreTools.map((rel) => (
                <ToolCard key={rel.slug} tool={rel} compact />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
