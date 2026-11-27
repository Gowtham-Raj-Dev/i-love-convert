import Breadcrumbs from "../../components/Breadcrumbs";
import PrivacyBanner from "../../components/PrivacyBanner";
import { SITE, CODELOVE_NETWORK } from "../../lib/site";
import { tools, categories } from "../../data/tools";

export const metadata = {
  title: `About ${SITE.name} — Browser Utility Studio`,
  description:
    "Learn how ILoveConvert processes 54 image, vector, PDF, developer, text, color, and web tools locally in your browser without file uploads.",
  alternates: {
    canonical: `${SITE.url}/about/`,
  },
};

export default function AboutPage() {
  return (
    <div className="ilc-page-shell">
      <div className="ilc-container">
        <Breadcrumbs items={[{ label: "About" }]} />

        <div className="ilc-page-header">
          <div>
            <h1 className="ilc-page-title">About ILoveConvert</h1>
            <p className="ilc-page-desc">
              A focused, browser-based utility workbench with {tools.length} tools across {categories.length} categories — built for speed and device privacy.
            </p>
          </div>
        </div>

        <div className="ilc-prose-card" style={{ marginBottom: "2.25rem" }}>
          <p>
            <strong>ILoveConvert</strong> brings everyday file conversions, PDF operations, image edits, code formatters, color utilities, and QR/barcode workflows into one calm Swiss-editorial studio.
          </p>

          <h2>Client-Side Browser Architecture</h2>
          <p>
            Instead of sending your photos, PDFs, spreadsheets, or code snippets to remote queues, ILoveConvert executes inside your own browser tab using HTML5 Canvas, Web APIs, <code>pdf-lib</code>, <code>pdf.js</code>, <code>jszip</code>, <code>jsQR</code>, and <code>@zxing/library</code>.
          </p>

          <h2>What We Prioritize</h2>
          <ul>
            <li><strong>Instant Workbench Access:</strong> Every tool puts its interactive upload or code editor right at the top of the screen.</li>
            <li><strong>Honest Processing:</strong> Where format complexity limits 100% browser parity (such as complex multi-column PDF-to-Word layout fidelity), we clearly explain extracted text expectations.</li>
            <li><strong>Part of CodeLove:</strong> Built by <a href={SITE.creatorUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent)", fontWeight: 600 }}>{SITE.creatorName}</a> as part of the <a href={SITE.orgUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent)", fontWeight: 600 }}>{SITE.orgName}</a> suite of free creator and developer web tools.</li>
          </ul>
        </div>

        <PrivacyBanner compact />

        <section style={{ marginTop: "2.5rem" }}>
          <h2 className="ilc-section-title" style={{ marginBottom: "0.75rem" }}>
            CodeLove Community &amp; Ecosystem
          </h2>
          <p className="ilc-section-subtitle" style={{ marginBottom: "1rem" }}>
            Explore sister apps, games, 3D assets, and creator utilities from CodeLove:
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {CODELOVE_NETWORK.map((item) => (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ilc-network-pill"
              >
                {item.name}
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
