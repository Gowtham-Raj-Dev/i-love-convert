"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Image as ImageIcon, Pipette, Plus, RefreshCw, Sparkles, Trash2 } from "lucide-react";
import UploadDropzone from "../components/UploadDropzone";
import { SplitStudio, StudioPane, EmptyPreviewStage } from "../components/SplitStudio";
import { formatBytes } from "../lib/quickDropDetect";
import {
  CopyButton,
  ErrorNote,
  Field,
  Progress,
  Segmented,
  baseName,
  canvasToBlob,
  downloadBlob,
  downloadZip,
  triggerDownload,
} from "./extraShared";

/* ---------- shared ---------- */

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not open this image."));
    img.src = url;
  });
}

function isImageFile(f) {
  return f && (f.type?.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp|avif|svg|ico)$/i.test(f.name));
}

async function makeSampleImage(name = "sample.png", w = 1200, h = 800) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#1E1B4B");
  g.addColorStop(0.55, "#4F46E5");
  g.addColorStop(1, "#F472B6");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#FBBF24";
  ctx.beginPath();
  ctx.arc(w * 0.74, h * 0.32, h * 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0F766E";
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(w * 0.35, h * 0.52);
  ctx.lineTo(w * 0.62, h);
  ctx.fill();
  ctx.fillStyle = "#14B8A6";
  ctx.beginPath();
  ctx.moveTo(w * 0.4, h);
  ctx.lineTo(w * 0.72, h * 0.6);
  ctx.lineTo(w, h);
  ctx.fill();
  const blob = await canvasToBlob(c, "image/png");
  return new File([blob], name, { type: "image/png" });
}

const FORMATS = [
  { value: "image/jpeg", label: "JPG", ext: "jpg" },
  { value: "image/png", label: "PNG", ext: "png" },
  { value: "image/webp", label: "WebP", ext: "webp" },
  { value: "image/avif", label: "AVIF", ext: "avif" },
];

function useAvifSupport() {
  const [ok, setOk] = useState(null);
  useEffect(() => {
    const c = document.createElement("canvas");
    c.width = 2;
    c.height = 2;
    c.toBlob((b) => setOk(Boolean(b && b.type === "image/avif")), "image/avif", 0.5);
  }, []);
  return ok;
}

/* ---------- Image Converter ---------- */

