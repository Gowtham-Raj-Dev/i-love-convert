import Breadcrumbs from "../../components/Breadcrumbs";
import ContactPanel from "../../components/ContactPanel";
import { SITE } from "../../lib/site";

export default function ContactPage() {
  return (
    <div className="ilc-page-shell">
      <div className="ilc-container">
        <Breadcrumbs items={[{ label: "Contact" }]} />

        <div className="ilc-page-header">
          <div>
            <h1 className="ilc-page-title">Contact {SITE.name}</h1>
            <p className="ilc-page-desc">
              Found a file that does not convert, or want a new tool? Send us a message.
            </p>
          </div>
        </div>

        <div className="ilc-prose-card" style={{ color: "var(--text-primary)", maxWidth: "none" }}>
          <ContactPanel
            site="toolkit.codelove.in"
            email={SITE.email}
            accent="var(--accent)"
            accentInk="var(--bg-base)"
            bugHint="Which tool? What file type and size? Add your device and browser."
          />
        </div>
      </div>
    </div>
  );
}
