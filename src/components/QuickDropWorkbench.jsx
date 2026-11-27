"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Upload,
  FileText,
  Sparkles,
  ArrowUpRight,
  X,
  ClipboardPaste,
  ShieldCheck,
  Search,
} from "lucide-react";
import {
  detectFileInput,
  detectTextInput,
  formatBytes,
} from "../lib/quickDropDetect";
import { CATEGORY_STYLE } from "../lib/site";

const SAMPLE_TRIGGERS = [
  { label: "Sample JSON", value: '{"studio":"ILoveConvert","tools":54,"private":true}' },
  { label: "Color #5B4EE8", value: "#5B4EE8" },
  { label: "URL", value: "https://iloveconvert.codelove.in/tools/" },
];

export default function QuickDropWorkbench() {
  const [dragging, setDragging] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [detection, setDetection] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [droppedFileMeta, setDroppedFileMeta] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    };
  }, [imagePreviewUrl]);

  const handleFile = (file) => {
    if (!file) return;
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);

    if (file.type?.startsWith("image/") && file.size <= 15 * 1024 * 1024) {
      setImagePreviewUrl(URL.createObjectURL(file));
    } else {
      setImagePreviewUrl("");
    }

    setDroppedFileMeta({
      name: file.name,
      size: formatBytes(file.size),
      type: file.type || "Unknown MIME",
    });
    setTextInput("");
    setDetection(detectFileInput(file));
  };

  const handleText = (val) => {
    setTextInput(val);
    setDroppedFileMeta(null);
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
      setImagePreviewUrl("");
    }
    if (!val.trim()) {
      setDetection(null);
      return;
    }
    try {
      sessionStorage.setItem("ilc_handoff_text", val);
    } catch {}
    setDetection(detectTextInput(val));
  };

  // Support global Ctrl+V paste on the homepage when not typing inside another input
  useEffect(() => {
    const onGlobalPaste = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.kind === "file") {
          const f = item.getAsFile();
          if (f) {
            handleFile(f);
            return;
          }
        }
      }

      const text = e.clipboardData?.getData("text/plain");
      if (text) {
        handleText(text);
      }
    };
    window.addEventListener("paste", onGlobalPaste);
    return () => window.removeEventListener("paste", onGlobalPaste);
  });

  const resetAll = () => {
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImagePreviewUrl("");
    setDroppedFileMeta(null);
    setTextInput("");
    setDetection(null);
  };

  const openCommandPalette = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("ilc-open-command"));
    }
  };

  return (
    <div className="ilc-workbench">
      <div
        className={`ilc-quickdrop ${dragging ? "is-dragging" : ""} ${
          detection ? "has-result" : ""
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer?.files?.[0];
          if (f) handleFile(f);
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="ilc-sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = "";
          }}
          aria-label="Choose a file to inspect"
        />

        {!detection ? (
          <div className="ilc-quickdrop-idle">
            <div className="ilc-quickdrop-icon-ring" aria-hidden="true">
              <Upload size={24} />
            </div>
            <h2 className="ilc-quickdrop-title">
              Drop any file, or paste text, code, color, or URL
            </h2>
            <p className="ilc-quickdrop-desc">
              Instant client-side detection suggests the exact studio tool for JPG, PNG, WEBP, SVG, PDF, DOCX, XLSX, JSON, HEX, or URLs.
            </p>

            <div className="ilc-quickdrop-actions">
              <button
                type="button"
                className="ilc-btn ilc-btn-primary"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={16} />
                <span>Choose File</span>
              </button>

              <button
                type="button"
                className="ilc-btn ilc-btn-secondary"
                onClick={openCommandPalette}
              >
                <Search size={15} />
                <span>Search 54 Tools</span>
                <kbd className="ilc-inline-kbd">Ctrl K</kbd>
              </button>
            </div>

            <div className="ilc-paste-bar">
              <ClipboardPaste size={15} className="ilc-paste-icon" aria-hidden="true" />
              <input
                type="text"
                value={textInput}
                onChange={(e) => handleText(e.target.value)}
                onPaste={(e) => {
                  const pastedFile = e.clipboardData?.files?.[0];
                  if (pastedFile) {
                    e.preventDefault();
                    handleFile(pastedFile);
                  }
                }}
                placeholder="Or paste JSON, #HEX, SVG, URL, or press Ctrl+V anywhere..."
                className="ilc-paste-input"
                aria-label="Paste text, URL, color, or code to detect matching tools"
              />
            </div>

            <div className="ilc-quickdrop-footer-row">
              <div className="ilc-format-chips">
                {["JPG", "PNG", "WEBP", "SVG", "PDF", "DOCX", "XLSX", "JSON", "HEX"].map(
                  (fmt) => (
                    <span key={fmt} className="ilc-format-chip">
                      {fmt}
                    </span>
                  )
                )}
              </div>

              <div className="ilc-sample-row">
                <span className="ilc-sample-label">Try:</span>
                {SAMPLE_TRIGGERS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    className="ilc-sample-btn"
                    onClick={() => handleText(sample.value)}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="ilc-quickdrop-detected">
            <div className="ilc-detected-header">
              <div className="ilc-detected-preview">
                {imagePreviewUrl ? (
                  <img
                    src={imagePreviewUrl}
                    alt={droppedFileMeta?.name || "Uploaded preview"}
                    className="ilc-detected-thumb"
                  />
                ) : detection.previewColor ? (
                  <span
                    className="ilc-detected-swatch"
                    style={{ backgroundColor: detection.previewColor }}
                  />
                ) : (
                  <span className="ilc-detected-file-icon" aria-hidden="true">
                    <FileText size={20} />
                  </span>
                )}
                <div>
                  <div className="ilc-detected-badges">
                    <span className="ilc-detected-type-pill">
                      <Sparkles size={12} /> {detection.badge}
                    </span>
                  </div>
                  <p className="ilc-detected-summary">{detection.summary}</p>
                </div>
              </div>

              <div className="ilc-detected-controls">
                <button
                  type="button"
                  className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Change File
                </button>
                <button
                  type="button"
                  className="ilc-icon-btn"
                  onClick={resetAll}
                  aria-label="Reset quick drop"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {detection.suggestedTools?.length > 0 ? (
              <div className="ilc-suggested-wrap">
                <p className="ilc-suggested-label">
                  Suggested tools for this {detection.badge}:
                </p>
                <div className="ilc-suggested-grid">
                  {detection.suggestedTools.map((tool) => {
                    const meta = CATEGORY_STYLE[tool.category];
                    return (
                      <Link
                        key={tool.slug}
                        href={`/tools/${tool.category}/${tool.slug}/`}
                        className="ilc-suggested-card"
                      >
                        <div>
                          <span
                            className="ilc-suggested-cat"
                            style={{ color: meta?.color || "var(--accent)" }}
                          >
                            {meta?.short}
                          </span>
                          <div className="ilc-suggested-name">{tool.name}</div>
                        </div>
                        <ArrowUpRight size={15} className="ilc-suggested-arrow" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="ilc-suggested-fallback">
                <Link href="/tools/" className="ilc-btn ilc-btn-primary ilc-btn-sm">
                  Browse All 54 Tools
                </Link>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="ilc-workbench-trust">
        <ShieldCheck size={14} aria-hidden="true" />
        <span>
          Privacy-first: files stay in your browser memory — zero uploads, zero server storage, zero accounts.
        </span>
      </div>
    </div>
  );
}
