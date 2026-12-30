import Breadcrumbs from "../../components/Breadcrumbs";
import { SITE } from "../../lib/site";

export const metadata = {
  title: `Privacy Policy | ${SITE.name}`,
  description:
    "Read how Toolkit handles images, documents, code, and local preferences strictly inside your browser without uploading user files.",
  alternates: {
    canonical: `${SITE.url}/privacy-policy/`,
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="ilc-page-shell">
      <div className="ilc-container">
        <Breadcrumbs items={[{ label: "Privacy Policy" }]} />

        <div className="ilc-page-header">
          <div>
            <h1 className="ilc-page-title">Privacy Policy</h1>
            <p className="ilc-page-desc">
              Zero file upload architecture for {SITE.domain}.
            </p>
          </div>
        </div>

        <div className="ilc-prose-card">
          <p>
            <strong>Toolkit</strong> ({SITE.url}) is built to perform file conversions, document operations, code formatting, and color utilities directly inside your web browser.
          </p>

          <h2>1. Local File Processing</h2>
          <p>
            We do not operate an upload server or database for the files, text, code, or images you open inside any of our tools. Parsing, rendering, compression, and encoding execute in browser memory and are discarded when you clear the tool or close the tab.
          </p>

          <h2>2. Browser Local Storage</h2>
          <p>We store minimal non-personal preferences in browser storage:</p>
          <ul>
            <li><strong>Theme preference:</strong> Light or Dark mode selection (<code>ilc_theme</code>).</li>
            <li><strong>Saved bookmarks:</strong> Your favorite tool slugs (<code>ilc_favorites</code>).</li>
            <li><strong>Recent history:</strong> Recently opened tool slugs (<code>ilc_recent_tools</code>).</li>
          </ul>

          <h2>3. Basic Aggregate Analytics</h2>
          <p>
            Toolkit uses CodeLove aggregate page-visit telemetry (<code>admin.codelove.in/t.js</code>) to count anonymous page views and monitor uptime without storing your converted files or form inputs.
          </p>

          <h2>4. Contact Messages</h2>
          <p>
            If you send a message from the contact page, we store your name, email address and message in Google Firebase so we can read it and reply. We use it only for that. To have a message deleted, email us.
          </p>
        </div>
      </div>
    </div>
  );
}
