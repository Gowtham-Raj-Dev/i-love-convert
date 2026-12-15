"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/* Small shared helpers for the newer tools (PDF, image, and utility extras). */

export function triggerDownload(url, filename) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function downloadText(text, filename, mime = "text/plain;charset=utf-8") {
  downloadBlob(new Blob([text], { type: mime }), filename);
}

export async function downloadZip(entries, zipName) {
  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();
  for (const e of entries) zip.file(e.name, e.blob);
  const blob = await zip.generateAsync({ type: "blob" });
  downloadBlob(blob, zipName);
}

export function baseName(name = "file") {
  return name.replace(/\.[^/.]+$/, "") || "file";
}

export async function loadPdfJs() {
  const pdfjsLib = await import("pdfjs-dist");
  if (pdfjsLib.GlobalWorkerOptions) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  }
  return pdfjsLib;
}

export function canvasToBlob(canvas, mime = "image/png", quality = 0.92) {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), mime, quality));
}

/** Renders one pdf.js page to a canvas at the given scale. */
export async function renderPdfPage(doc, pageNumber, scale = 1, background = "#FFFFFF") {
  const page = await doc.getPage(pageNumber);
  const vp = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(vp.width));
  canvas.height = Math.max(1, Math.floor(vp.height));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  page.cleanup?.();
  return canvas;
}

/** Small JPEG thumbnails (data URLs) for every page, for page grids. */
export async function renderPdfThumbs(bytes, { maxPages = 400, width = 150, onProgress } = {}) {
  const pdfjsLib = await loadPdfJs();
  const doc = await pdfjsLib.getDocument({ data: new Uint8Array(bytes) }).promise;
  const count = Math.min(doc.numPages, maxPages);
  const thumbs = [];
  for (let i = 1; i <= count; i++) {
    const page = await doc.getPage(i);
    const base = page.getViewport({ scale: 1 });
    const scale = width / base.width;
    const canvas = await renderPdfPage(doc, i, scale);
    thumbs.push(canvas.toDataURL("image/jpeg", 0.7));
    onProgress?.(i, count);
  }
  const numPages = doc.numPages;
  doc.destroy?.();
  return { thumbs, numPages };
}

/** First-page preview of a PDF made in the browser. */
export async function previewPdf(bytes, pageNumber = 1) {
  try {
    const pdfjsLib = await loadPdfJs();
    const doc = await pdfjsLib.getDocument({ data: new Uint8Array(bytes) }).promise;
    const n = Math.min(Math.max(1, pageNumber), doc.numPages);
    const canvas = await renderPdfPage(doc, n, 0.8);
    const out = { previewUrl: canvas.toDataURL("image/png"), pageCount: doc.numPages };
    doc.destroy?.();
    return out;
  } catch {
    return { previewUrl: "", pageCount: 0 };
  }
}

/** "1-3, 5, 8-" style ranges to 0-based page indexes. Empty input = all pages. */
export function parsePageRanges(input, total) {
  const text = String(input || "").trim();
  if (!text) return Array.from({ length: total }, (_, i) => i);
  const set = new Set();
  for (const part of text.split(/[,;\s]+/)) {
    if (!part) continue;
    const m = part.match(/^(\d*)\s*-\s*(\d*)$/);
    if (m) {
      const a = m[1] ? parseInt(m[1], 10) : 1;
      const b = m[2] ? parseInt(m[2], 10) : total;
      const lo = Math.max(1, Math.min(a, b));
      const hi = Math.min(total, Math.max(a, b));
      for (let p = lo; p <= hi; p++) set.add(p - 1);
    } else if (/^\d+$/.test(part)) {
      const p = parseInt(part, 10);
      if (p >= 1 && p <= total) set.add(p - 1);
    }
  }
  return Array.from(set).sort((x, y) => x - y);
}

export function Field({ label, value, children, hint }) {
  return (
    <div className="tk-field">
      {(label || value !== undefined) && (
        <div className="tk-field-label">
          <span>{label}</span>
          {value !== undefined ? <span className="tk-field-value">{value}</span> : null}
        </div>
      )}
      {children}
      {hint ? <div className="tk-field-hint">{hint}</div> : null}
    </div>
  );
}

export function Segmented({ options, value, onChange, ariaLabel }) {
  return (
    <div className="ilc-mode-pills tk-segmented" role="radiogroup" aria-label={ariaLabel}>
      {options.map((o) => {
        const val = typeof o === "object" ? o.value : o;
        const label = typeof o === "object" ? o.label : o;
        return (
          <button
            key={String(val)}
            type="button"
            role="radio"
            aria-checked={value === val}
            className={`ilc-mode-pill ${value === val ? "is-active" : ""}`}
            onClick={() => onChange(val)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function CopyButton({ text, label = "Copy", className = "ilc-btn ilc-btn-secondary ilc-btn-sm", size = 13 }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={className}
      disabled={!text}
      onClick={() => {
        if (!text) return;
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? <Check size={size} /> : <Copy size={size} />}
      {label ? <span>{copied ? "Copied" : label}</span> : null}
    </button>
  );
}

export function ErrorNote({ children }) {
  if (!children) return null;
  return (
    <div className="tk-note is-error" role="alert">
      {children}
    </div>
  );
}

export function Progress({ value, max, label }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="tk-progress" aria-live="polite">
      <div className="tk-progress-bar">
        <span style={{ width: `${pct}%` }} />
      </div>
      <div className="tk-progress-label">{label || `${value} / ${max}`}</div>
    </div>
  );
}
