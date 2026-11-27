import { tools } from "../../data/tools";
import { SITE } from "../../lib/site";
import { breadcrumbJsonLd } from "../../lib/seo";
import Breadcrumbs from "../../components/Breadcrumbs";
import AllToolsClient from "../../components/AllToolsClient";

export const metadata = {
  title: `All ${tools.length} Browser Tools — Directory | ${SITE.name}`,
  description: `Browse all ${tools.length} free browser-based converters, PDF utilities, code formatters, image editors, color tools, and QR/barcode generators.`,
  alternates: {
    canonical: `${SITE.url}/tools/`,
  },
};

export default function AllToolsPage() {
  const schema = breadcrumbJsonLd([
    { name: "Studio", url: "/" },
    { name: `All Tools (${tools.length})`, url: "/tools/" },
  ]);

  return (
    <div className="ilc-page-shell">
      <div className="ilc-container">
        <Breadcrumbs items={[{ label: "All Tools" }]} />
        <AllToolsClient />
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
    </div>
  );
}
