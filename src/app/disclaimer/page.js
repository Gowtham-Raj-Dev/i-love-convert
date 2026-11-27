import Breadcrumbs from "../../components/Breadcrumbs";
import { SITE } from "../../lib/site";

export const metadata = {
  title: `Disclaimer | ${SITE.name}`,
  description: `Format accuracy and browser-processing disclaimer for ${SITE.name}.`,
  alternates: {
    canonical: `${SITE.url}/disclaimer/`,
  },
};

export default function DisclaimerPage() {
  return (
    <div className="ilc-page-shell">
      <div className="ilc-container">
        <Breadcrumbs items={[{ label: "Disclaimer" }]} />

        <div className="ilc-page-header">
          <div>
            <h1 className="ilc-page-title">Disclaimer</h1>
            <p className="ilc-page-desc">Important notes regarding browser-based format conversions.</p>
          </div>
        </div>

        <div className="ilc-prose-card">
          <p>
            The utilities on <strong>{SITE.name}</strong> are provided &ldquo;as is&rdquo; without express or implied warranties.
          </p>

          <h2>1. Output Verification</h2>
          <p>
            Please inspect converted documents, minified code, resized images, and decoded barcodes/QR outputs before relying on them in production pipelines, legal filings, or print workflows. Complex Word, Excel, PowerPoint, and PDF layouts may differ from proprietary desktop office suites when converted purely inside a browser.
          </p>

          <h2>2. Limitation of Liability</h2>
          <p>
            {SITE.name} is not liable for data loss or formatting discrepancies arising from client-side conversions performed on your device.
          </p>
        </div>
      </div>
    </div>
  );
}
