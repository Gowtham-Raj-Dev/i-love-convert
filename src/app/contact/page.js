"use client";

import { useState } from "react";
import Breadcrumbs from "../../components/Breadcrumbs";
import { SITE } from "../../lib/site";
import { Mail, MessageSquare, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setSubmitted(true);
    const subject = encodeURIComponent(`[ILoveConvert] Feedback from ${form.name}`);
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`
    );
    window.location.href = `mailto:${SITE.email}?subject=${subject}&body=${body}`;
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="ilc-page-shell">
      <div className="ilc-container">
        <Breadcrumbs items={[{ label: "Contact" }]} />

        <div className="ilc-page-header">
          <div>
            <h1 className="ilc-page-title">Contact {SITE.name}</h1>
            <p className="ilc-page-desc">
              Found a format edge case or want to request a new browser utility? Reach out directly.
            </p>
          </div>
        </div>

        <div className="ilc-prose-card">
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <Mail size={18} color="var(--accent)" />
            <span>
              Direct email:{" "}
              <a
                href={`mailto:${SITE.email}`}
                style={{ color: "var(--accent)", fontWeight: 600 }}
              >
                {SITE.email}
              </a>
            </span>
          </div>

          {submitted && (
            <div
              style={{
                padding: "0.9rem 1rem",
                borderRadius: "var(--radius-sm)",
                backgroundColor: "var(--success-light)",
                color: "var(--success)",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontWeight: 600,
              }}
            >
              <CheckCircle2 size={17} />
              <span>Your email client was opened to deliver your message to {SITE.email}.</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            <div>
              <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.35rem" }}>
                Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="ilc-input"
                style={{ width: "100%", padding: "0.65rem 0.75rem" }}
              />
            </div>

            <div>
              <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.35rem" }}>
                Email
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="ilc-input"
                style={{ width: "100%", padding: "0.65rem 0.75rem" }}
              />
            </div>

            <div>
              <label style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", marginBottom: "0.35rem" }}>
                Message
              </label>
              <textarea
                required
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="ilc-textarea"
                style={{ width: "100%", padding: "0.65rem 0.75rem" }}
              />
            </div>

            <div>
              <button type="submit" className="ilc-btn ilc-btn-primary">
                <MessageSquare size={15} />
                <span>Compose Email</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
