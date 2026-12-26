import Link from "next/link";
import {
  ArrowRight,
  Download,
  Gauge,
  Infinity as InfinityIcon,
  MonitorSmartphone,
  MousePointerClick,
  ShieldCheck,
  Sparkles,
  Upload,
  UserX,
  WifiOff,
} from "lucide-react";
import { tools } from "../data/tools";
import { usePages } from "../data/usePages";
import { CATEGORY_STYLE, POPULAR_TOOL_SLUGS, QUICK_PICK_SLUGS, SITE, catVars } from "../lib/site";
import { categoryIcon } from "../lib/toolIcons";
import QuickDropWorkbench from "../components/QuickDropWorkbench";
import SearchBar from "../components/SearchBar";
import ToolCard from "../components/ToolCard";
import RecentlyUsedSection from "../components/RecentlyUsedSection";
import FavoritesSection from "../components/FavoritesSection";
import FAQAccordion from "../components/FAQAccordion";
import HomeToolExplorer from "../components/HomeToolExplorer";

const NEW_COUNT = tools.filter((t) => t.isNew).length;

export const metadata = {
  title: { absolute: "Free Online PDF & Image Tools – No Upload | CodeLove" },
  description: `${tools.length} free tools that run in your browser: merge and convert PDFs, compress and convert images, format JSON, make QR codes, and more. No uploads, no sign-up.`,
  alternates: {
    canonical: `${SITE.url}/`,
  },
};

const HOME_FAQS = [
  {
    q: "Are these tools really free?",
    a: `Yes. All ${tools.length} tools are free to use with no sign-up, no daily limits, and no watermarks on your files.`,
  },
  {
    q: "Do you upload my files?",
    a: "No. Every tool runs inside your browser using technologies like HTML5 Canvas, pdf-lib, and pdf.js. Your files stay on your device and are gone when you close the tab.",
  },
  {
    q: "Do the tools work on my phone?",
    a: "Yes. The site works in any modern browser on Android, iPhone, tablets, and computers. Large PDFs and many photos are faster on a computer.",
  },
  {
    q: "Can I convert many files at once?",
    a: "Yes. Tools like Image Converter, Image Compressor, JPG to PDF, and PDF to JPG take many files and let you download everything as one ZIP.",
  },
  {
    q: "Are my favorite and recent tools saved?",
    a: "Only in your own browser (localStorage). We do not keep accounts, so nothing is stored on a server.",
  },
];

const TRUST = [
  { icon: ShieldCheck, title: "Private by design", text: "Files are processed on your device. Nothing is uploaded." },
  { icon: Gauge, title: "Fast", text: "No upload or download wait. Results appear in seconds." },
  { icon: UserX, title: "No sign-up", text: "Open a tool and start. No email, no account." },
  { icon: InfinityIcon, title: "No limits", text: "Use any tool as often as you like, for free." },
  { icon: MonitorSmartphone, title: "Works everywhere", text: "Phone, tablet, or computer, in any modern browser." },
  { icon: WifiOff, title: "Works offline", text: "Once a tool has loaded, it keeps working without internet." },
];

const STEPS = [
  { icon: MousePointerClick, title: "Pick a tool", text: "Search or browse by category." },
  { icon: Upload, title: "Add your file", text: "Drop it in. It stays in your browser." },
  { icon: Download, title: "Download", text: "Get the result instantly. No watermark." },
];

const CAT_ORDER = ["document-tools", "image-tools", "developer-tools", "text-tools", "color-tools", "vector-tools", "web-tools"];

