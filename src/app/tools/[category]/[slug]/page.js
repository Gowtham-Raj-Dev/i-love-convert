import Link from "next/link";
import { tools, categories } from "../../../../data/tools";
import { SITE } from "../../../../lib/site";
import { clampDescription, breadcrumbJsonLd, ROBOTS } from "../../../../lib/seo";
import Breadcrumbs from "../../../../components/Breadcrumbs";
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

  const relatedTools = tools
    .filter((t) => t.slug !== tool.slug && t.category === catId)
    .slice(0, 4);

  const canonicalUrl = `${SITE.url}/tools/${category.id}/${tool.slug}/`;

  const breadcrumbItems = [
    { label: category.name, url: `/category/${category.id}/` },
    { label: tool.name },
  ];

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
    { name: "Studio", url: "/" },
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
    <div className="ilc-page-shell">
      <div className="ilc-container">
        <Breadcrumbs items={breadcrumbItems} />
        <ToolClientPage
          tool={tool}
          categoryName={category.name}
          relatedTools={relatedTools}
        />
      </div>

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
