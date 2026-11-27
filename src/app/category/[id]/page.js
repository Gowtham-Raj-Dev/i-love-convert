import Link from "next/link";
import {
  Image as ImageIcon,
  Sparkles,
  FileText,
  Code2,
  AlignLeft,
  Palette,
  QrCode,
  Cpu,
} from "lucide-react";
import { categories, tools } from "../../../data/tools";
import { SITE, CATEGORY_STYLE } from "../../../lib/site";
import { clampDescription, breadcrumbJsonLd, ROBOTS } from "../../../lib/seo";
import Breadcrumbs from "../../../components/Breadcrumbs";
import CategoryToolsClient from "../../../components/CategoryToolsClient";
import ToolCard from "../../../components/ToolCard";

const ICON_MAP = {
  "image-tools": ImageIcon,
  "vector-tools": Sparkles,
  "document-tools": FileText,
  "developer-tools": Code2,
  "text-tools": AlignLeft,
  "color-tools": Palette,
  "web-tools": QrCode,
};

export async function generateStaticParams() {
  return categories.map((cat) => ({ id: cat.id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const category = categories.find((c) => c.id === id);
  if (!category) return {};

  const title = (category.seoTitle || `${category.name} | ${SITE.name}`).replace(
    /ConvertixLab/gi,
    SITE.name
  );
  const desc = clampDescription(category.seoDesc || category.desc);
  const url = `${SITE.url}/category/${id}/`;

  return {
    title,
    description: desc,
    keywords: (category.keywords || category.name).split(", "),
    robots: ROBOTS,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: desc,
      url,
      type: "website",
      siteName: SITE.name,
      images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [SITE.ogImage],
    },
  };
}

export default async function CategoryPage({ params }) {
  const { id } = await params;
  const category = categories.find((c) => c.id === id);

  if (!category) {
    return (
      <div className="ilc-page-shell">
        <div className="ilc-container ilc-empty-state">
          <h1>Category Not Found</h1>
          <Link href="/tools/" className="ilc-btn ilc-btn-primary">
            Browse All Tools
          </Link>
        </div>
      </div>
    );
  }

  const categoryTools = tools.filter((t) => t.category === id);
  const relatedTools = tools
    .filter((t) => t.category !== id)
    .slice(0, 4);
  const otherCategories = categories.filter((c) => c.id !== id);
  const style = CATEGORY_STYLE[id] || {
    color: "var(--accent)",
    tint: "var(--accent-light)",
  };
  const Icon = ICON_MAP[id] || Cpu;

  const schema = breadcrumbJsonLd([
    { name: "Studio", url: "/" },
    { name: category.name, url: `/category/${id}/` },
  ]);

  return (
    <div className="ilc-page-shell">
      <div className="ilc-container">
        <Breadcrumbs items={[{ label: category.name }]} />

        <header
          className="ilc-page-header"
          style={{
            "--cat-color": style.color,
            "--cat-tint": style.tint,
            "--cat-dark-color": style.darkColor || style.color,
            "--cat-dark-tint": style.darkTint || style.tint,
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
            <span className="ilc-category-icon" style={{ width: 52, height: 52, flexShrink: 0 }}>
              <Icon size={24} />
            </span>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                <span className="ilc-category-count">
                  {categoryTools.length} browser tools
                </span>
              </div>
              <h1 className="ilc-page-title" style={{ marginTop: "0.35rem" }}>
                {category.name}
              </h1>
              <p className="ilc-page-desc">{category.desc}</p>
            </div>
          </div>

          <Link href="/tools/" className="ilc-section-more">
            All {tools.length} Tools
          </Link>
        </header>

        <CategoryToolsClient
          categoryTools={categoryTools}
          categoryName={category.name}
        />

        {/* Related cross-category tools */}
        <section className="ilc-section" style={{ paddingBottom: "1rem" }}>
          <div className="ilc-section-head">
            <div>
              <h2 className="ilc-section-title">Popular Across Other Disciplines</h2>
              <p className="ilc-section-subtitle">
                Explore other browser utilities or jump to a different studio category.
              </p>
            </div>
          </div>

          <div className="ilc-grid-4" style={{ marginBottom: "1.75rem" }}>
            {relatedTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} compact />
            ))}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {otherCategories.map((c) => (
              <Link
                key={c.id}
                href={`/category/${c.id}/`}
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              >
                {c.name} ({tools.filter((t) => t.category === c.id).length})
              </Link>
            ))}
          </div>
        </section>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </div>
  );
}