export default function HomePage() {
  const popularTools = POPULAR_TOOL_SLUGS.map((slug) => tools.find((t) => t.slug === slug)).filter(Boolean);
  const quickPicks = QUICK_PICK_SLUGS.map((slug) => tools.find((t) => t.slug === slug)).filter(Boolean);

  return (
    <div className="tk-home">
      <section className="tk-hero">
        <div className="tk-hero-bg" aria-hidden="true" />
        <div className="ilc-container tk-hero-grid">
          <div className="tk-hero-copy">
            <Link href="/tools/?filter=new" className="tk-hero-pill">
              <span className="tk-hero-pill-tag">New</span>
              <span>{NEW_COUNT} new tools: PDF to JPG, Organize PDF, Image Converter and more</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <h1 className="tk-hero-title">
              Free online tools for <span className="tk-gradient-text">PDFs, images &amp; code</span>
            </h1>
            <p className="tk-hero-sub">
              Convert, compress, and edit files in seconds. Everything runs in your browser, so your files stay private. No sign-up, no limits.
            </p>
            <div className="tk-hero-search">
              <SearchBar placeholder={`Search ${tools.length} tools, e.g. merge pdf`} showShortcut={false} />
            </div>
            <div className="tk-quick-picks">
              <span className="tk-quick-label">Popular:</span>
              {quickPicks.map((t) => (
                <Link key={t.slug} href={`/tools/${t.category}/${t.slug}/`} className="tk-quick-chip">
                  {t.name}
                </Link>
              ))}
            </div>
            <ul className="tk-hero-trust">
              <li>
                <ShieldCheck size={16} aria-hidden="true" /> Files never leave your device
              </li>
              <li>
                <UserX size={16} aria-hidden="true" /> No sign-up
              </li>
              <li>
                <Sparkles size={16} aria-hidden="true" /> 100% free
              </li>
            </ul>
          </div>
          <div className="tk-hero-side">
            <QuickDropWorkbench />
          </div>
        </div>
      </section>

      <section className="ilc-container tk-cat-strip" aria-label="Tool categories">
        {CAT_ORDER.map((id) => {
          const Icon = categoryIcon(id);
          const count = tools.filter((t) => t.category === id).length;
          return (
            <Link key={id} href={`/category/${id}/`} className="tk-cat-tile" style={catVars(id)}>
              <span className="tk-tool-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <span className="tk-cat-tile-text">
                <strong>{CATEGORY_STYLE[id].short}</strong>
                <span>{count} tools</span>
              </span>
            </Link>
          );
        })}
      </section>

      <RecentlyUsedSection limit={4} />
      <FavoritesSection limit={4} />

      <section className="ilc-container tk-section">
        <div className="tk-section-head">
          <div>
            <span className="tk-eyebrow">Most used</span>
            <h2 className="tk-h2">Popular tools</h2>
            <p className="tk-section-sub">The tools people open most, ready in one click.</p>
          </div>
          <Link href="/tools/" className="tk-link-btn">
            All {tools.length} tools <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="tk-card-grid">
          {popularTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
        <div className="tk-quick-picks">
          <span className="tk-quick-label">Popular searches:</span>
          {usePages.map((p) => (
            <Link key={p.slug} href={`/${p.slug}/`} className="tk-quick-chip">
              {p.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="ilc-container tk-section" id="all-tools">
        <div className="tk-section-head">
          <div>
            <span className="tk-eyebrow">Everything in one place</span>
            <h2 className="tk-h2">Every tool you need</h2>
            <p className="tk-section-sub">
              {tools.length} tools for PDFs, images, code, text, colors, and QR codes.
            </p>
          </div>
        </div>
        <HomeToolExplorer />
      </section>

      <section className="tk-band">
        <div className="ilc-container">
          <div className="tk-band-head">
            <span className="tk-eyebrow is-light">
              <ShieldCheck size={13} aria-hidden="true" /> Privacy first
            </span>
            <h2 className="tk-h2">Your files stay on your device</h2>
            <p>
              Most online tools upload your files to a server. Toolkit does the work right inside your browser tab, so private documents and photos are never sent anywhere.
            </p>
          </div>
          <div className="tk-steps">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <div key={s.title} className="tk-step">
                  <span className="tk-step-no">{i + 1}</span>
                  <Icon size={20} aria-hidden="true" />
                  <div>
                    <strong>{s.title}</strong>
                    <span>{s.text}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="tk-trust-grid">
            {TRUST.map((t) => {
              const Icon = t.icon;
              return (
                <div key={t.title} className="tk-trust-item">
                  <span className="tk-trust-icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <div>
                    <h3>{t.title}</h3>
                    <p>{t.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="ilc-container tk-section tk-faq-wrap">
        <div className="tk-section-head is-center">
          <div>
            <span className="tk-eyebrow">FAQ</span>
            <h2 className="tk-h2">Questions and answers</h2>
          </div>
        </div>
        <FAQAccordion faqs={HOME_FAQS} />
      </section>
    </div>
  );
}
