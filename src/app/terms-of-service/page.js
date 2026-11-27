import Breadcrumbs from "../../components/Breadcrumbs";
import { SITE } from "../../lib/site";

export const metadata = {
  title: `Terms of Service | ${SITE.name}`,
  description: `Terms of service for using browser-based conversion and developer tools on ${SITE.domain}.`,
  alternates: {
    canonical: `${SITE.url}/terms-of-service/`,
  },
};

export default function TermsOfServicePage() {
  return (
    <div className="ilc-page-shell">
      <div className="ilc-container">
        <Breadcrumbs items={[{ label: "Terms of Service" }]} />

        <div className="ilc-page-header">
          <div>
            <h1 className="ilc-page-title">Terms of Service</h1>
            <p className="ilc-page-desc">Guidelines for using {SITE.name}.</p>
          </div>
        </div>

        <div className="ilc-prose-card">
          <p>
            By accessing <strong>{SITE.name}</strong> ({SITE.url}), you agree to the terms outlined below.
          </p>

          <h2>1. Free Browser Utilities</h2>
          <p>
            All 54 tools are provided free of charge for personal, educational, and commercial workflows directly in your browser.
          </p>

          <h2>2. Client-Side Responsibility</h2>
          <p>
            Because conversions occur locally without server backups, you are responsible for verifying and downloading your output files, keeping copies of original documents, and remembering any passwords used with PDF protection tools.
          </p>

          <h2>3. Service Updates</h2>
          <p>
            We may refine, upgrade, or adjust individual tools and supported formats over time to improve browser compatibility and accuracy.
          </p>
        </div>
      </div>
    </div>
  );
}
