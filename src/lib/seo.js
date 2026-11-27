import { SITE } from "./site";

export const ROBOTS = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

export function clampDescription(text, max = 158) {
  if (!text) return SITE.description;
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

export function breadcrumbJsonLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${SITE.url}${item.url}`,
    })),
  };
}

export function orgPersonJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE.creatorUrl}/#person`,
        name: SITE.creatorName,
        url: SITE.creatorUrl,
      },
      {
        "@type": "Organization",
        "@id": `${SITE.orgUrl}/#organization`,
        name: SITE.orgName,
        url: SITE.orgUrl,
        founder: { "@id": `${SITE.creatorUrl}/#person` },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        name: SITE.name,
        url: `${SITE.url}/`,
        description: SITE.description,
        inLanguage: "en",
        publisher: { "@id": `${SITE.orgUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE.url}/tools/?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}
