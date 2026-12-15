"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Download,
  FileText,
  Images,
  Plus,
  RotateCcw,
  RotateCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import UploadDropzone from "../components/UploadDropzone";
import FilePreview from "../components/FilePreview";
import { SplitStudio, StudioPane, EmptyPreviewStage } from "../components/SplitStudio";
import { formatBytes } from "../lib/quickDropDetect";
import {
  Field,
  Segmented,
  ErrorNote,
  Progress,
  baseName,
  canvasToBlob,
  downloadZip,
  loadPdfJs,
  parsePageRanges,
  previewPdf,
  renderPdfPage,
  renderPdfThumbs,
  triggerDownload,
} from "./extraShared";

/* ---------- shared bits ---------- */

const PDF_ACCEPT = ".pdf,application/pdf";

function isPdf(file) {
  return file && (file.type === "application/pdf" || /\.pdf$/i.test(file.name));
}

async function loadPdfLib(bytes) {
  try {
    return await PDFDocument.load(bytes);
  } catch (e) {
    if (/encrypt/i.test(e?.message || "")) {
      throw new Error("This PDF is locked with a password. Unlock it first with the PDF Unlock tool.");
    }
    throw new Error("Could not read this PDF. The file may be damaged.");
  }
}

async function makeSamplePdf(pages = 4) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const small = await doc.embedFont(StandardFonts.Helvetica);
  const colors = [rgb(0.31, 0.27, 0.9), rgb(0.06, 0.46, 0.43), rgb(0.85, 0.35, 0.13), rgb(0.55, 0.2, 0.75)];
  for (let i = 0; i < pages; i++) {
    const page = doc.addPage([595, 842]);
    page.drawRectangle({ x: 0, y: 742, width: 595, height: 100, color: colors[i % colors.length] });
    page.drawText(`Sample page ${i + 1}`, { x: 48, y: 780, size: 30, font, color: rgb(1, 1, 1) });
    page.drawText("Made in your browser by CodeLove Toolkit.", { x: 48, y: 680, size: 14, font: small, color: rgb(0.2, 0.2, 0.25) });
    page.drawText(String(i + 1), { x: 250, y: 360, size: 160, font, color: rgb(0.9, 0.9, 0.93) });
  }
  const bytes = await doc.save();
  return new File([bytes], "sample.pdf", { type: "application/pdf" });
}

function useResultUrl() {
  const [result, setResult] = useState(null);
  const set = (next) => {
    setResult((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return next;
    });
  };
  useEffect(() => () => result?.url && URL.revokeObjectURL(result.url), [result]);
  return [result, set];
}

async function buildPdfResult(bytes, name, previewPage = 1) {
  const blob = new Blob([bytes], { type: "application/pdf" });
  const { previewUrl, pageCount } = await previewPdf(bytes, previewPage);
  return { url: URL.createObjectURL(blob), name, size: blob.size, previewUrl, pageCount };
}

function PdfResultPane({ result, busy, busyLabel = "Working...", emptyTitle, emptyHint }) {
  return (
    <StudioPane
      title="Result"
      meta={
        result
          ? `${result.pageCount ? `${result.pageCount} page${result.pageCount === 1 ? "" : "s"} · ` : ""}${formatBytes(result.size)}`
          : ""
      }
      actions={
        result ? (
          <button type="button" className="ilc-btn ilc-btn-primary ilc-btn-sm" onClick={() => triggerDownload(result.url, result.name)}>
            <Download size={14} />
            <span>Download PDF</span>
          </button>
        ) : null
      }
    >
      {busy ? (
        <span className="tk-muted">{busyLabel}</span>
      ) : result ? (
        result.previewUrl ? (
          <div className="tk-paper">
            <img src={result.previewUrl} alt={`Preview of ${result.name}`} />
          </div>
        ) : (
          <div className="tk-center-note">
            <FileText size={30} />
            <strong>{result.name}</strong>
            <span>Ready to download ({formatBytes(result.size)})</span>
          </div>
        )
      ) : (
        <EmptyPreviewStage icon={<FileText size={20} />} title={emptyTitle} hint={emptyHint} />
      )}
    </StudioPane>
  );
}

