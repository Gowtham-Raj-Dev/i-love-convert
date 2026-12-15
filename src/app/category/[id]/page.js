import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categories, tools } from "../../../data/tools";
import { SITE, POPULAR_TOOL_SLUGS, catVars } from "../../../lib/site";
import { clampDescription, breadcrumbJsonLd, ROBOTS } from "../../../lib/seo";
import { categoryIcon } from "../../../lib/toolIcons";
import Breadcrumbs from "../../../components/Breadcrumbs";
import CategoryToolsClient from "../../../components/CategoryToolsClient";
import ToolCard from "../../../components/ToolCard";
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
  const relatedTools = POPULAR_TOOL_SLUGS.map((s) => tools.find((t) => t.slug === s))
    .filter((t) => t && t.category !== id)
    .slice(0, 8);
  const otherCategories = categories.filter((c) => c.id !== id);
  const Icon = categoryIcon(id);
  const newCount = categoryTools.filter((t) => t.isNew).length;

  const schema = breadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: category.name, url: `/category/${id}/` },
  ]);

  return (
    <div style={catVars(id)}>
      <section className="tk-tool-hero">
        <div className="ilc-container">
          <Breadcrumbs items={[{ label: category.name }]} />
          <div className="tk-tool-head">
            <span className="tk-tool-icon is-lg" aria-hidden="true">
              <Icon size={28} />
            </span>
            <div className="tk-tool-head-text">
              <div className="tk-tool-badges">
                <span className="tk-cat-pill">{categoryTools.length} free tools</span>
                {newCount ? <span className="tk-new-badge">{newCount} new</span> : null}
              </div>
              <h1 className="tk-tool-title">{category.name}</h1>
              <p className="tk-tool-desc">{category.desc} Everything runs in your browser, so your files stay private.</p>
            </div>
            <div className="tk-tool-actions">
              <Link href="/tools/" className="ilc-btn ilc-btn-secondary">
                All {tools.length} tools <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="ilc-container tk-tool-body">
        <CategoryToolsClient categoryTools={categoryTools} categoryName={category.name} />

        <section className="tk-section">
          <div className="tk-section-head">
            <div>
              <h2 className="tk-h2 is-sm">Popular in other categories</h2>
            </div>
          </div>
          <div className="tk-compact-grid" style={{ marginBottom: "1.5rem" }}>
            {relatedTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} compact />
            ))}
          </div>
          <div className="tk-chip-row">
            {otherCategories.map((c) => (
              <Link key={c.id} href={`/category/${c.id}/`} className="tk-quick-chip">
                {c.name} ({tools.filter((t) => t.category === c.id).length})
              </Link>
            ))}
          </div>
        </section>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    </div>
  );
}