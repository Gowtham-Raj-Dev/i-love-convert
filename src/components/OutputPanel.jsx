"use client";

import { useState } from "react";
import { Check, Copy, Download, CheckCircle2 } from "lucide-react";

export default function OutputPanel({
  title = "Output",
  badge = "",
  textValue = "",
  downloadUrl = "",
  downloadName = "output",
  onDownload,
  children,
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!textValue) return;
    navigator.clipboard.writeText(textValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="ilc-output-panel">
      <div className="ilc-output-head">
        <div className="ilc-output-title-row">
          <CheckCircle2 size={16} className="ilc-output-check" aria-hidden="true" />
          <span className="ilc-output-title">{title}</span>
          {badge && <span className="ilc-output-badge">{badge}</span>}
        </div>
        <div className="ilc-output-actions">
          {textValue && (
            <button
              type="button"
              onClick={handleCopy}
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          )}
          {(downloadUrl || onDownload) && (
            downloadUrl ? (
              <a
                href={downloadUrl}
                download={downloadName}
                className="ilc-btn ilc-btn-primary ilc-btn-sm"
              >
                <Download size={14} />
                <span>Download</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={onDownload}
                className="ilc-btn ilc-btn-primary ilc-btn-sm"
              >
                <Download size={14} />
                <span>Download</span>
              </button>
            )
          )}
        </div>
      </div>
      {children}
    </div>
  );
}