/** Left pane for single-PDF tools: dropzone, then file chip + options. */
function SinglePdfPane({ file, onFile, onClear, title = "Your PDF", info, children, footer }) {
  return (
    <StudioPane
      title={title}
      meta={info}
      bodyMode={Boolean(file)}
      actions={
        file ? (
          <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={onClear}>
            <Trash2 size={13} />
            <span>Clear</span>
          </button>
        ) : (
          <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={async () => onFile(await makeSamplePdf())}>
            <Sparkles size={13} />
            <span>Try sample</span>
          </button>
        )
      }
      footer={file ? footer : null}
    >
      {!file ? (
        <UploadDropzone
          accept={PDF_ACCEPT}
          onFilesSelected={(f) => onFile(Array.isArray(f) ? f[0] : f)}
          title="Drop a PDF here or click to choose"
          hint="Stays on your device. Nothing is uploaded."
        />
      ) : (
        <>
          <FilePreview file={file} />
          {children}
        </>
      )}
    </StudioPane>
  );
}

function useSinglePdf() {
  const [file, setFile] = useState(null);
  const [bytes, setBytes] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [error, setError] = useState("");
  const load = async (f) => {
    setError("");
    if (!isPdf(f)) {
      setError("Please choose a PDF file.");
      return null;
    }
    const buf = await f.arrayBuffer();
    try {
      const doc = await loadPdfLib(buf);
      setFile(f);
      setBytes(buf);
      setNumPages(doc.getPageCount());
      return { buf, count: doc.getPageCount() };
    } catch (e) {
      setError(e.message);
      return null;
    }
  };
  const clear = () => {
    setFile(null);
    setBytes(null);
    setNumPages(0);
    setError("");
  };
  return { file, bytes, numPages, error, setError, load, clear };
}

/* ---------- JPG to PDF ---------- */

const PAGE_SIZES = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

async function imageToEmbeddable(file) {
  // PNG stays lossless; everything else is redrawn (this also applies phone photo rotation).
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error(`Could not read ${file.name}`));
      i.src = url;
    });
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (file.type === "image/png") {
      return { kind: "png", bytes: await file.arrayBuffer(), w, h };
    }
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0);
    const blob = await canvasToBlob(canvas, "image/jpeg", 0.92);
    return { kind: "jpg", bytes: await blob.arrayBuffer(), w, h };
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function makeSampleImage(i) {
  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 800;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 1200, 800);
  g.addColorStop(0, ["#4F46E5", "#0EA5E9", "#F97316"][i % 3]);
  g.addColorStop(1, ["#7C3AED", "#10B981", "#E11D48"][i % 3]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1200, 800);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 90px Arial, sans-serif";
  ctx.fillText(`Photo ${i + 1}`, 80, 430);
  const blob = await canvasToBlob(c, "image/jpeg", 0.9);
  return new File([blob], `photo_${i + 1}.jpg`, { type: "image/jpeg" });
}

