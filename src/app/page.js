import Link from "next/link";
import { Star, ArrowRight, Layers } from "lucide-react";
import { tools, categories } from "../data/tools";
import { POPULAR_TOOL_SLUGS, SITE } from "../lib/site";
import QuickDropWorkbench from "../components/QuickDropWorkbench";
import ToolCard from "../components/ToolCard";
import CategoryCard from "../components/CategoryCard";
import RecentlyUsedSection from "../components/RecentlyUsedSection";
import FavoritesSection from "../components/FavoritesSection";
import PrivacyBanner from "../components/PrivacyBanner";
import FAQAccordion from "../components/FAQAccordion";

export const metadata = {
  title: "ILoveConvert — Everything You Need to Convert, Create & Optimize",
  description:
    "54 free browser-based tools for images, vectors, PDFs, developer code, text, colors, and QR/barcodes. No uploads, no accounts, instant results.",
  alternates: {
    canonical: `${SITE.url}/`,
  },
};

const HOME_FAQS = [
  {
    q: "How does ILoveConvert process files without uploading them?",
    a: "Every conversion runs directly inside your browser using HTML5 Canvas, pdf-lib, pdf.js, jsQR, and client-side JavaScript encoders. Your files stay in local browser memory on your device.",
  },
  {
    q: "Do I need an account or subscription?",
    a: "No. All 54 tools across Image, Vector, Document, Developer, Text, Color, and Web utilities are open to use without signups or daily quotas.",
  },
  {
    q: "How does the Universal Quick-Drop Workbench choose tools?",
    a: "When you drop a file or paste text, code, color codes, or a URL, the workbench inspects its real file extension/MIME type or text syntax locally and suggests the matching tools.",
  },
  {
    q: "Are my favorites and recent tools saved anywhere remotely?",
    a: "No. Favorites, recently used tools, and your Light/Dark theme preference are stored solely in your browser's localStorage.",
  },
];

export default function HomePage() {
  const popularTools = POPULAR_TOOL_SLUGS.map((slug) =>
    tools.find((t) => t.slug === slug)
  ).filter(Boolean);

  return (
    <div>
      {/* Hero + Universal Quick-Drop Workbench */}
      <section className="ilc-hero">
        <div className="ilc-container">
          <div className="ilc-hero-header">
            <div className="ilc-hero-eyebrow">
              <span className="ilc-hero-dot" aria-hidden="true" />
              <span>Browser Utility Studio &middot; {tools.length} Tools</span>
            </div>
            <h1 className="ilc-hero-title">
              Everything you need to{" "}
              <span className="ilc-hero-accent">convert, create &amp; optimize.</span>
            </h1>
            <p className="ilc-hero-subtitle">
              54+ powerful tools. No uploads. No accounts. Just instant results, directly in your browser.
            </p>
          </div>

          <QuickDropWorkbench />
        </div>
      </section>

      {/* Recently Used (hidden cleanly when empty) */}
      <RecentlyUsedSection limit={4} />

      {/* Bookmarks (hidden cleanly when empty) */}
      <FavoritesSection limit={4} />

      {/* Popular Tools */}
      <section className="ilc-section ilc-container">
        <div className="ilc-section-head">
          <div>
            <span className="ilc-eyebrow">
              <Star size={12} /> Most Used
            </span>
            <h2 className="ilc-section-title">Popular Studio Tools</h2>
            <p className="ilc-section-subtitle">
              Essential converters and optimizers ready to launch in one click.
            </p>
          </div>
          <Link href="/tools/" className="ilc-section-more">
            <span>Explore all {tools.length} tools</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="ilc-grid-4">
          {popularTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      {/* 7 Categories */}
      <section className="ilc-section ilc-section-surface">
        <div className="ilc-container">
          <div className="ilc-section-head">
            <div>
              <span className="ilc-eyebrow">
                <Layers size={12} /> 7 Disciplines
              </span>
              <h2 className="ilc-section-title">Browse by Category</h2>
              <p className="ilc-section-subtitle">
                Precision workspaces tailored to each format, from raster images and SVG paths to PDFs and code.
              </p>
            </div>
            <Link href="/tools/" className="ilc-section-more">
              <span>Full directory</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="ilc-grid-3">
            {categories.map((cat) => {
              const count = tools.filter((t) => t.category === cat.id).length;
              return <CategoryCard key={cat.id} category={cat} count={count} />;
            })}
          </div>
        </div>
      </section>

      {/* Privacy Architecture */}
      <div className="ilc-section ilc-container">
        <PrivacyBanner />
      </div>

      {/* FAQs */}
      <section className="ilc-section ilc-container" style={{ paddingTop: "0.5rem" }}>
        <div style={{ maxWidth: "780px", margin: "0 auto" }}>
          <div className="ilc-section-head" style={{ justifyContent: "center", textAlign: "center" }}>
            <div>
              <h2 className="ilc-section-title">Frequently Asked Questions</h2>
              <p className="ilc-section-subtitle" style={{ margin: "0.4rem auto 0" }}>
                How ILoveConvert handles files, speed, and privacy locally in your browser.
              </p>
            </div>
          </div>
          <FAQAccordion faqs={HOME_FAQS} />
        </div>
      </section>
    </div>
  );
}