export function ImageConverter() {
  const [items, setItems] = useState([]);
  const [format, setFormat] = useState("image/webp");
  const [quality, setQuality] = useState(0.85);
  const [maxWidth, setMaxWidth] = useState("");
  const [matte, setMatte] = useState("#FFFFFF");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [outputs, setOutputs] = useState([]);
  const [error, setError] = useState("");
  const avif = useAvifSupport();
  const addRef = useRef(null);

  const lossy = format !== "image/png";
  const fmt = FORMATS.find((f) => f.value === format);

  const clearOutputs = () =>
    setOutputs((prev) => {
      prev.forEach((o) => URL.revokeObjectURL(o.url));
      return [];
    });

  const addFiles = (files) => {
    const valid = Array.from(files || []).filter(isImageFile);
    if (!valid.length) {
      setError("Please choose image files.");
      return;
    }
    setError("");
    setItems((prev) => [...prev, ...valid.map((file) => ({ file, url: URL.createObjectURL(file), id: `${file.name}-${Math.random()}` }))]);
    clearOutputs();
  };

  const convert = async () => {
    if (!items.length) return;
    if (format === "image/avif" && avif === false) {
      setError("This browser cannot save AVIF. Try Chrome or Edge, or pick WebP.");
      return;
    }
    setBusy(true);
    setError("");
    setProgress(0);
    clearOutputs();
    const res = [];
    const used = new Set();
    const uniqueName = (base, ext) => {
      let name = `${base}.${ext}`;
      for (let n = 2; used.has(name.toLowerCase()); n++) name = `${base}_${n}.${ext}`;
      used.add(name.toLowerCase());
      return name;
    };
    try {
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const img = await loadImage(it.url);
        let w = img.naturalWidth || 1024;
        let h = img.naturalHeight || 1024;
        const mw = parseInt(maxWidth, 10);
        if (mw > 0 && w > mw) {
          h = Math.round((h * mw) / w);
          w = mw;
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (format === "image/jpeg") {
          ctx.fillStyle = matte;
          ctx.fillRect(0, 0, w, h);
        }
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, w, h);
        const blob = await canvasToBlob(canvas, format, lossy ? quality : undefined);
        if (!blob) throw new Error(`Could not convert ${it.file.name}.`);
        res.push({
          blob,
          url: URL.createObjectURL(blob),
          name: uniqueName(baseName(it.file.name), fmt.ext),
          width: w,
          height: h,
          origSize: it.file.size,
        });
        setProgress(i + 1);
      }
      setOutputs(res);
    } catch (e) {
      res.forEach((o) => URL.revokeObjectURL(o.url));
      setError(e?.message || "Conversion failed.");
    } finally {
      setBusy(false);
    }
  };

  const totalIn = outputs.reduce((a, o) => a + o.origSize, 0);
  const totalOut = outputs.reduce((a, o) => a + o.blob.size, 0);
  const savedPct = totalIn ? Math.round(((totalIn - totalOut) / totalIn) * 100) : 0;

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
                  clearOutputs();
                }}
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
              <input
                ref={addRef}
                type="file"
                accept="image/*,.svg"
                multiple
                className="ilc-sr-only"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </>
          ) : (
            <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={async () => addFiles([await makeSampleImage("sample_photo.png")])}>
              <Sparkles size={13} />
              <span>Try sample</span>
            </button>
          )
        }
        footer={
          items.length ? (
            <>
              <Field label="Convert to" hint={avif === false ? "Saving as AVIF needs a browser that supports it. You can still open AVIF files here." : undefined}>
                <Segmented
                  ariaLabel="Output format"
                  value={format}
                  onChange={(v) => {
                    setFormat(v);
                    clearOutputs();
                  }}
                  options={FORMATS.filter((f) => f.value !== "image/avif" || avif).map((f) => ({ value: f.value, label: f.label }))}
                />
              </Field>
              <div className="ilc-form-grid-2">
                {lossy ? (
                  <Field label="Quality" value={`${Math.round(quality * 100)}%`}>
                    <input type="range" min="0.3" max="1" step="0.05" value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
                  </Field>
                ) : (
                  <Field label="Quality" hint="PNG is lossless: no quality loss.">
                    <div className="tk-muted" style={{ paddingTop: 6 }}>Lossless</div>
                  </Field>
                )}
                <Field label="Max width (px)" hint="Leave empty to keep the size.">
                  <input
                    type="number"
                    min="16"
                    className="ilc-input tk-input"
                    value={maxWidth}
                    placeholder="Original"
                    onChange={(e) => setMaxWidth(e.target.value)}
                  />
                </Field>
              </div>
              {format === "image/jpeg" ? (
                <Field label="Background for transparent areas">
                  <input type="color" className="tk-color" value={matte} onChange={(e) => setMatte(e.target.value)} />
                </Field>
              ) : null}
              {busy ? <Progress value={progress} max={items.length} label={`Converting ${progress} of ${items.length}`} /> : null}
              <button type="button" className="ilc-btn ilc-btn-primary" onClick={convert} disabled={busy}>
                <RefreshCw size={16} />
                <span>{busy ? "Converting..." : `Convert ${items.length} image${items.length === 1 ? "" : "s"} to ${fmt.label}`}</span>
              </button>
              <ErrorNote>{error}</ErrorNote>
            </>
          ) : null
        }
      >
        {items.length === 0 ? (
          <>
            <UploadDropzone
              accept="image/*,.svg"
              multiple
              onFilesSelected={(f) => addFiles(Array.isArray(f) ? f : [f])}
              title="Drop images here or click to choose"
              hint="JPG, PNG, WebP, AVIF, GIF, BMP, SVG. Pick many at once."
            />
            <ErrorNote>{error}</ErrorNote>
          </>
        ) : (
          <div className="ilc-queue-list" style={{ maxHeight: 300 }}>
            {items.map((it, idx) => (
              <div key={it.id} className="ilc-queue-row">
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", minWidth: 0, flex: 1 }}>
                  <img src={it.url} alt="" className="ilc-queue-thumb" />
                  <div style={{ minWidth: 0 }}>
                    <div className="ilc-preview-name">{it.file.name}</div>
                    <div className="ilc-preview-meta">{formatBytes(it.file.size)}</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="ilc-icon-btn tk-icon-sm ilc-btn-danger-ghost"
                  aria-label="Remove image"
                  onClick={() => {
                    URL.revokeObjectURL(it.url);
                    setItems((prev) => prev.filter((_, i) => i !== idx));
                    clearOutputs();
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </StudioPane>

      <StudioPane
        title="Converted"
        meta={outputs.length ? `${formatBytes(totalOut)}${savedPct > 0 ? ` · ${savedPct}% smaller` : ""}` : ""}
        bodyMode={outputs.length > 0}
        actions={
          outputs.length > 1 ? (
            <button type="button" className="ilc-btn ilc-btn-primary ilc-btn-sm" onClick={() => downloadZip(outputs, `converted_${fmt.ext}.zip`)}>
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
            {outputs.map((o) => {
              const pct = o.origSize ? Math.round(((o.origSize - o.blob.size) / o.origSize) * 100) : 0;
              return (
                <div key={o.url} className="ilc-preview-item">
                  <div className="ilc-preview-stage ilc-checkerboard">
                    <img src={o.url} alt={o.name} />
                  </div>
                  <div className="ilc-preview-foot">
                    <div className="ilc-preview-name" title={o.name}>
                      {o.name}
                    </div>
                    <div className="ilc-preview-meta">
                      {o.width}&times;{o.height}px &middot; <strong>{formatBytes(o.blob.size)}</strong>
                      {pct > 0 ? <span className="tk-good"> &minus;{pct}%</span> : pct < 0 ? <span> +{-pct}%</span> : null}
                    </div>
                    <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => triggerDownload(o.url, o.name)}>
                      <Download size={13} />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : busy ? (
          <span className="tk-muted">Converting...</span>
        ) : (
          <EmptyPreviewStage icon={<ImageIcon size={20} />} title="Converted images appear here" hint="Add images, pick a format, and click Convert." />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

/* ---------- Favicon Generator ---------- */

const ICON_SIZES = [16, 32, 48, 180, 192, 512];
const FONTS = {
  sans: "Arial, Helvetica, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "'Courier New', monospace",
};

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

function drawIcon(size, cfg, img) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const r = (cfg.radius / 100) * (size / 2);
  const forceBg = cfg.forceBg;
  if (cfg.bgOn || forceBg) {
    ctx.fillStyle = cfg.bgOn ? cfg.bg : "#FFFFFF";
    roundRectPath(ctx, 0, 0, size, size, cfg.bgOn ? r : 0);
    ctx.fill();
  }
  ctx.save();
  if (cfg.bgOn && cfg.radius > 0) {
    roundRectPath(ctx, 0, 0, size, size, r);
    ctx.clip();
  }
  const pad = (cfg.padding / 100) * size;
  const inner = size - pad * 2;
  ctx.imageSmoothingQuality = "high";
  if (cfg.mode === "image" && img) {
    const w = img.naturalWidth || 512;
    const h = img.naturalHeight || 512;
    const s = Math.min(inner / w, inner / h);
    ctx.drawImage(img, (size - w * s) / 2, (size - h * s) / 2, w * s, h * s);
  } else if (cfg.mode === "text") {
    const text = (cfg.text || "A").slice(0, 3);
    ctx.fillStyle = cfg.fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let fs = inner * (text.length === 1 ? 0.92 : text.length === 2 ? 0.7 : 0.52);
    ctx.font = `${cfg.bold ? "bold " : ""}${fs}px ${FONTS[cfg.font]}`;
    const m = ctx.measureText(text);
    if (m.width > inner) {
      fs = (fs * inner) / m.width;
      ctx.font = `${cfg.bold ? "bold " : ""}${fs}px ${FONTS[cfg.font]}`;
    }
    ctx.fillText(text, size / 2, size / 2 + fs * 0.05);
  }
  ctx.restore();
  return c;
}

async function buildIco(pngBlobs) {
  const bufs = await Promise.all(pngBlobs.map((p) => p.blob.arrayBuffer()));
  const count = bufs.length;
  const headerSize = 6 + 16 * count;
  const total = headerSize + bufs.reduce((a, b) => a + b.byteLength, 0);
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint16(0, 0, true);
  dv.setUint16(2, 1, true);
  dv.setUint16(4, count, true);
  let offset = headerSize;
  bufs.forEach((buf, i) => {
    const size = pngBlobs[i].size;
    const e = 6 + i * 16;
    dv.setUint8(e, size >= 256 ? 0 : size);
    dv.setUint8(e + 1, size >= 256 ? 0 : size);
    dv.setUint8(e + 2, 0);
    dv.setUint8(e + 3, 0);
    dv.setUint16(e + 4, 1, true);
    dv.setUint16(e + 6, 32, true);
    dv.setUint32(e + 8, buf.byteLength, true);
    dv.setUint32(e + 12, offset, true);
    out.set(new Uint8Array(buf), offset);
    offset += buf.byteLength;
  });
  return new Blob([out], { type: "image/x-icon" });
}

const FAVICON_HTML = `<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">`;

export function FaviconGenerator() {
  const [mode, setMode] = useState("text");
  const [file, setFile] = useState(null);
  const [img, setImg] = useState(null);
  const [cfg, setCfg] = useState({
    text: "T",
    fg: "#FFFFFF",
    bg: "#4F46E5",
    bgOn: true,
    radius: 22,
    padding: 10,
    font: "sans",
    bold: true,
  });
  const [appName, setAppName] = useState("My Website");
  const [previews, setPreviews] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const full = useMemo(() => ({ ...cfg, mode }), [cfg, mode]);
  const set = (k) => (v) => setCfg((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    if (mode === "image" && !img) {
      setPreviews([]);
      return;
    }
    const list = ICON_SIZES.map((s) => ({ size: s, url: drawIcon(s, full, img).toDataURL("image/png") }));
    setPreviews(list);
  }, [full, img, mode]);

  const onFile = async (f) => {
    setError("");
    if (!isImageFile(f)) {
      setError("Please choose an image (PNG, SVG, JPG, or WebP).");
      return;
    }
    const url = URL.createObjectURL(f);
    try {
      const i = await loadImage(url);
      setFile(f);
      setImg(i);
      setMode("image");
      setCfg((p) => ({ ...p, bgOn: false, padding: 0, radius: 0 }));
    } catch (e) {
      setError(e.message);
    }
  };

  const downloadAll = async () => {
    setBusy(true);
    try {
      const pngs = [];
      for (const s of ICON_SIZES) {
        // Apple touch icons should not be transparent.
        const canvas = drawIcon(s, { ...full, forceBg: s === 180 && !full.bgOn }, img);
        pngs.push({ size: s, blob: await canvasToBlob(canvas, "image/png") });
      }
      const ico = await buildIco(pngs.filter((p) => p.size <= 48));
      const names = {
        16: "favicon-16x16.png",
        32: "favicon-32x32.png",
        48: "favicon-48x48.png",
        180: "apple-touch-icon.png",
        192: "android-chrome-192x192.png",
        512: "android-chrome-512x512.png",
      };
      const manifest = JSON.stringify(
        {
          name: appName || "My Website",
          short_name: (appName || "Site").slice(0, 12),
          icons: [
            { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
            { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
          ],
          theme_color: full.bgOn ? full.bg : "#ffffff",
          background_color: "#ffffff",
          display: "standalone",
        },
        null,
        2
      );
      await downloadZip(
        [
          { name: "favicon.ico", blob: ico },
          ...pngs.map((p) => ({ name: names[p.size], blob: p.blob })),
          { name: "site.webmanifest", blob: new Blob([manifest], { type: "application/manifest+json" }) },
          { name: "favicon-html.txt", blob: new Blob([FAVICON_HTML], { type: "text/plain" }) },
        ],
        "favicon_package.zip"
      );
    } finally {
      setBusy(false);
    }
  };

  const downloadIco = async () => {
    const pngs = [];
    for (const s of [16, 32, 48]) pngs.push({ size: s, blob: await canvasToBlob(drawIcon(s, full, img), "image/png") });
    downloadBlob(await buildIco(pngs), "favicon.ico");
  };

  const ready = mode === "text" || img;
  const big = previews.find((p) => p.size === 192);

  return (
    <SplitStudio>
      <StudioPane title="Design your icon" bodyMode>
        <Segmented
          ariaLabel="Source"
          value={mode}
          onChange={(v) => setMode(v)}
          options={[
            { value: "text", label: "Text or letter" },
            { value: "image", label: "From image" },
          ]}
        />
        {mode === "image" ? (
          img ? (
            <div className="tk-file-chip">
              <img src={img.src} alt="" />
              <span>{file?.name}</span>
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  setImg(null);
                  setFile(null);
                }}
              >
                Change
              </button>
            </div>
          ) : (
            <UploadDropzone
              accept="image/*,.svg"
              onFilesSelected={(f) => onFile(Array.isArray(f) ? f[0] : f)}
              title="Drop a logo (PNG or SVG works best)"
              hint="Square images look best."
            />
          )
        ) : (
          <div className="ilc-form-grid-2">
            <Field label="Letters (1 to 3)">
              <input className="ilc-input tk-input" value={cfg.text} maxLength={3} onChange={(e) => set("text")(e.target.value)} />
            </Field>
            <Field label="Font">
              <select className="ilc-select tk-input" value={cfg.font} onChange={(e) => set("font")(e.target.value)}>
                <option value="sans">Sans</option>
                <option value="serif">Serif</option>
                <option value="mono">Mono</option>
              </select>
            </Field>
            <Field label="Letter color">
              <input type="color" className="tk-color" value={cfg.fg} onChange={(e) => set("fg")(e.target.value)} />
            </Field>
            <label className="tk-check" style={{ alignSelf: "end" }}>
              <input type="checkbox" checked={cfg.bold} onChange={(e) => set("bold")(e.target.checked)} />
              <span>Bold</span>
            </label>
          </div>
        )}
        <div className="ilc-form-grid-2">
          <Field label="Background">
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <input type="color" className="tk-color" value={cfg.bg} onChange={(e) => setCfg((p) => ({ ...p, bg: e.target.value, bgOn: true }))} />
              <label className="tk-check">
                <input type="checkbox" checked={!cfg.bgOn} onChange={(e) => set("bgOn")(!e.target.checked)} />
                <span>Transparent</span>
              </label>
            </div>
          </Field>
          <Field label="Corner rounding" value={`${cfg.radius}%`}>
            <input type="range" min="0" max="100" value={cfg.radius} onChange={(e) => set("radius")(Number(e.target.value))} />
          </Field>
          <Field label="Padding" value={`${cfg.padding}%`}>
            <input type="range" min="0" max="30" value={cfg.padding} onChange={(e) => set("padding")(Number(e.target.value))} />
          </Field>
          <Field label="Site name (for manifest)">
            <input className="ilc-input tk-input" value={appName} onChange={(e) => setAppName(e.target.value)} />
          </Field>
        </div>
        <ErrorNote>{error}</ErrorNote>
      </StudioPane>

      <StudioPane
        title="Preview"
        bodyMode={Boolean(ready)}
        actions={
          ready ? (
            <>
              <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={downloadIco}>
                <Download size={13} />
                <span>favicon.ico</span>
              </button>
              <button type="button" className="ilc-btn ilc-btn-primary ilc-btn-sm" onClick={downloadAll} disabled={busy}>
                <Download size={14} />
                <span>{busy ? "Packing..." : "Download all (ZIP)"}</span>
              </button>
            </>
          ) : null
        }
      >
        {ready && previews.length ? (
          <>
            <div className="tk-fav-stage">
              <div className="tk-fav-tab">
                <img src={previews.find((p) => p.size === 32)?.url} alt="" width={16} height={16} />
                <span>{appName || "My Website"}</span>
                <span className="tk-fav-x">&times;</span>
              </div>
              {big ? <img className="tk-fav-big ilc-checkerboard" src={big.url} alt="Icon preview" /> : null}
            </div>
            <div className="tk-fav-sizes">
              {previews.map((p) => (
                <figure key={p.size}>
                  <div className="ilc-checkerboard">
                    <img src={p.url} alt={`${p.size} px`} style={{ width: Math.min(p.size, 64), height: Math.min(p.size, 64) }} />
                  </div>
                  <figcaption>{p.size}px</figcaption>
                </figure>
              ))}
            </div>
            <Field label="Paste this into your page <head>">
              <pre className="tk-code">{FAVICON_HTML}</pre>
            </Field>
            <div>
              <CopyButton text={FAVICON_HTML} label="Copy HTML" />
            </div>
          </>
        ) : (
          <EmptyPreviewStage icon={<ImageIcon size={20} />} title="Your icons appear here" hint="Upload a logo or type a letter to see every size." />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

/* ---------- Image Color Picker ---------- */

function toHex(r, g, b) {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

function toHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

function textOn(r, g, b) {
  return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? "#111827" : "#FFFFFF";
}

/** k-means on a sample of pixels. Returns colors sorted by share. */
function extractPalette(data, k = 8) {
  const px = [];
  const step = Math.max(1, Math.floor(data.length / 4 / 12000));
  for (let i = 0; i < data.length; i += 4 * step) {
    if (data[i + 3] < 125) continue;
    px.push([data[i], data[i + 1], data[i + 2]]);
  }
  if (!px.length) return [];
  // k-means++ style seeding, deterministic first pick.
  const centers = [px[Math.floor(px.length / 2)].slice()];
  while (centers.length < Math.min(k, px.length)) {
    let best = null;
    let bestD = -1;
    for (let i = 0; i < px.length; i += 7) {
      const p = px[i];
      let d = Infinity;
      for (const c of centers) {
        const dd = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
        if (dd < d) d = dd;
      }
      if (d > bestD) {
        bestD = d;
        best = p;
      }
    }
    if (!best || bestD < 64) break;
    centers.push(best.slice());
  }
  const assign = new Uint16Array(px.length);
  for (let iter = 0; iter < 10; iter++) {
    const sums = centers.map(() => [0, 0, 0, 0]);
    for (let i = 0; i < px.length; i++) {
      const p = px[i];
      let bi = 0;
      let bd = Infinity;
      for (let c = 0; c < centers.length; c++) {
        const cc = centers[c];
        const d = (p[0] - cc[0]) ** 2 + (p[1] - cc[1]) ** 2 + (p[2] - cc[2]) ** 2;
        if (d < bd) {
          bd = d;
          bi = c;
        }
      }
      assign[i] = bi;
      const s = sums[bi];
      s[0] += p[0];
      s[1] += p[1];
      s[2] += p[2];
      s[3]++;
    }
    sums.forEach((s, c) => {
      if (s[3]) centers[c] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]];
    });
  }
  const counts = centers.map(() => 0);
  for (let i = 0; i < px.length; i++) counts[assign[i]]++;
  return centers
    .map((c, i) => {
      const [r, g, b] = c.map((v) => Math.round(v));
      return { r, g, b, hex: toHex(r, g, b), share: counts[i] / px.length };
    })
    .filter((c) => c.share > 0.004)
    .sort((a, b) => b.share - a.share);
}

export function ImageColorPicker() {
  const [file, setFile] = useState(null);
  const [palette, setPalette] = useState([]);
  const [count, setCount] = useState(8);
  const [hover, setHover] = useState(null);
  const [picked, setPicked] = useState([]);
  const [error, setError] = useState("");
  const canvasRef = useRef(null);
  const dataRef = useRef(null);

  const analyse = (k = count) => {
    const d = dataRef.current;
    if (!d) return;
    setPalette(extractPalette(d.small, k));
  };

  const onFile = async (f) => {
    setError("");
    if (!isImageFile(f)) {
      setError("Please choose an image file.");
      return;
    }
    const url = URL.createObjectURL(f);
    try {
      const img = await loadImage(url);
      const w = img.naturalWidth || 800;
      const h = img.naturalHeight || 600;
      const s = Math.min(1, 1000 / Math.max(w, h));
      const canvas = canvasRef.current;
      canvas.width = Math.round(w * s);
      canvas.height = Math.round(h * s);
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const ss = Math.min(1, 160 / Math.max(w, h));
      const sc = document.createElement("canvas");
      sc.width = Math.max(1, Math.round(w * ss));
      sc.height = Math.max(1, Math.round(h * ss));
      sc.getContext("2d").drawImage(img, 0, 0, sc.width, sc.height);
      dataRef.current = { small: sc.getContext("2d").getImageData(0, 0, sc.width, sc.height).data };
      setFile(f);
      setPicked([]);
      analyse(count);
    } catch (e) {
      setError(e.message);
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const readAt = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
    if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return null;
    const [r, g, b] = canvas.getContext("2d", { willReadFrequently: true }).getImageData(x, y, 1, 1).data;
    return { r, g, b, hex: toHex(r, g, b) };
  };

  const cssVars = palette.map((c, i) => `  --color-${i + 1}: ${c.hex};`).join("\n");
  const css = palette.length ? `:root {\n${cssVars}\n}` : "";
  const current = hover || picked[0] || null;

  return (
    <div className="tk-stack">
      <SplitStudio>
        <StudioPane
          title="Image"
          meta={file ? `${file.name} · click to pick` : ""}
          actions={
            file ? (
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  setFile(null);
                  setPalette([]);
                  setPicked([]);
                  dataRef.current = null;
                }}
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            ) : (
              <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={async () => onFile(await makeSampleImage("sample_scene.png"))}>
                <Sparkles size={13} />
                <span>Try sample</span>
              </button>
            )
          }
        >
          <canvas
            ref={canvasRef}
            className="tk-pick-canvas"
            style={{ display: file ? "block" : "none" }}
            onMouseMove={(e) => setHover(readAt(e))}
            onMouseLeave={() => setHover(null)}
            onClick={(e) => {
              const c = readAt(e);
              if (c) setPicked((p) => [c, ...p.filter((x) => x.hex !== c.hex)].slice(0, 12));
            }}
          />
          {!file ? (
            <div style={{ width: "100%" }}>
              <UploadDropzone accept="image/*,.svg" onFilesSelected={(f) => onFile(Array.isArray(f) ? f[0] : f)} title="Drop an image to get its colors" hint="Photos, screenshots, logos." />
              <ErrorNote>{error}</ErrorNote>
            </div>
          ) : null}
        </StudioPane>

        <StudioPane
          title="Main colors"
          meta={palette.length ? `${palette.length} colors` : ""}
          bodyMode={palette.length > 0}
          actions={palette.length ? <CopyButton text={css} label="Copy CSS" /> : null}
        >
          {palette.length ? (
            <>
              <div className="tk-palette-bar">
                {palette.map((c) => (
                  <span key={c.hex} style={{ background: c.hex, flexGrow: Math.max(c.share, 0.03) }} title={`${c.hex} · ${Math.round(c.share * 100)}%`} />
                ))}
              </div>
              <div className="tk-swatch-list">
                {palette.map((c) => (
                  <div key={c.hex} className="tk-swatch-row">
                    <span className="tk-swatch" style={{ background: c.hex, color: textOn(c.r, c.g, c.b) }}>
                      {Math.round(c.share * 100)}%
                    </span>
                    <div className="tk-swatch-meta">
                      <strong className="mono">{c.hex}</strong>
                      <span className="mono">
                        rgb({c.r}, {c.g}, {c.b})
                      </span>
                    </div>
                    <CopyButton text={c.hex} label="" className="ilc-icon-btn tk-icon-sm" />
                  </div>
                ))}
              </div>
              <Field label="Number of colors" value={count}>
                <input
                  type="range"
                  min="3"
                  max="12"
                  value={count}
                  onChange={(e) => {
                    const k = Number(e.target.value);
                    setCount(k);
                    analyse(k);
                  }}
                />
              </Field>
            </>
          ) : (
            <EmptyPreviewStage icon={<Pipette size={20} />} title="Palette appears here" hint="Upload an image to see its main colors. Click the image to pick exact colors." />
          )}
        </StudioPane>
      </SplitStudio>

      {file ? (
        <div className="tk-subcard">
          <div className="tk-subcard-head">
            <Pipette size={15} /> Picked colors
            <span className="tk-muted" style={{ fontWeight: 500 }}>
              Move over the image and click to save a color.
            </span>
          </div>
          <div className="tk-picked">
            {current ? (
              <div className="tk-picked-main">
                <span className="tk-swatch is-big" style={{ background: current.hex }} />
                <div className="tk-swatch-meta">
                  <strong className="mono">{current.hex}</strong>
                  <span className="mono">
                    rgb({current.r}, {current.g}, {current.b})
                  </span>
                  <span className="mono">{toHsl(current.r, current.g, current.b)}</span>
                </div>
                <CopyButton text={current.hex} label="Copy HEX" />
              </div>
            ) : (
              <span className="tk-muted">No color picked yet.</span>
            )}
            <div className="tk-picked-history">
              {picked.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  className="tk-chip-swatch"
                  style={{ background: c.hex, color: textOn(c.r, c.g, c.b) }}
                  title={`Copy ${c.hex}`}
                  onClick={() => navigator.clipboard?.writeText(c.hex)}
                >
                  {c.hex}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
