import Link from "next/link";
import { tools, categories } from "../../../../data/tools";
import { SITE, POPULAR_TOOL_SLUGS } from "../../../../lib/site";
import { clampDescription, breadcrumbJsonLd, ROBOTS } from "../../../../lib/seo";
import ToolClientPage from "./ToolClientPage";

export async function generateStaticParams() {
  return tools.map((tool) => ({
    category: tool.category,
    slug: tool.slug,
  }));
}

export async function generateMetadata({ params }) {
  const { category: catId, slug } = await params;
  const tool = tools.find((t) => t.slug === slug && t.category === catId);
  if (!tool) return {};

  const title = (tool.title || `${tool.h1 || tool.name} | ${SITE.name}`).replace(
    /ConvertixLab/gi,
    SITE.name
  );
  const desc = clampDescription(tool.seoDesc || tool.desc);
  const url = `${SITE.url}/tools/${catId}/${slug}/`;

  return {
    title,
    description: desc,
    keywords: (tool.keywords || tool.name).split(", "),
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

export default async function ToolPage({ params }) {
  const { category: catId, slug } = await params;
  const tool = tools.find((t) => t.slug === slug && t.category === catId);
  const category = categories.find((c) => c.id === catId);

  if (!tool || !category) {
    return (
      <div className="ilc-page-shell">
        <div className="ilc-container ilc-empty-state">
          <h1>Tool Not Found</h1>
          <p>The requested path does not map to an active tool.</p>
          <Link href="/tools/" className="ilc-btn ilc-btn-primary">
            Browse All Tools
          </Link>
        </div>
      </div>
    );
  }

  // Same-category tools, starting right after this one so each page links to different neighbours.
  const siblings = tools.filter((t) => t.category === catId);
  const at = siblings.findIndex((t) => t.slug === tool.slug);
  const relatedTools = [...siblings.slice(at + 1), ...siblings.slice(0, at)].slice(0, 8);
  const moreTools = POPULAR_TOOL_SLUGS.map((s) => tools.find((t) => t.slug === s))
    .filter((t) => t && t.category !== catId)
    .slice(0, 4);

  const canonicalUrl = `${SITE.url}/tools/${category.id}/${tool.slug}/`;

  const appCategoryMap = {
    "image-tools": "MultimediaApplication",
    "vector-tools": "DesignApplication",
    "document-tools": "BusinessApplication",
    "developer-tools": "DeveloperApplication",
    "text-tools": "UtilitiesApplication",
    "color-tools": "DesignApplication",
    "web-tools": "UtilitiesApplication",
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: tool.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };

  const breadcrumbSchema = breadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: category.name, url: `/category/${category.id}/` },
    { name: tool.name, url: canonicalUrl },
  ]);

  const appSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${tool.name} — ${SITE.name}`,
    url: canonicalUrl,
    description: clampDescription(tool.desc, 160),
    applicationCategory: appCategoryMap[category.id] || "UtilitiesApplication",
    operatingSystem: "Any (web browser)",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: { "@id": `${SITE.orgUrl}/#organization` },
  };

  return (
    <div className="tk-tool-page">
      <ToolClientPage
        tool={tool}
        categoryName={category.name}
        relatedTools={relatedTools}
        moreTools={moreTools}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }}
      />
    </div>
  );
}