export function JpgToPdf() {
  const [items, setItems] = useState([]);
  const [pageSize, setPageSize] = useState("a4");
  const [orientation, setOrientation] = useState("auto");
  const [margin, setMargin] = useState(24);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useResultUrl();
  const addRef = useRef(null);

  useEffect(() => () => items.forEach((it) => URL.revokeObjectURL(it.url)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const addFiles = (files) => {
    const valid = Array.from(files || []).filter((f) => f.type?.startsWith("image/") || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name));
    if (!valid.length) return;
    setItems((prev) => [...prev, ...valid.map((file) => ({ file, url: URL.createObjectURL(file), id: `${file.name}-${file.size}-${Math.random()}` }))]);
    setResult(null);
  };
  const move = (idx, dir) => {
    setItems((prev) => {
      const next = [...prev];
      const j = idx + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[idx], next[j]] = [next[j], next[idx]];
      return next;
    });
    setResult(null);
  };
  const removeAt = (idx) => {
    setItems((prev) => {
      URL.revokeObjectURL(prev[idx].url);
      return prev.filter((_, i) => i !== idx);
    });
    setResult(null);
  };

  const create = async () => {
    if (!items.length) return;
    setBusy(true);
    setError("");
    setProgress(0);
    try {
      const doc = await PDFDocument.create();
      for (let i = 0; i < items.length; i++) {
        const em = await imageToEmbeddable(items[i].file);
        const image = em.kind === "png" ? await doc.embedPng(em.bytes) : await doc.embedJpg(em.bytes);
        let pw;
        let ph;
        if (pageSize === "fit") {
          pw = em.w * 0.75 + margin * 2;
          ph = em.h * 0.75 + margin * 2;
        } else {
          [pw, ph] = PAGE_SIZES[pageSize];
          const landscape = orientation === "landscape" || (orientation === "auto" && em.w > em.h);
          if (landscape) [pw, ph] = [ph, pw];
        }
        const page = doc.addPage([pw, ph]);
        const boxW = pw - margin * 2;
        const boxH = ph - margin * 2;
        const s = Math.min(boxW / em.w, boxH / em.h);
        const dw = em.w * s;
        const dh = em.h * s;
        page.drawImage(image, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
        setProgress(i + 1);
      }
      const bytes = await doc.save();
      const name = items.length === 1 ? `${baseName(items[0].file.name)}.pdf` : "images.pdf";
      setResult(await buildPdfResult(bytes, name));
    } catch (e) {
      setError(e?.message || "Could not create the PDF.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SplitStudio>
      <StudioPane
        title={items.length ? `Images (${items.length})` : "Images"}
        meta={items.length ? formatBytes(items.reduce((a, it) => a + it.file.size, 0)) : ""}
        bodyMode={items.length > 0}
        actions={
          items.length ? (
            <>
              <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => addRef.current?.click()}>
                <Plus size={13} />
                <span>Add</span>
              </button>
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  items.forEach((it) => URL.revokeObjectURL(it.url));
                  setItems([]);
                  setResult(null);
                }}
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
              <input
                ref={addRef}
                type="file"
                accept="image/*"
                multiple
                className="ilc-sr-only"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </>
          ) : (
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={async () => addFiles([await makeSampleImage(0), await makeSampleImage(1), await makeSampleImage(2)])}
            >
              <Sparkles size={13} />
              <span>Try sample</span>
            </button>
          )
        }
        footer={
          items.length ? (
            <>
              <div className="ilc-form-grid-2">
                <Field label="Page size">
                  <Segmented
                    ariaLabel="Page size"
                    value={pageSize}
                    onChange={(v) => {
                      setPageSize(v);
                      setResult(null);
                    }}
                    options={[
                      { value: "a4", label: "A4" },
                      { value: "letter", label: "Letter" },
                      { value: "fit", label: "Image size" },
                    ]}
                  />
                </Field>
                <Field label="Orientation">
                  <Segmented
                    ariaLabel="Orientation"
                    value={orientation}
                    onChange={(v) => {
                      setOrientation(v);
                      setResult(null);
                    }}
                    options={[
                      { value: "auto", label: "Auto" },
                      { value: "portrait", label: "Portrait" },
                      { value: "landscape", label: "Landscape" },
                    ]}
                  />
                </Field>
              </div>
              <Field label="Margin">
                <Segmented
                  ariaLabel="Margin"
                  value={margin}
                  onChange={(v) => {
                    setMargin(v);
                    setResult(null);
                  }}
                  options={[
                    { value: 0, label: "None" },
                    { value: 24, label: "Small" },
                    { value: 48, label: "Large" },
                  ]}
                />
              </Field>
              {busy ? <Progress value={progress} max={items.length} label={`Adding page ${progress} of ${items.length}`} /> : null}
              <button type="button" className="ilc-btn ilc-btn-primary" onClick={create} disabled={busy}>
                <FileText size={16} />
                <span>{busy ? "Creating PDF..." : `Create PDF (${items.length} page${items.length === 1 ? "" : "s"})`}</span>
              </button>
              <ErrorNote>{error}</ErrorNote>
            </>
          ) : null
        }
      >
        {items.length === 0 ? (
          <UploadDropzone
            accept="image/*"
            multiple
            onFilesSelected={(f) => addFiles(Array.isArray(f) ? f : [f])}
            title="Drop JPG, PNG, or WebP images here"
            hint="Pick many at once. Each image becomes one page."
          />
        ) : (
          <div className="ilc-queue-list" style={{ maxHeight: 320 }}>
            {items.map((it, idx) => (
              <div key={it.id} className="ilc-queue-row">
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", minWidth: 0, flex: 1 }}>
                  <span className="tk-page-no">{idx + 1}</span>
                  <img src={it.url} alt="" className="ilc-queue-thumb" />
                  <div style={{ minWidth: 0 }}>
                    <div className="ilc-preview-name">{it.file.name}</div>
                    <div className="ilc-preview-meta">{formatBytes(it.file.size)}</div>
                  </div>
                </div>
                <div className="tk-row-actions">
                  <button type="button" className="ilc-icon-btn tk-icon-sm" onClick={() => move(idx, -1)} disabled={idx === 0} aria-label="Move up">
                    <ArrowUp size={14} />
                  </button>
                  <button type="button" className="ilc-icon-btn tk-icon-sm" onClick={() => move(idx, 1)} disabled={idx === items.length - 1} aria-label="Move down">
                    <ArrowDown size={14} />
                  </button>
                  <button type="button" className="ilc-icon-btn tk-icon-sm ilc-btn-danger-ghost" onClick={() => removeAt(idx)} aria-label="Remove image">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </StudioPane>
      <PdfResultPane
        result={result}
        busy={busy}
        busyLabel="Building your PDF..."
        emptyTitle="Your PDF appears here"
        emptyHint="Add images on the left, set the page options, and click Create PDF."
      />
    </SplitStudio>
  );
}

/* ---------- PDF to JPG ---------- */

export function PdfToJpg() {
  const pdf = useSinglePdf();
  const [format, setFormat] = useState("image/jpeg");
  const [scale, setScale] = useState(2);
  const [range, setRange] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [outputs, setOutputs] = useState([]);

  const clearOutputs = () =>
    setOutputs((prev) => {
      prev.forEach((o) => URL.revokeObjectURL(o.url));
      return [];
    });

  const convert = async () => {
    if (!pdf.bytes) return;
    setBusy(true);
    pdf.setError("");
    clearOutputs();
    try {
      const pdfjsLib = await loadPdfJs();
      const doc = await pdfjsLib.getDocument({ data: new Uint8Array(pdf.bytes.slice(0)) }).promise;
      const pages = parsePageRanges(range, doc.numPages);
      if (!pages.length) throw new Error("No pages match that page list.");
      setProgress({ done: 0, total: pages.length });
      const ext = format === "image/png" ? "png" : "jpg";
      const res = [];
      for (let k = 0; k < pages.length; k++) {
        const canvas = await renderPdfPage(doc, pages[k] + 1, scale);
        const blob = await canvasToBlob(canvas, format, 0.9);
        res.push({
          blob,
          url: URL.createObjectURL(blob),
          name: `${baseName(pdf.file.name)}_page_${pages[k] + 1}.${ext}`,
          width: canvas.width,
          height: canvas.height,
          page: pages[k] + 1,
        });
        canvas.width = 0;
        canvas.height = 0;
        setProgress({ done: k + 1, total: pages.length });
      }
      doc.destroy?.();
      setOutputs(res);
    } catch (e) {
      pdf.setError(e?.message || "Could not convert this PDF.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SplitStudio>
      <SinglePdfPane
        file={pdf.file}
        info={pdf.numPages ? `${pdf.numPages} pages` : ""}
        onFile={async (f) => {
          clearOutputs();
          await pdf.load(f);
        }}
        onClear={() => {
          clearOutputs();
          pdf.clear();
        }}
        footer={
          <>
            {busy ? <Progress value={progress.done} max={progress.total} label={`Page ${progress.done} of ${progress.total}`} /> : null}
            <button type="button" className="ilc-btn ilc-btn-primary" onClick={convert} disabled={busy}>
              <Images size={16} />
              <span>{busy ? "Converting..." : "Convert pages"}</span>
            </button>
          </>
        }
      >
        <Field label="Image format">
          <Segmented
            ariaLabel="Image format"
            value={format}
            onChange={setFormat}
            options={[
              { value: "image/jpeg", label: "JPG" },
              { value: "image/png", label: "PNG" },
            ]}
          />
        </Field>
        <Field label="Image quality">
          <Segmented
            ariaLabel="Image quality"
            value={scale}
            onChange={setScale}
            options={[
              { value: 1, label: "Small" },
              { value: 1.5, label: "Normal" },
              { value: 2, label: "High" },
              { value: 3, label: "Very high" },
            ]}
          />
        </Field>
        <Field label="Pages" hint={`Leave empty for all ${pdf.numPages || ""} pages. Example: 1-3, 5`}>
          <input className="ilc-input tk-input" value={range} onChange={(e) => setRange(e.target.value)} placeholder="All pages" />
        </Field>
        <ErrorNote>{pdf.error}</ErrorNote>
      </SinglePdfPane>

      <StudioPane
        title="Images"
        meta={outputs.length ? `${outputs.length} image${outputs.length === 1 ? "" : "s"} · ${formatBytes(outputs.reduce((a, o) => a + o.blob.size, 0))}` : ""}
        bodyMode={outputs.length > 0}
        actions={
          outputs.length > 1 ? (
            <button
              type="button"
              className="ilc-btn ilc-btn-primary ilc-btn-sm"
              onClick={() => downloadZip(outputs.map((o) => ({ name: o.name, blob: o.blob })), `${baseName(pdf.file?.name)}_images.zip`)}
            >
              <Download size={14} />
              <span>Download all (ZIP)</span>
            </button>
          ) : outputs.length === 1 ? (
            <button type="button" className="ilc-btn ilc-btn-primary ilc-btn-sm" onClick={() => triggerDownload(outputs[0].url, outputs[0].name)}>
              <Download size={14} />
              <span>Download</span>
            </button>
          ) : null
        }
      >
        {outputs.length ? (
          <div className="ilc-preview-grid" style={{ marginTop: 0 }}>
            {outputs.map((o) => (
              <div key={o.name} className="ilc-preview-item">
                <div className="ilc-preview-stage">
                  <img src={o.url} alt={`Page ${o.page}`} />
                </div>
                <div className="ilc-preview-foot">
                  <div className="ilc-preview-name">Page {o.page}</div>
                  <div className="ilc-preview-meta">
                    {o.width}&times;{o.height}px &middot; {formatBytes(o.blob.size)}
                  </div>
                  <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => triggerDownload(o.url, o.name)}>
                    <Download size={13} />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : busy ? (
          <span className="tk-muted">Drawing pages...</span>
        ) : (
          <EmptyPreviewStage icon={<Images size={20} />} title="Page images appear here" hint="Add a PDF, choose your options, and click Convert pages." />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

/* ---------- Organize PDF ---------- */

function swap(arr, i, j) {
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function PageGrid({ pages, renderActions, rotationOf }) {
  return (
    <div className="tk-page-grid">
      {pages.map((p, idx) => (
        <div key={p.key} className="tk-page-card">
          <div className="tk-page-thumb">
            {p.thumb ? (
              <img src={p.thumb} alt={`Page ${p.src + 1}`} style={{ transform: `rotate(${rotationOf ? rotationOf(p, idx) : 0}deg)` }} />
            ) : (
              <FileText size={22} />
            )}
          </div>
          <div className="tk-page-foot">
            <span className="tk-page-label">{idx + 1}</span>
            {renderActions ? <div className="tk-page-actions">{renderActions(p, idx)}</div> : null}
          </div>
        </div>
      ))}
    </div>
  );
}

function useThumbs() {
  const [thumbs, setThumbs] = useState([]);
  const [loading, setLoading] = useState({ done: 0, total: 0 });
  const load = async (buf) => {
    setThumbs([]);
    const { thumbs: t } = await renderPdfThumbs(buf.slice(0), {
      width: 150,
      onProgress: (done, total) => setLoading({ done, total }),
    });
    setThumbs(t);
    setLoading({ done: 0, total: 0 });
    return t;
  };
  return { thumbs, loading, load, setThumbs };
}

export function OrganizePdf() {
  const pdf = useSinglePdf();
  const thumbs = useThumbs();
  const [pages, setPages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useResultUrl();

  const onFile = async (f) => {
    setResult(null);
    setPages([]);
    const loaded = await pdf.load(f);
    if (!loaded) return;
    const t = await thumbs.load(loaded.buf);
    setPages(Array.from({ length: loaded.count }, (_, i) => ({ key: `p${i}`, src: i, rot: 0, thumb: t[i] })));
  };

  const update = (fn) => {
    setPages((prev) => fn([...prev]));
    setResult(null);
  };

  const save = async () => {
    if (!pdf.bytes || !pages.length) return;
    setBusy(true);
    pdf.setError("");
    try {
      const src = await loadPdfLib(pdf.bytes);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, pages.map((p) => p.src));
      copied.forEach((page, i) => {
        const base = page.getRotation().angle || 0;
        page.setRotation(degrees((base + pages[i].rot) % 360));
        out.addPage(page);
      });
      const bytes = await out.save();
      setResult(await buildPdfResult(bytes, `${baseName(pdf.file.name)}_organized.pdf`));
    } catch (e) {
      pdf.setError(e?.message || "Could not save the PDF.");
    } finally {
      setBusy(false);
    }
  };

  const deleted = pdf.numPages - pages.length;

  return (
    <div className="tk-stack">
      <SinglePdfPane
        file={pdf.file}
        info={pdf.numPages ? `${pages.length} of ${pdf.numPages} pages kept` : ""}
        onFile={onFile}
        onClear={() => {
          pdf.clear();
          setPages([]);
          setResult(null);
        }}
        footer={
          <div className="tk-actions-row">
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary"
              onClick={() => {
                setPages(Array.from({ length: pdf.numPages }, (_, i) => ({ key: `p${i}-${Date.now()}`, src: i, rot: 0, thumb: thumbs.thumbs[i] })));
                setResult(null);
              }}
            >
              <RotateCcw size={15} />
              <span>Reset</span>
            </button>
            <button type="button" className="ilc-btn ilc-btn-primary" onClick={save} disabled={busy || !pages.length}>
              <Download size={16} />
              <span>{busy ? "Saving..." : "Save PDF"}</span>
            </button>
            {result ? (
              <button type="button" className="ilc-btn ilc-btn-primary tk-btn-success" onClick={() => triggerDownload(result.url, result.name)}>
                <Download size={16} />
                <span>Download ({formatBytes(result.size)})</span>
              </button>
            ) : null}
            {deleted > 0 ? <span className="tk-muted">{deleted} page{deleted === 1 ? "" : "s"} removed</span> : null}
          </div>
        }
      >
        {thumbs.loading.total ? (
          <Progress value={thumbs.loading.done} max={thumbs.loading.total} label={`Loading page ${thumbs.loading.done} of ${thumbs.loading.total}`} />
        ) : null}
        <ErrorNote>{pdf.error}</ErrorNote>
        {pages.length ? (
          <PageGrid
            pages={pages}
            rotationOf={(p) => p.rot}
            renderActions={(p, idx) => (
              <>
                <button type="button" className="tk-mini-btn" aria-label="Move left" disabled={idx === 0} onClick={() => update((a) => swap(a, idx, idx - 1))}>
                  <ArrowLeft size={13} />
                </button>
                <button type="button" className="tk-mini-btn" aria-label="Rotate" onClick={() => update((a) => a.map((x, i) => (i === idx ? { ...x, rot: (x.rot + 90) % 360 } : x)))}>
                  <RotateCw size={13} />
                </button>
                <button type="button" className="tk-mini-btn" aria-label="Move right" disabled={idx === pages.length - 1} onClick={() => update((a) => swap(a, idx, idx + 1))}>
                  <ArrowRight size={13} />
                </button>
                <button type="button" className="tk-mini-btn is-danger" aria-label="Delete page" onClick={() => update((a) => a.filter((_, i) => i !== idx))}>
                  <Trash2 size={13} />
                </button>
              </>
            )}
          />
        ) : null}
      </SinglePdfPane>
    </div>
  );
}

/* ---------- Rotate PDF ---------- */

export function RotatePdf() {
  const pdf = useSinglePdf();
  const thumbs = useThumbs();
  const [angle, setAngle] = useState(90);
  const [scope, setScope] = useState("all");
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useResultUrl();

  const targets = () => {
    const all = Array.from({ length: pdf.numPages }, (_, i) => i);
    if (scope === "odd") return all.filter((i) => i % 2 === 0);
    if (scope === "even") return all.filter((i) => i % 2 === 1);
    if (scope === "custom") return parsePageRanges(custom, pdf.numPages);
    return all;
  };
  const targetSet = new Set(pdf.numPages ? targets() : []);

  const run = async () => {
    setBusy(true);
    pdf.setError("");
    try {
      const doc = await loadPdfLib(pdf.bytes);
      const list = targets();
      if (!list.length) throw new Error("No pages match that page list.");
      list.forEach((i) => {
        const page = doc.getPage(i);
        page.setRotation(degrees(((page.getRotation().angle || 0) + angle) % 360));
      });
      const bytes = await doc.save();
      setResult(await buildPdfResult(bytes, `${baseName(pdf.file.name)}_rotated.pdf`, list[0] + 1));
    } catch (e) {
      pdf.setError(e?.message || "Could not rotate this PDF.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="tk-stack">
      <SplitStudio>
        <SinglePdfPane
          file={pdf.file}
          info={pdf.numPages ? `${pdf.numPages} pages` : ""}
          onFile={async (f) => {
            setResult(null);
            const loaded = await pdf.load(f);
            if (loaded) thumbs.load(loaded.buf);
          }}
          onClear={() => {
            pdf.clear();
            thumbs.setThumbs([]);
            setResult(null);
          }}
          footer={
            <button type="button" className="ilc-btn ilc-btn-primary" onClick={run} disabled={busy}>
              <RotateCw size={16} />
              <span>{busy ? "Rotating..." : `Rotate ${targetSet.size} page${targetSet.size === 1 ? "" : "s"} & save`}</span>
            </button>
          }
        >
          <Field label="Turn by">
            <Segmented
              ariaLabel="Angle"
              value={angle}
              onChange={(v) => {
                setAngle(v);
                setResult(null);
              }}
              options={[
                { value: 90, label: "90° right" },
                { value: 180, label: "180°" },
                { value: 270, label: "90° left" },
              ]}
            />
          </Field>
          <Field label="Pages">
            <Segmented
              ariaLabel="Pages to rotate"
              value={scope}
              onChange={(v) => {
                setScope(v);
                setResult(null);
              }}
              options={[
                { value: "all", label: "All" },
                { value: "odd", label: "Odd" },
                { value: "even", label: "Even" },
                { value: "custom", label: "Choose" },
              ]}
            />
          </Field>
          {scope === "custom" ? (
            <Field label="Page list" hint="Example: 1, 3-5">
              <input className="ilc-input tk-input" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="1, 3-5" />
            </Field>
          ) : null}
          <ErrorNote>{pdf.error}</ErrorNote>
        </SinglePdfPane>
        <PdfResultPane result={result} busy={busy} emptyTitle="Rotated PDF appears here" emptyHint="Add a PDF, pick the angle and pages, then click Rotate." />
      </SplitStudio>
      {thumbs.thumbs.length ? (
        <div className="tk-subcard">
          <div className="tk-subcard-head">Page preview</div>
          <PageGrid
            pages={thumbs.thumbs.map((t, i) => ({ key: `t${i}`, src: i, thumb: t }))}
            rotationOf={(p) => (targetSet.has(p.src) ? angle : 0)}
          />
        </div>
      ) : thumbs.loading.total ? (
        <Progress value={thumbs.loading.done} max={thumbs.loading.total} label="Loading page previews..." />
      ) : null}
    </div>
  );
}

/* ---------- Add page numbers ---------- */

const POSITIONS = [
  { value: "bl", label: "Bottom left" },
  { value: "bc", label: "Bottom center" },
  { value: "br", label: "Bottom right" },
  { value: "tl", label: "Top left" },
  { value: "tc", label: "Top center" },
  { value: "tr", label: "Top right" },
];

export function AddPageNumbers() {
  const pdf = useSinglePdf();
  const [position, setPosition] = useState("bc");
  const [style, setStyle] = useState("n");
  const [start, setStart] = useState(1);
  const [size, setSize] = useState(11);
  const [skipFirst, setSkipFirst] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useResultUrl();

  const label = (n, total) => {
    if (style === "page") return `Page ${n}`;
    if (style === "pageof") return `Page ${n} of ${total}`;
    if (style === "slash") return `${n} / ${total}`;
    return String(n);
  };

  const run = async () => {
    setBusy(true);
    pdf.setError("");
    try {
      const doc = await loadPdfLib(pdf.bytes);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      const numbered = pages.length - (skipFirst ? 1 : 0);
      const total = numbered + (Number(start) || 1) - 1;
      const margin = 28;
      pages.forEach((page, i) => {
        if (skipFirst && i === 0) return;
        const n = (Number(start) || 1) + i - (skipFirst ? 1 : 0);
        const text = label(n, total);
        const { width, height } = page.getSize();
        const tw = font.widthOfTextAtSize(text, size);
        const x = position.endsWith("l") ? margin : position.endsWith("r") ? width - margin - tw : (width - tw) / 2;
        const y = position.startsWith("t") ? height - margin - size : margin;
        page.drawText(text, { x, y, size, font, color: rgb(0.15, 0.15, 0.18) });
      });
      const bytes = await doc.save();
      setResult(await buildPdfResult(bytes, `${baseName(pdf.file.name)}_numbered.pdf`, skipFirst && pages.length > 1 ? 2 : 1));
    } catch (e) {
      pdf.setError(e?.message || "Could not add page numbers.");
    } finally {
      setBusy(false);
    }
  };

  const reset = (fn) => (v) => {
    fn(v);
    setResult(null);
  };

  return (
    <SplitStudio>
      <SinglePdfPane
        file={pdf.file}
        info={pdf.numPages ? `${pdf.numPages} pages` : ""}
        onFile={async (f) => {
          setResult(null);
          await pdf.load(f);
        }}
        onClear={() => {
          pdf.clear();
          setResult(null);
        }}
        footer={
          <button type="button" className="ilc-btn ilc-btn-primary" onClick={run} disabled={busy}>
            <FileText size={16} />
            <span>{busy ? "Adding numbers..." : "Add numbers"}</span>
          </button>
        }
      >
        <Field label="Position">
          <select className="ilc-select tk-input" value={position} onChange={(e) => reset(setPosition)(e.target.value)}>
            {POSITIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Style">
          <Segmented
            ariaLabel="Number style"
            value={style}
            onChange={reset(setStyle)}
            options={[
              { value: "n", label: "1" },
              { value: "page", label: "Page 1" },
              { value: "pageof", label: "Page 1 of N" },
              { value: "slash", label: "1 / N" },
            ]}
          />
        </Field>
        <div className="ilc-form-grid-2">
          <Field label="Start at">
            <input type="number" min="0" className="ilc-input tk-input" value={start} onChange={(e) => reset(setStart)(e.target.value)} />
          </Field>
          <Field label="Text size" value={`${size} pt`}>
            <input type="range" min="7" max="24" value={size} onChange={(e) => reset(setSize)(Number(e.target.value))} />
          </Field>
        </div>
        <label className="tk-check">
          <input type="checkbox" checked={skipFirst} onChange={(e) => reset(setSkipFirst)(e.target.checked)} />
          <span>Skip first page (cover)</span>
        </label>
        <ErrorNote>{pdf.error}</ErrorNote>
      </SinglePdfPane>
      <PdfResultPane result={result} busy={busy} emptyTitle="Numbered PDF appears here" emptyHint="Add a PDF, pick where the numbers go, and click Add numbers." />
    </SplitStudio>
  );
}

/* ---------- Watermark PDF ---------- */

function hexToRgb01(hex) {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || "");
  if (!m) return rgb(0.8, 0.1, 0.1);
  return rgb(parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255);
}

export function WatermarkPdf() {
  const pdf = useSinglePdf();
  const [text, setText] = useState("CONFIDENTIAL");
  const [size, setSize] = useState(56);
  const [color, setColor] = useState("#DC2626");
  const [opacity, setOpacity] = useState(0.25);
  const [angle, setAngle] = useState(45);
  const [mode, setMode] = useState("center");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useResultUrl();

  const run = async () => {
    if (!text.trim()) {
      pdf.setError("Type the watermark text first.");
      return;
    }
    setBusy(true);
    pdf.setError("");
    try {
      const doc = await loadPdfLib(pdf.bytes);
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const safe = text.replace(/[^\x20-\x7E\xA0-\xFF]/g, "?");
      const tw = font.widthOfTextAtSize(safe, size);
      const th = size * 0.7;
      const rad = (angle * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const opts = { size, font, color: hexToRgb01(color), opacity, rotate: degrees(angle) };
      const drawCentered = (page, cx, cy) => {
        const ox = (tw / 2) * cos - (th / 2) * sin;
        const oy = (tw / 2) * sin + (th / 2) * cos;
        page.drawText(safe, { ...opts, x: cx - ox, y: cy - oy });
      };
      doc.getPages().forEach((page) => {
        const { width, height } = page.getSize();
        if (mode === "center") {
          drawCentered(page, width / 2, height / 2);
        } else {
          const stepX = tw * Math.abs(cos) + size * 2.2;
          const stepY = size * 4;
          for (let y = stepY / 2; y < height + stepY; y += stepY) {
            const shift = (Math.round(y / stepY) % 2) * (stepX / 2);
            for (let x = -stepX / 2 + shift; x < width + stepX; x += stepX) drawCentered(page, x, y);
          }
        }
      });
      const bytes = await doc.save();
      setResult(await buildPdfResult(bytes, `${baseName(pdf.file.name)}_watermarked.pdf`));
    } catch (e) {
      pdf.setError(e?.message || "Could not add the watermark.");
    } finally {
      setBusy(false);
    }
  };

  const reset = (fn) => (v) => {
    fn(v);
    setResult(null);
  };

  return (
    <SplitStudio>
      <SinglePdfPane
        file={pdf.file}
        info={pdf.numPages ? `${pdf.numPages} pages` : ""}
        onFile={async (f) => {
          setResult(null);
          await pdf.load(f);
        }}
        onClear={() => {
          pdf.clear();
          setResult(null);
        }}
        footer={
          <button type="button" className="ilc-btn ilc-btn-primary" onClick={run} disabled={busy}>
            <FileText size={16} />
            <span>{busy ? "Adding watermark..." : "Add watermark"}</span>
          </button>
        }
      >
        <Field label="Watermark text">
          <input className="ilc-input tk-input" value={text} maxLength={60} onChange={(e) => reset(setText)(e.target.value)} />
        </Field>
        <Field label="Layout">
          <Segmented
            ariaLabel="Layout"
            value={mode}
            onChange={reset(setMode)}
            options={[
              { value: "center", label: "One in the center" },
              { value: "tile", label: "Tiled" },
            ]}
          />
        </Field>
        <div className="ilc-form-grid-2">
          <Field label="Size" value={`${size} pt`}>
            <input type="range" min="12" max="120" value={size} onChange={(e) => reset(setSize)(Number(e.target.value))} />
          </Field>
          <Field label="Opacity" value={`${Math.round(opacity * 100)}%`}>
            <input type="range" min="0.05" max="1" step="0.05" value={opacity} onChange={(e) => reset(setOpacity)(Number(e.target.value))} />
          </Field>
          <Field label="Angle" value={`${angle}°`}>
            <input type="range" min="-90" max="90" step="5" value={angle} onChange={(e) => reset(setAngle)(Number(e.target.value))} />
          </Field>
          <Field label="Color">
            <input type="color" className="tk-color" value={color} onChange={(e) => reset(setColor)(e.target.value)} />
          </Field>
        </div>
        <ErrorNote>{pdf.error}</ErrorNote>
      </SinglePdfPane>
      <PdfResultPane result={result} busy={busy} emptyTitle="Watermarked PDF appears here" emptyHint="Add a PDF, type your text, and click Add watermark." />
    </SplitStudio>
  );
}

