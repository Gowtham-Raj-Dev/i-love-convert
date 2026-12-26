import Link from "next/link";
import { notFound } from "next/navigation";
import { tools, categories } from "../../data/tools";
import { usePages } from "../../data/usePages";
import { SITE } from "../../lib/site";
import { breadcrumbJsonLd, ROBOTS } from "../../lib/seo";
import ToolClientPage from "../tools/[category]/[slug]/ToolClientPage";

/* Keyword pages (src/data/usePages.js): an existing tool with its own guide. */
export const dynamicParams = false;

export function generateStaticParams() {
  return usePages.map((p) => ({ use: p.slug }));
}

export async function generateMetadata({ params }) {
  const { use } = await params;
  const page = usePages.find((p) => p.slug === use);
  if (!page) return {};
  const url = `${SITE.url}/${use}/`;
  const images = [{ url: SITE.ogImage, width: 1200, height: 630, alt: page.title }];
  return {
    title: { absolute: page.title },
    description: page.desc,
    robots: ROBOTS,
    alternates: { canonical: url },
    openGraph: { title: page.title, description: page.desc, url, type: "website", siteName: SITE.name, images },
    twitter: { card: "summary_large_image", title: page.title, description: page.desc, images: [SITE.ogImage] },
  };
}

export default async function UsePage({ params }) {
  const { use } = await params;
  const page = usePages.find((p) => p.slug === use);
  const base = page && tools.find((t) => t.slug === page.tool);
  if (!base) notFound();
  const category = categories.find((c) => c.id === base.category);
  const toolUrl = `/tools/${base.category}/${base.slug}/`;

  // Keeps the tool's own slug, so the workspace, favorites and feedback are those of the real tool.
  const tool = { ...base, isNew: false, name: page.name, h1: page.h1, desc: page.desc, steps: page.steps, faqs: page.faqs };
  const relatedTools = [base, ...tools.filter((t) => t.category === base.category && t.slug !== base.slug)].slice(0, 8);

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    breadcrumbJsonLd([
      { name: "Home", url: "/" },
      { name: base.name, url: toolUrl },
      { name: page.name, url: `/${use}/` },
    ]),
  ];

  return (
    <div className="tk-tool-page">
      <ToolClientPage tool={tool} categoryName={category.name} relatedTools={relatedTools}>
        <section className="tk-section">
          <div style={{ maxWidth: 760, display: "grid", gap: "1.75rem" }}>
            {page.sections.map((s) => (
              <div key={s.h2}>
                <h2 className="tk-h2 is-sm">{s.h2}</h2>
                <p className="tk-section-sub" style={{ lineHeight: 1.7 }}>{s.p}</p>
              </div>
            ))}
          </div>
          <div className="tk-quick-picks">
            <span className="tk-quick-label">More:</span>
            {usePages.filter((p) => p.slug !== use).map((p) => (
              <Link key={p.slug} href={`/${p.slug}/`} className="tk-quick-chip">
                {p.name}
              </Link>
            ))}
          </div>
        </section>
      </ToolClientPage>
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}
    </div>
  );
}
