import { ShieldCheck, Cpu, UserCheck, Infinity as InfinityIcon, HardDrive } from "lucide-react";

const PILLARS = [
  {
    icon: Cpu,
    title: "100% Browser-Based Processing",
    desc: "Conversions run directly in your browser using HTML5 Canvas, pdf-lib, jsQR, and client-side JS libraries.",
  },
  {
    icon: HardDrive,
    title: "No File Uploads to Our Servers",
    desc: "Your images, PDFs, spreadsheets, and code stay on your local machine inside browser memory.",
  },
  {
    icon: UserCheck,
    title: "No Accounts or Signups",
    desc: "Open any utility and get started immediately—zero registration walls or email prompts.",
  },
  {
    icon: InfinityIcon,
    title: "No Daily Usage Limits",
    desc: "Convert and format as many files as your device memory comfortably handles, whenever you need.",
  },
];

export default function PrivacyBanner({ compact = false }) {
  return (
    <section className={`ilc-privacy-banner ${compact ? "is-compact" : ""}`}>
      <div className="ilc-privacy-lead">
        <span className="ilc-badge-subtle">
          <ShieldCheck size={14} /> Privacy Architecture
        </span>
        <h2 className="ilc-section-title">
          Built to run cleanly on your device — never on remote file queues.
        </h2>
        <p className="ilc-section-subtitle">
          Every workflow executes locally inside your browser tab. When you close the tab, your temporary files leave browser memory automatically.
        </p>
      </div>

      <div className="ilc-privacy-grid">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="ilc-privacy-card">
              <span className="ilc-privacy-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
