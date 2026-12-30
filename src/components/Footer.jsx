import Link from "next/link";
import { categories, tools } from "../data/tools";
import { SITE, CODELOVE_NETWORK, POPULAR_TOOL_SLUGS } from "../lib/site";
import Logo from "./Logo";

export default function Footer() {
  const popularTools = POPULAR_TOOL_SLUGS.map((s) =>
    tools.find((t) => t.slug === s)
  )
    .filter(Boolean)
    .slice(0, 6);

  return (
    <footer className="ilc-footer">
      <div className="ilc-container">
        <div className="ilc-footer-grid">
          <div className="ilc-footer-brand">
            <Link href="/" aria-label="Toolkit Home">
              <Logo size={28} />
            </Link>
            <p className="ilc-footer-desc">
              A browser-based utility studio for images, vectors, PDFs, developer code, text, colors, and QR/barcodes. Files process locally on your device.
            </p>
            <p className="ilc-footer-network-badge">
              Part of the{" "}
              <a href={SITE.orgUrl} target="_blank" rel="noopener noreferrer">
                CodeLove Network
              </a>
              .
            </p>
          </div>

          <div>
            <h3 className="ilc-footer-heading">Explore</h3>
            <ul className="ilc-footer-list">
              <li>
                <Link href="/tools/">All {tools.length} Tools</Link>
              </li>
              <li>
                <Link href="/favorites/">Favorites</Link>
              </li>
              <li>
                <Link href="/recently-used/">Recently Used</Link>
              </li>
              <li>
                <Link href="/about/">About</Link>
              </li>
              <li>
                <Link href="/contact/">Contact</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="ilc-footer-heading">Categories</h3>
            <ul className="ilc-footer-list">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link href={`/category/${cat.id}/`}>{cat.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="ilc-footer-heading">Popular Tools</h3>
            <ul className="ilc-footer-list">
              {popularTools.map((tool) => (
                <li key={tool.slug}>
                  <Link href={`/tools/${tool.category}/${tool.slug}/`}>
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="ilc-footer-heading">Legal</h3>
            <ul className="ilc-footer-list">
              <li>
                <Link href="/privacy-policy/">Privacy Policy</Link>
              </li>
              <li>
                <Link href="/terms-of-service/">Terms of Service</Link>
              </li>
              <li>
                <Link href="/disclaimer/">Disclaimer</Link>
              </li>
              <li>
                <Link href="/sitemap.xml">Sitemap</Link>
              </li>
              <li>
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="ilc-footer-codelove">
          <nav aria-label="CodeLove network">
            <h3 className="ilc-footer-heading">CodeLove Network</h3>
            <ul className="ilc-footer-network">
              {CODELOVE_NETWORK.map((item) => (
                <li key={item.url}>
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ilc-footer-parent">
            <a href={SITE.orgUrl} target="_blank" rel="noopener noreferrer" aria-label="CodeLove — codelove.in">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ilc-on-light" src="/codelove/codelove-footer-on-light.png" alt="CodeLove" width={704} height={144} loading="lazy" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ilc-on-dark" src="/codelove/codelove-footer-on-dark.png" alt="CodeLove" width={704} height={144} loading="lazy" />
            </a>
            {/* What CodeLove is, in one line — same text on every CodeLove site. */}
            <p>CodeLove makes free web tools, apps and games for creators, students and developers — simple to use, no hidden fees.</p>
          </div>
        </div>

        <div className="ilc-footer-bottom">
          <p>
            &copy; {new Date().getFullYear()} {SITE.name}. Processed locally in your browser.
          </p>
          <p>
            Built by{" "}
            <a href={SITE.creatorUrl} target="_blank" rel="noopener noreferrer">
              {SITE.creatorName}
            </a>{" "}
            &middot;{" "}
            <a href={SITE.orgUrl} target="_blank" rel="noopener noreferrer">
              {SITE.orgName}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
