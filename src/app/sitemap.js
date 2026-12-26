import { categories, tools } from "../data/tools";
import { usePages } from "../data/usePages";
import { SITE } from "../lib/site";

export const dynamic = "force-static";

export default function sitemap() {
  const baseUrl = SITE.url;
  const lastModified = new Date().toISOString().split("T")[0];

  const staticPages = [
    { route: "/", priority: 1.0, freq: "weekly" },
    { route: "/tools/", priority: 0.95, freq: "weekly" },
    { route: "/favorites/", priority: 0.6, freq: "monthly" },
    { route: "/recently-used/", priority: 0.6, freq: "monthly" },
    { route: "/about/", priority: 0.7, freq: "monthly" },
    { route: "/community/", priority: 0.75, freq: "daily" },
    { route: "/contact/", priority: 0.6, freq: "monthly" },
    { route: "/privacy-policy/", priority: 0.5, freq: "monthly" },
    { route: "/terms-of-service/", priority: 0.5, freq: "monthly" },
    { route: "/disclaimer/", priority: 0.5, freq: "monthly" },
  ].map((item) => ({
    url: `${baseUrl}${item.route}`,
    lastModified,
    changeFrequency: item.freq,
    priority: item.priority,
  }));

  const categoryPages = categories.map((cat) => ({
    url: `${baseUrl}/category/${cat.id}/`,
    lastModified,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const toolPages = tools.map((tool) => ({
    url: `${baseUrl}/tools/${tool.category}/${tool.slug}/`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const keywordPages = usePages.map((p) => ({
    url: `${baseUrl}/${p.slug}/`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  return [...staticPages, ...categoryPages, ...toolPages, ...keywordPages];
}
