"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Download,
  Trash2,
  RefreshCw,
  Scissors,
  RotateCw,
  Type,
  Sparkles,
  Copy,
  Check,
  Plus,
  Paintbrush,
  Eraser,
  Wand2,
  Undo2,
  Image as ImageIcon,
  Code2,
} from "lucide-react";
import UploadDropzone from "../components/UploadDropzone";
import { SplitStudio, StudioPane, EmptyPreviewStage } from "../components/SplitStudio";
import { formatBytes } from "../lib/quickDropDetect";

function getSafeFormat(mime) {
  if (mime === "image/jpeg") return { mime: "image/jpeg", ext: "jpg" };
  if (mime === "image/webp") return { mime: "image/webp", ext: "webp" };
  return { mime: "image/png", ext: "png" };
}

function loadImg(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image."));
    img.src = url;
  });
}

function canvasToBlob(canvas, mime = "image/png", quality = 0.92) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

function triggerDownload(url, filename) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
}

async function downloadAllAsZip(outputs, zipName = "iloveconvert_images.zip") {
  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();
  for (const item of outputs) {
    zip.file(item.outName, item.blob);
  }
  const zipBlob = await zip.generateAsync({ type: "blob" });
  const zipUrl = URL.createObjectURL(zipBlob);
  triggerDownload(zipUrl, zipName);
  setTimeout(() => URL.revokeObjectURL(zipUrl), 2000);
}

async function createSampleImageFile() {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 560;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 900, 560);
  grad.addColorStop(0, "#5B4EE8");
  grad.addColorStop(1, "#0F766E");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 560);

  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.beginPath();
  ctx.arc(710, 140, 160, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 46px Arial, sans-serif";
  ctx.fillText("ILoveConvert Sample", 76, 250);
  ctx.font = "500 24px Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.fillText("900 × 560 · Browser Studio Test Asset", 76, 302);

  const blob = await canvasToBlob(canvas, "image/png", 0.95);
  return new File([blob], "sample_studio_card.png", { type: "image/png" });
}

async function createSampleCutoutFile() {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 460;
  const ctx = c.getContext("2d");
  // Subtle neutral gray studio wall
  ctx.fillStyle = "#B6B6B8";
  ctx.fillRect(0, 0, 640, 460);
  // Warm beige shoulders touching bottom edge (like portrait busts)
  ctx.fillStyle = "#A99B84";
  ctx.beginPath();
  ctx.roundRect(150, 295, 340, 165, 58);
  ctx.fill();
  // Head & dark hair
  ctx.fillStyle = "#8B6249";
  ctx.beginPath();
  ctx.arc(320, 190, 82, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#18181B";
  ctx.beginPath();
  ctx.arc(320, 174, 86, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  const blob = await canvasToBlob(c, "image/png");
  return new File([blob], "portrait_backdrop.png", { type: "image/png" });
}

/**
 * Chroma-aware edge-connected background remover:
 * - Samples upper & corner perimeter (avoids sampling bottom-center where subjects/shirts rest)
 * - Uses luminance + opponent-chroma distance so neutral studio walls do NOT leak into beige shirts or skin highlights
 * - Checks neighbor-to-neighbor gradient barrier so edges stop crisply
 * - Returns { alpha: Uint8Array } leaving original RGB pixels untouched for lossless Manual Fill restoration
 */
function smartRemoveBackgroundPixels(imgData, manualSeed = null, sensitivity = 32) {
  const { width: w, height: h, data } = imgData;
  const total = w * h;
  const visited = new Uint8Array(total);
  const removed = new Uint8Array(total);

  const rSamples = [];
  const gSamples = [];
  const bSamples = [];
  const stepX = Math.max(1, Math.floor(w / 40));
  const stepY = Math.max(1, Math.floor(h / 40));

  // Sample top border + upper 70% of left/right borders + bottom outer corners
  for (let x = 0; x < w; x += stepX) {
    const i = x * 4;
    if (data[i + 3] > 20) {
      rSamples.push(data[i]);
      gSamples.push(data[i + 1]);
      bSamples.push(data[i + 2]);
    }
    if (x < w * 0.1 || x > w * 0.9) {
      const bi = ((h - 1) * w + x) * 4;
      if (data[bi + 3] > 20) {
        rSamples.push(data[bi]);
        gSamples.push(data[bi + 1]);
        bSamples.push(data[bi + 2]);
      }
    }
  }
  const sideMaxY = Math.floor(h * 0.72);
  for (let y = 0; y < sideMaxY; y += stepY) {
    for (const x of [0, w - 1]) {
      const i = (y * w + x) * 4;
      if (data[i + 3] > 20) {
        rSamples.push(data[i]);
        gSamples.push(data[i + 1]);
        bSamples.push(data[i + 2]);
      }
    }
  }

  rSamples.sort((a, b) => a - b);
  gSamples.sort((a, b) => a - b);
  bSamples.sort((a, b) => a - b);
  const mid = Math.floor(rSamples.length / 2);
  const bgR = rSamples[mid] ?? 255;
  const bgG = gSamples[mid] ?? 255;
  const bgB = bSamples[mid] ?? 255;

  const colorDist = (idx, tr, tg, tb) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const dL = 0.299 * (r - tr) + 0.587 * (g - tg) + 0.114 * (b - tb);
    const dRG = (r - g) - (tr - tg);
    const dYB = (r + g) * 0.5 - b - ((tr + tg) * 0.5 - tb);
    return Math.sqrt(dL * dL + 2.4 * dRG * dRG + 2.4 * dYB * dYB);
  };

  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const pushSeed = (x, y, tr, tg, tb, maxD) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (visited[idx]) return;
    if (data[idx * 4 + 3] === 0 || colorDist(idx, tr, tg, tb) <= maxD) {
      visited[idx] = 1;
      removed[idx] = 1;
      queue[tail++] = idx;
    }
  };

  if (manualSeed) {
    pushSeed(manualSeed.x, manualSeed.y, manualSeed.r, manualSeed.g, manualSeed.b, sensitivity);
  } else {
    // Seed top, left, right, and tighter outer bottom perimeter
    for (let x = 0; x < w; x++) {
      pushSeed(x, 0, bgR, bgG, bgB, sensitivity * 0.92);
      if (x < w * 0.14 || x > w * 0.86) {
        pushSeed(x, h - 1, bgR, bgG, bgB, sensitivity * 0.78);
      }
    }
    for (let y = 0; y < h; y++) {
      pushSeed(0, y, bgR, bgG, bgB, sensitivity * 0.92);
      pushSeed(w - 1, y, bgR, bgG, bgB, sensitivity * 0.92);
    }
  }

  const maxStepDelta = Math.max(12, Math.round(sensitivity * 0.52));
  const targetR = manualSeed ? manualSeed.r : bgR;
  const targetG = manualSeed ? manualSeed.g : bgG;
  const targetB = manualSeed ? manualSeed.b : bgB;

  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % w;
    const cy = (cur - cx) / w;
    const cp = cur * 4;
    const cr = data[cp];
    const cg = data[cp + 1];
    const cb = data[cp + 2];

    const neighbors = [
      cx > 0 ? cur - 1 : -1,
      cx < w - 1 ? cur + 1 : -1,
      cy > 0 ? cur - w : -1,
      cy < h - 1 ? cur + w : -1,
    ];

    for (let n = 0; n < 4; n++) {
      const ni = neighbors[n];
      if (ni < 0 || visited[ni]) continue;
      const np = ni * 4;
      if (data[np + 3] === 0) {
        visited[ni] = 1;
        removed[ni] = 1;
        queue[tail++] = ni;
        continue;
      }

      const dTarget = colorDist(ni, targetR, targetG, targetB);
      const dStep = colorDist(ni, cr, cg, cb);

      if (dTarget <= sensitivity && dStep <= maxStepDelta) {
        visited[ni] = 1;
        removed[ni] = 1;
        queue[tail++] = ni;
      }
    }
  }

  const alpha = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    alpha[i] = removed[i] ? 0 : data[i * 4 + 3];
    if (removed[i]) data[i * 4 + 3] = 0;
  }

  // Soft 1px anti-halo edge feathering
  const featherBand = 16;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (removed[i]) continue;
      if (removed[i - 1] || removed[i + 1] || removed[i - w] || removed[i + w]) {
        const dist = colorDist(i, targetR, targetG, targetB);
        if (dist < sensitivity + featherBand) {
          const ratio = Math.max(
            0.18,
            Math.min(1, (dist - sensitivity * 0.72) / (sensitivity * 0.28 + featherBand))
          );
          const p = i * 4;
          const nextA = Math.round(data[p + 3] * ratio);
          data[p + 3] = nextA;
          alpha[i] = nextA;
        }
      }
    }
  }

  return alpha;
}

function useImageQueue() {
  const [items, setItems] = useState([]);

  const addFiles = (files) => {
    const valid = Array.from(files || []).filter(
      (f) => f.type?.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(f.name)
    );
    const next = valid.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    if (next.length) setItems((prev) => [...prev, ...next]);
    return next;
  };

  const removeAt = (idx) => {
    setItems((prev) => {
      const target = prev[idx];
      if (target?.url) URL.revokeObjectURL(target.url);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const clearAll = () => {
    items.forEach((it) => it.url && URL.revokeObjectURL(it.url));
    setItems([]);
  };

  return { items, setItems, addFiles, removeAt, clearAll };
}

function LeftImagePane({
  items,
  activeIdx = 0,
  onSelectIndex,
  onAddFiles,
  onRemoveAt,
  onClearAll,
  onLoadSample,
  accept = "image/*",
  multiple = true,
  title = "Uploaded Image",
  dropTitle = "Drop image(s) here or click to browse",
  dropHint = "Supports JPG, PNG, WEBP · Multi-select enabled",
  stageOverride = null,
  footer = null,
}) {
  const extraInputRef = useRef(null);
  const activeItem = items[activeIdx] || items[0] || null;

  return (
    <StudioPane
      title={items.length > 1 ? `${title} (${items.length})` : title}
      meta={
        items.length === 1 && activeItem
          ? formatBytes(activeItem.file.size)
          : items.length > 1
          ? `${items.length} files queued`
          : ""
      }
      bodyMode={items.length > 1 && !stageOverride}
      actions={
        items.length > 0 ? (
          <>
            {multiple && (
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => extraInputRef.current?.click()}
              >
                <Plus size={13} />
                <span>Add</span>
              </button>
            )}
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={onClearAll}
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
            <input
              ref={extraInputRef}
              type="file"
              accept={accept}
              multiple={multiple}
              className="ilc-sr-only"
              onChange={(e) => {
                if (e.target.files?.length) onAddFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </>
        ) : onLoadSample ? (
          <button
            type="button"
            className="ilc-btn ilc-btn-secondary ilc-btn-sm"
            onClick={onLoadSample}
          >
            <Sparkles size={13} />
            <span>Try Sample</span>
          </button>
        ) : null
      }
      footer={footer}
    >
      {items.length === 0 ? (
        <UploadDropzone
          onFilesSelected={(selected) => onAddFiles(Array.isArray(selected) ? selected : [selected])}
          accept={accept}
          multiple={multiple}
          title={dropTitle}
          hint={dropHint}
        />
      ) : stageOverride ? (
        stageOverride
      ) : items.length === 1 ? (
        <img src={activeItem.url} alt={activeItem.file.name} />
      ) : (
        <div className="ilc-queue-list">
          {items.map((item, idx) => (
            <div
              key={`${item.file.name}-${idx}`}
              className={`ilc-queue-row ${activeIdx === idx ? "is-selected" : ""}`}
              style={{ cursor: onSelectIndex ? "pointer" : "default" }}
              onClick={() => onSelectIndex && onSelectIndex(idx)}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", minWidth: 0, flex: 1 }}>
                <img src={item.url} alt={item.file.name} className="ilc-queue-thumb" />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="ilc-preview-name">{item.file.name}</div>
                  <div className="ilc-preview-meta">{formatBytes(item.file.size)}</div>
                </div>
              </div>
              <button
                type="button"
                className="ilc-icon-btn ilc-btn-danger-ghost"
                style={{ width: 28, height: 28, flexShrink: 0 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveAt(idx);
                }}
                aria-label="Remove image"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </StudioPane>
  );
}

function RightImagePreviewPane({
  outputs,
  checkerboard = false,
  processing = false,
  zipName = "iloveconvert_batch.zip",
  emptyTitle = "Preview appears here",
  emptyHint = "Upload image(s) on the left to inspect your converted preview and download.",
}) {
  const single = outputs.length === 1 ? outputs[0] : null;
  const savedPct =
    single && single.origSize > 0
      ? Math.round(((single.origSize - single.outSize) / single.origSize) * 100)
      : 0;

  return (
    <StudioPane
      title={outputs.length > 1 ? "Batch Previews" : "Preview Result"}
      meta={
        single
          ? `${single.width}×${single.height}px · ${formatBytes(single.outSize)}${
              savedPct > 0 ? ` (-${savedPct}%)` : ""
            }`
          : outputs.length > 1
          ? `${outputs.length} files ready`
          : ""
      }
      bodyMode={outputs.length > 1}
      stageClassName={outputs.length === 1 && checkerboard ? "ilc-checkerboard" : ""}
      actions={
        single ? (
          <button
            type="button"
            className="ilc-btn ilc-btn-primary ilc-btn-sm"
            onClick={() => triggerDownload(single.url, single.outName)}
          >
            <Download size={14} />
            <span>Download</span>
          </button>
        ) : outputs.length > 1 ? (
          <button
            type="button"
            className="ilc-btn ilc-btn-primary ilc-btn-sm"
            onClick={() => downloadAllAsZip(outputs, zipName)}
          >
            <Download size={14} />
            <span>Download ZIP</span>
          </button>
        ) : null
      }
    >
      {processing && outputs.length === 0 ? (
        <span style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
          Rendering preview...
        </span>
      ) : single ? (
        <img src={single.url} alt={single.outName} />
      ) : outputs.length > 1 ? (
        <div className="ilc-preview-grid" style={{ marginTop: 0 }}>
          {outputs.map((out, idx) => {
            const pct =
              out.origSize > 0 ? Math.round(((out.origSize - out.outSize) / out.origSize) * 100) : 0;
            return (
              <div key={`${out.outName}-${idx}`} className="ilc-preview-item">
                <div className={`ilc-preview-stage ${checkerboard ? "ilc-checkerboard" : ""}`}>
                  <img src={out.url} alt={out.outName} />
                </div>
                <div className="ilc-preview-foot">
                  <div className="ilc-preview-name" title={out.outName}>
                    {out.outName}
                  </div>
                  <div className="ilc-preview-meta">
                    {out.width}&times;{out.height}px &middot; <strong>{formatBytes(out.outSize)}</strong>
                    {pct > 0 ? ` (-${pct}%)` : ""}
                  </div>
                  <button
                    type="button"
                    className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                    style={{ width: "100%" }}
                    onClick={() => triggerDownload(out.url, out.outName)}
                  >
                    <Download size={13} />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyPreviewStage icon={<ImageIcon size={20} />} title={emptyTitle} hint={emptyHint} />
      )}
    </StudioPane>
  );
}

// 1, 2, 3. Batch Format Converters (JPG->PNG, PNG->JPG, WEBP->PNG)
function BatchRasterToFormat({
  targetMime = "image/png",
  targetExt = "png",
  zipName = "iloveconvert_png.zip",
  dropTitle = "Drop one or multiple images to convert",
  defaultQuality = 0.92,
  showQuality = false,
  showMatte = false,
}) {
  const { items, addFiles, removeAt, clearAll } = useImageQueue();
  const [quality, setQuality] = useState(defaultQuality);
  const [matte, setMatte] = useState("#FFFFFF");
  const [processing, setProcessing] = useState(false);
  const [outputs, setOutputs] = useState([]);

  const convertAll = async (sourceItems = items, q = quality, bg = matte) => {
    if (!sourceItems.length) {
      setOutputs([]);
      return;
    }
    setProcessing(true);
    try {
      const res = [];
      for (const it of sourceItems) {
        const img = await loadImg(it.url);
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        if (showMatte) {
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        const blob = await canvasToBlob(canvas, targetMime, q);
        if (blob) {
          res.push({
            blob,
            url: URL.createObjectURL(blob),
            outName: `${it.file.name.replace(/\.[^/.]+$/, "")}.${targetExt}`,
            width: canvas.width,
            height: canvas.height,
            origSize: it.file.size,
            outSize: blob.size,
          });
        }
      }
      setOutputs((prev) => {
        prev.forEach((o) => URL.revokeObjectURL(o.url));
        return res;
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleAdd = async (files) => {
    const added = addFiles(files);
    await convertAll([...items, ...added], quality, matte);
  };

  const controlsFooter =
    items.length > 0 && (showQuality || showMatte) ? (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem", alignItems: "flex-end" }}>
        {showQuality && (
          <div style={{ flex: "1 1 180px" }}>
            <label style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", fontWeight: 600, marginBottom: "0.25rem" }}>
              <span>Quality</span>
              <span>{Math.round(quality * 100)}%</span>
            </label>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={quality}
              onChange={(e) => {
                const q = parseFloat(e.target.value);
                setQuality(q);
                convertAll(items, q, matte);
              }}
              style={{ width: "100%" }}
            />
          </div>
        )}
        {showMatte && (
          <div>
            <label style={{ fontSize: "0.8rem", fontWeight: 600, display: "block", marginBottom: "0.25rem" }}>
              Matte Fill
            </label>
            <input
              type="color"
              value={matte}
              onChange={(e) => {
                setMatte(e.target.value);
                convertAll(items, quality, e.target.value);
              }}
              style={{ width: 50, height: 34, padding: 2, borderRadius: "var(--radius-xs)", border: "1px solid var(--border)" }}
            />
          </div>
        )}
      </div>
    ) : null;

  return (
    <SplitStudio>
      <LeftImagePane
        items={items}
        onAddFiles={handleAdd}
        onRemoveAt={(idx) => {
          const remaining = items.filter((_, i) => i !== idx);
          removeAt(idx);
          convertAll(remaining, quality, matte);
        }}
        onClearAll={() => {
          clearAll();
          setOutputs([]);
        }}
        onLoadSample={async () => handleAdd([await createSampleImageFile()])}
        dropTitle={dropTitle}
        footer={controlsFooter}
      />
      <RightImagePreviewPane
        outputs={outputs}
        checkerboard={targetMime === "image/png"}
        processing={processing}
        zipName={zipName}
        emptyTitle="Converted preview appears here"
        emptyHint={`Upload image(s) on the left to inspect and download ${targetExt.toUpperCase()} results.`}
      />
    </SplitStudio>
  );
}

export function JpgToPng() {
  return (
    <BatchRasterToFormat
      targetMime="image/png"
      targetExt="png"
      zipName="iloveconvert_png_batch.zip"
      dropTitle="Drop JPG image(s) to convert cleanly to PNG"
    />
  );
}

export function PngToJpg() {
  return (
    <BatchRasterToFormat
      targetMime="image/jpeg"
      targetExt="jpg"
      zipName="iloveconvert_jpg_batch.zip"
      showQuality
      showMatte
      defaultQuality={0.9}
      dropTitle="Drop PNG image(s) to convert to JPG"
    />
  );
}

export function WebpToPng() {
  return (
    <BatchRasterToFormat
      targetMime="image/png"
      targetExt="png"
      zipName="iloveconvert_webp_to_png.zip"
      dropTitle="Drop WEBP image(s) to convert to PNG"
    />
  );
}

// 4. Image Compressor
export function ImageCompressor() {
  const { items, addFiles, removeAt, clearAll } = useImageQueue();
  const [quality, setQuality] = useState(0.75);
  const [format, setFormat] = useState("image/jpeg");
  const [compressing, setCompressing] = useState(false);
  const [outputs, setOutputs] = useState([]);

  const compressBatch = async (sourceItems = items, q = quality, targetFmt = format) => {
    if (!sourceItems.length) {
      setOutputs([]);
      return;
    }
    setCompressing(true);
    try {
      const res = [];
      for (const it of sourceItems) {
        const img = await loadImg(it.url);
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        const chosen =
          targetFmt === "auto"
            ? it.file.type === "image/webp"
              ? "image/webp"
              : "image/jpeg"
            : targetFmt;
        if (chosen === "image/jpeg") {
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        const blob = await canvasToBlob(canvas, chosen, q);
        if (blob) {
          const { ext } = getSafeFormat(chosen);
          res.push({
            blob,
            url: URL.createObjectURL(blob),
            outName: `compressed_${it.file.name.replace(/\.[^/.]+$/, "")}.${ext}`,
            width: canvas.width,
            height: canvas.height,
            origSize: it.file.size,
            outSize: blob.size,
          });
        }
      }
      setOutputs((prev) => {
        prev.forEach((o) => URL.revokeObjectURL(o.url));
        return res;
      });
    } finally {
      setCompressing(false);
    }
  };

  const controlsFooter =
    items.length > 0 ? (
      <div className="ilc-form-grid-2" style={{ alignItems: "end" }}>
        <div>
          <label style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", fontWeight: 600, marginBottom: "0.25rem" }}>
            <span>Quality</span>
            <span>{Math.round(quality * 100)}%</span>
          </label>
          <input
            type="range"
            min="0.1"
            max="0.95"
            step="0.05"
            value={quality}
            onChange={(e) => {
              const q = parseFloat(e.target.value);
              setQuality(q);
              compressBatch(items, q, format);
            }}
            style={{ width: "100%" }}
          />
        </div>
        <div>
          <label style={{ fontSize: "0.8rem", fontWeight: 600, display: "block", marginBottom: "0.25rem" }}>
            Output Codec
          </label>
          <select
            value={format}
            onChange={(e) => {
              const nextFmt = e.target.value;
              setFormat(nextFmt);
              compressBatch(items, quality, nextFmt);
            }}
            className="ilc-select"
            style={{ width: "100%", height: "36px", padding: "0 0.55rem", fontSize: "0.84rem" }}
          >
            <option value="image/jpeg">JPEG</option>
            <option value="image/webp">WEBP (Smallest)</option>
            <option value="auto">Match source</option>
          </select>
        </div>
      </div>
    ) : null;

  return (
    <SplitStudio>
      <LeftImagePane
        items={items}
        onAddFiles={async (files) => {
          const added = addFiles(files);
          await compressBatch([...items, ...added], quality, format);
        }}
        onRemoveAt={(idx) => {
          const next = items.filter((_, i) => i !== idx);
          removeAt(idx);
          compressBatch(next, quality, format);
        }}
        onClearAll={() => {
          clearAll();
          setOutputs([]);
        }}
        onLoadSample={async () => {
          const added = addFiles([await createSampleImageFile()]);
          await compressBatch([...items, ...added], quality, format);
        }}
        dropTitle="Drop image(s) here to compress locally"
        footer={controlsFooter}
      />
      <RightImagePreviewPane
        outputs={outputs}
        processing={compressing}
        zipName="iloveconvert_compressed.zip"
        emptyTitle="Compressed preview appears here"
        emptyHint="Upload JPG, PNG, or WEBP files on the left to compare file savings before downloading."
      />
    </SplitStudio>
  );
}

// 5. Image Resizer
export function ImageResizer() {
  const { items, addFiles, removeAt, clearAll } = useImageQueue();
  const [mode, setMode] = useState("pixels");
  const [scalePct, setScalePct] = useState(50);
  const [dimensions, setDimensions] = useState({
    width: 800,
    height: 600,
    originalWidth: 800,
    originalHeight: 600,
  });
  const [lockRatio, setLockRatio] = useState(true);
  const [resizing, setResizing] = useState(false);
  const [outputs, setOutputs] = useState([]);

  const runResize = async (sourceItems = items, targetMode = mode, dims = dimensions, pct = scalePct) => {
    if (!sourceItems.length) {
      setOutputs([]);
      return;
    }
    setResizing(true);
    try {
      const res = [];
      for (const it of sourceItems) {
        const img = await loadImg(it.url);
        let w = Math.max(1, dims.width);
        let h = Math.max(1, dims.height);
        if (targetMode === "percent") {
          w = Math.max(1, Math.round((img.naturalWidth * pct) / 100));
          h = Math.max(1, Math.round((img.naturalHeight * pct) / 100));
        } else if (sourceItems.length > 1 && lockRatio) {
          h = Math.max(1, Math.round((w * img.naturalHeight) / img.naturalWidth));
        }

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);

        const { mime, ext } = getSafeFormat(it.file.type);
        const blob = await canvasToBlob(canvas, mime, 0.92);
        if (blob) {
          res.push({
            blob,
            url: URL.createObjectURL(blob),
            outName: `resized_${it.file.name.replace(/\.[^/.]+$/, "")}.${ext}`,
            width: w,
            height: h,
            origSize: it.file.size,
            outSize: blob.size,
          });
        }
      }
      setOutputs((prev) => {
        prev.forEach((o) => URL.revokeObjectURL(o.url));
        return res;
      });
    } finally {
      setResizing(false);
    }
  };

  const handleAdd = async (files) => {
    const added = addFiles(files);
    const merged = [...items, ...added];
    let nextDims = dimensions;
    if (items.length === 0 && added[0]) {
      const firstImg = await loadImg(added[0].url);
      nextDims = {
        width: firstImg.naturalWidth,
        height: firstImg.naturalHeight,
        originalWidth: firstImg.naturalWidth,
        originalHeight: firstImg.naturalHeight,
      };
      setDimensions(nextDims);
    }
    await runResize(merged, mode, nextDims, scalePct);
  };

  const handleDimensionChange = (e) => {
    const { name, value } = e.target;
    const val = Math.max(1, parseInt(value, 10) || 1);
    let nextDims = { ...dimensions, [name]: val };
    if (lockRatio && dimensions.originalHeight > 0) {
      const ratio = dimensions.originalWidth / dimensions.originalHeight;
      if (name === "width") {
        nextDims = { ...dimensions, width: val, height: Math.max(1, Math.round(val / ratio)) };
      } else {
        nextDims = { ...dimensions, height: val, width: Math.max(1, Math.round(val * ratio)) };
      }
    }
    setDimensions(nextDims);
    runResize(items, mode, nextDims, scalePct);
  };

  const controlsFooter =
    items.length > 0 ? (
      <div>
        <div style={{ display: "flex", gap: "0.4rem", marginBottom: "0.65rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className={`ilc-btn ilc-btn-sm ${mode === "pixels" ? "ilc-btn-primary" : "ilc-btn-secondary"}`}
            onClick={() => {
              setMode("pixels");
              runResize(items, "pixels", dimensions, scalePct);
            }}
          >
            Dimensions (px)
          </button>
          <button
            type="button"
            className={`ilc-btn ilc-btn-sm ${mode === "percent" ? "ilc-btn-primary" : "ilc-btn-secondary"}`}
            onClick={() => {
              setMode("percent");
              runResize(items, "percent", dimensions, scalePct);
            }}
          >
            Scale (%)
          </button>
        </div>

        {mode === "pixels" ? (
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "flex-end" }}>
            <div style={{ flex: "1 1 90px" }}>
              <label style={{ fontSize: "0.75rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>
                Width
              </label>
              <input
                type="number"
                name="width"
                value={dimensions.width}
                onChange={handleDimensionChange}
                className="ilc-input"
                style={{ width: "100%", padding: "0.42rem 0.55rem" }}
              />
            </div>
            <div style={{ flex: "1 1 90px" }}>
              <label style={{ fontSize: "0.75rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>
                Height
              </label>
              <input
                type="number"
                name="height"
                value={dimensions.height}
                onChange={handleDimensionChange}
                className="ilc-input"
                style={{ width: "100%", padding: "0.42rem 0.55rem" }}
              />
            </div>
            <label style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontSize: "0.82rem", paddingBottom: "0.42rem" }}>
              <input type="checkbox" checked={lockRatio} onChange={(e) => setLockRatio(e.target.checked)} />
              <span>Lock Ratio</span>
            </label>
          </div>
        ) : (
          <div>
            <label style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", fontWeight: 600, marginBottom: "0.25rem" }}>
              <span>Scale Percentage</span>
              <span>{scalePct}%</span>
            </label>
            <input
              type="range"
              min="10"
              max="200"
              step="5"
              value={scalePct}
              onChange={(e) => {
                const p = parseInt(e.target.value, 10);
                setScalePct(p);
                runResize(items, "percent", dimensions, p);
              }}
              style={{ width: "100%" }}
            />
          </div>
        )}
      </div>
    ) : null;

  return (
    <SplitStudio>
      <LeftImagePane
        items={items}
        onAddFiles={handleAdd}
        onRemoveAt={(idx) => {
          const next = items.filter((_, i) => i !== idx);
          removeAt(idx);
          runResize(next);
        }}
        onClearAll={() => {
          clearAll();
          setOutputs([]);
        }}
        onLoadSample={async () => handleAdd([await createSampleImageFile()])}
        dropTitle="Drop image(s) to resize width & height"
        footer={controlsFooter}
      />
      <RightImagePreviewPane
        outputs={outputs}
        processing={resizing}
        zipName="iloveconvert_resized.zip"
        emptyTitle="Resized preview appears here"
        emptyHint="Upload image(s) on the left and adjust dimensions or percentage to preview."
      />
    </SplitStudio>
  );
}

// 6. Crop Image
export function CropImage() {
  const { items, addFiles, removeAt, clearAll } = useImageQueue();
  const [activeIdx, setActiveIdx] = useState(0);
  const [crop, setCrop] = useState({ x: 10, y: 10, w: 80, h: 80 });
  const [output, setOutput] = useState(null);
  const [cropping, setCropping] = useState(false);

  const activeItem = items[activeIdx] || null;

  const renderCropPreview = async (item = activeItem, box = crop) => {
    if (!item) return;
    setCropping(true);
    try {
      const img = await loadImg(item.url);
      const px = Math.round((box.x / 100) * img.naturalWidth);
      const py = Math.round((box.y / 100) * img.naturalHeight);
      const pw = Math.max(1, Math.round((box.w / 100) * img.naturalWidth));
      const ph = Math.max(1, Math.round((box.h / 100) * img.naturalHeight));

      const canvas = document.createElement("canvas");
      canvas.width = pw;
      canvas.height = ph;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, px, py, pw, ph, 0, 0, pw, ph);

      const { mime, ext } = getSafeFormat(item.file.type);
      const blob = await canvasToBlob(canvas, mime, 0.94);
      if (blob) {
        setOutput((prev) => {
          if (prev?.url) URL.revokeObjectURL(prev.url);
          return {
            blob,
            url: URL.createObjectURL(blob),
            outName: `cropped_${item.file.name.replace(/\.[^/.]+$/, "")}.${ext}`,
            width: pw,
            height: ph,
            outSize: blob.size,
          };
        });
      }
    } finally {
      setCropping(false);
    }
  };

  const applyPreset = async (ratio) => {
    if (!activeItem) return;
    const img = await loadImg(activeItem.url);
    const imgRatio = img.naturalWidth / img.naturalHeight;
    let wPct = 80;
    let hPct = Math.round((wPct * imgRatio) / ratio);
    if (hPct > 90) {
      hPct = 80;
      wPct = Math.round((hPct * ratio) / imgRatio);
    }
    const nextBox = {
      x: Math.max(0, Math.round((100 - wPct) / 2)),
      y: Math.max(0, Math.round((100 - hPct) / 2)),
      w: Math.min(100, wPct),
      h: Math.min(100, hPct),
    };
    setCrop(nextBox);
    await renderCropPreview(activeItem, nextBox);
  };

  const cropStage = activeItem ? (
    <div style={{ position: "relative", display: "inline-block", overflow: "hidden", borderRadius: 6 }}>
      <img src={activeItem.url} alt={activeItem.file.name} />
      <div
        style={{
          position: "absolute",
          top: `${crop.y}%`,
          left: `${crop.x}%`,
          width: `${crop.w}%`,
          height: `${crop.h}%`,
          border: "2px dashed var(--accent)",
          boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.48)",
          pointerEvents: "none",
        }}
      />
    </div>
  ) : null;

  const cropFooter = activeItem ? (
    <div>
      {items.length > 1 && (
        <div className="ilc-thumb-strip" style={{ marginTop: 0, marginBottom: "0.65rem" }}>
          {items.map((item, idx) => (
            <button
              key={`${item.file.name}-${idx}`}
              type="button"
              className={`ilc-thumb-chip ${activeIdx === idx ? "is-selected" : ""}`}
              onClick={() => {
                setActiveIdx(idx);
                renderCropPreview(items[idx], crop);
              }}
            >
              <img src={item.url} alt={item.file.name} />
              <span className="ilc-preview-name">{item.file.name}</span>
            </button>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap", marginBottom: "0.6rem" }}>
        {[
          { label: "Reset", fn: () => { const b = { x: 10, y: 10, w: 80, h: 80 }; setCrop(b); renderCropPreview(activeItem, b); } },
          { label: "1:1", fn: () => applyPreset(1) },
          { label: "16:9", fn: () => applyPreset(16 / 9) },
          { label: "4:3", fn: () => applyPreset(4 / 3) },
          { label: "4:5", fn: () => applyPreset(4 / 5) },
        ].map((p) => (
          <button key={p.label} type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={p.fn}>
            {p.label}
          </button>
        ))}
      </div>

      <div className="ilc-form-grid-4">
        {["x", "y", "w", "h"].map((k) => (
          <div key={k}>
            <label style={{ fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", display: "block", marginBottom: "0.15rem", textAlign: "center" }}>
              {k} %
            </label>
            <input
              type="number"
              min={k === "w" || k === "h" ? 5 : 0}
              max="100"
              value={crop[k]}
              onChange={(e) => {
                const next = {
                  ...crop,
                  [k]: Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0)),
                };
                setCrop(next);
                renderCropPreview(activeItem, next);
              }}
              className="ilc-input"
              style={{ width: "100%", padding: "0.35rem", textAlign: "center", fontSize: "0.82rem" }}
            />
          </div>
        ))}
      </div>
    </div>
  ) : null;

  return (
    <SplitStudio>
      <LeftImagePane
        items={items}
        activeIdx={activeIdx}
        stageOverride={cropStage}
        title="Uploaded & Crop Frame"
        dropTitle="Drop image(s) to crop live side by side"
        onAddFiles={async (files) => {
          const added = addFiles(files);
          const merged = [...items, ...added];
          const targetIdx = items.length === 0 ? 0 : activeIdx;
          setActiveIdx(targetIdx);
          await renderCropPreview(merged[targetIdx], crop);
        }}
        onRemoveAt={(idx) => {
          removeAt(idx);
          setActiveIdx(0);
          setOutput(null);
        }}
        onClearAll={() => {
          clearAll();
          setActiveIdx(0);
          setOutput(null);
        }}
        onLoadSample={async () => {
          const added = addFiles([await createSampleImageFile()]);
          await renderCropPreview(added[0], crop);
        }}
        footer={cropFooter}
      />

      <StudioPane
        title="Cropped Preview"
        meta={output ? `${output.width}×${output.height}px · ${formatBytes(output.outSize)}` : ""}
        actions={
          output ? (
            <button
              type="button"
              className="ilc-btn ilc-btn-primary ilc-btn-sm"
              onClick={() => triggerDownload(output.url, output.outName)}
            >
              <Download size={14} />
              <span>Download</span>
            </button>
          ) : null
        }
      >
        {cropping && !output ? (
          <span style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>Updating crop...</span>
        ) : output ? (
          <img src={output.url} alt={output.outName} />
        ) : (
          <EmptyPreviewStage
            icon={<Scissors size={20} />}
            title="Cropped preview appears here"
            hint="Upload an image on the left to adjust the crop rectangle and preview live."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

// 7. Rotate & Flip Image
export function RotateImage() {
  const { items, addFiles, removeAt, clearAll } = useImageQueue();
  const [rotation, setRotation] = useState(90);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [outputs, setOutputs] = useState([]);

  const renderRotatedBatch = async (sourceItems = items, rot = rotation, fh = flipH, fv = flipV) => {
    if (!sourceItems.length) {
      setOutputs([]);
      return;
    }
    setRendering(true);
    try {
      const res = [];
      for (const it of sourceItems) {
        const img = await loadImg(it.url);
        const swap = rot === 90 || rot === 270;
        const canvas = document.createElement("canvas");
        canvas.width = swap ? img.naturalHeight : img.naturalWidth;
        canvas.height = swap ? img.naturalWidth : img.naturalHeight;
        const ctx = canvas.getContext("2d");

        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((rot * Math.PI) / 180);
        ctx.scale(fh ? -1 : 1, fv ? -1 : 1);
        ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

        const { mime, ext } = getSafeFormat(it.file.type);
        const blob = await canvasToBlob(canvas, mime, 0.94);
        if (blob) {
          res.push({
            blob,
            url: URL.createObjectURL(blob),
            outName: `rotated_${it.file.name.replace(/\.[^/.]+$/, "")}.${ext}`,
            width: canvas.width,
            height: canvas.height,
            origSize: it.file.size,
            outSize: blob.size,
          });
        }
      }
      setOutputs((prev) => {
        prev.forEach((o) => URL.revokeObjectURL(o.url));
        return res;
      });
    } finally {
      setRendering(false);
    }
  };

  const rotateFooter =
    items.length > 0 ? (
      <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
        <button
          type="button"
          className="ilc-btn ilc-btn-secondary ilc-btn-sm"
          onClick={() => {
            const nextRot = (rotation + 90) % 360;
            setRotation(nextRot);
            renderRotatedBatch(items, nextRot, flipH, flipV);
          }}
        >
          <RotateCw size={14} />
          <span>Rotate 90&deg; ({rotation}&deg;)</span>
        </button>
        <button
          type="button"
          className={`ilc-btn ilc-btn-sm ${flipH ? "ilc-btn-primary" : "ilc-btn-secondary"}`}
          onClick={() => {
            const next = !flipH;
            setFlipH(next);
            renderRotatedBatch(items, rotation, next, flipV);
          }}
        >
          Flip H
        </button>
        <button
          type="button"
          className={`ilc-btn ilc-btn-sm ${flipV ? "ilc-btn-primary" : "ilc-btn-secondary"}`}
          onClick={() => {
            const next = !flipV;
            setFlipV(next);
            renderRotatedBatch(items, rotation, flipH, next);
          }}
        >
          Flip V
        </button>
      </div>
    ) : null;

  return (
    <SplitStudio>
      <LeftImagePane
        items={items}
        onAddFiles={async (files) => {
          const added = addFiles(files);
          await renderRotatedBatch([...items, ...added], rotation, flipH, flipV);
        }}
        onRemoveAt={(idx) => {
          const next = items.filter((_, i) => i !== idx);
          removeAt(idx);
          renderRotatedBatch(next);
        }}
        onClearAll={() => {
          clearAll();
          setOutputs([]);
        }}
        onLoadSample={async () => {
          const added = addFiles([await createSampleImageFile()]);
          await renderRotatedBatch([...items, ...added], rotation, flipH, flipV);
        }}
        dropTitle="Drop image(s) to rotate 90° or flip horizontally/vertically"
        footer={rotateFooter}
      />
      <RightImagePreviewPane
        outputs={outputs}
        processing={rendering}
        zipName="iloveconvert_rotated.zip"
        emptyTitle="Rotated preview appears here"
        emptyHint="Upload image(s) on the left and tap Rotate or Flip to inspect before saving."
      />
    </SplitStudio>
  );
}

// 8. Watermark Image
export function WatermarkImage() {
  const { items, addFiles, removeAt, clearAll } = useImageQueue();
  const [watermarkText, setWatermarkText] = useState("ILoveConvert");
  const [opacity, setOpacity] = useState(0.5);
  const [color, setColor] = useState("#FFFFFF");
  const [position, setPosition] = useState("bottomRight");
  const [processing, setProcessing] = useState(false);
  const [outputs, setOutputs] = useState([]);

  const renderWatermarked = async (
    sourceItems = items,
    text = watermarkText,
    op = opacity,
    clr = color,
    pos = position
  ) => {
    if (!sourceItems.length) {
      setOutputs([]);
      return;
    }
    setProcessing(true);
    try {
      const res = [];
      for (const it of sourceItems) {
        const img = await loadImg(it.url);
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        const fontSize = Math.max(18, Math.round(canvas.width / 18));
        ctx.font = `bold ${fontSize}px Arial, sans-serif`;
        ctx.globalAlpha = op;
        ctx.fillStyle = clr;
        ctx.textBaseline = "middle";

        const pad = Math.round(fontSize * 0.9);
        let x = canvas.width / 2;
        let y = canvas.height / 2;
        ctx.textAlign = "center";

        if (pos === "topLeft") {
          x = pad;
          y = pad + fontSize / 2;
          ctx.textAlign = "left";
        } else if (pos === "topRight") {
          x = canvas.width - pad;
          y = pad + fontSize / 2;
          ctx.textAlign = "right";
        } else if (pos === "bottomLeft") {
          x = pad;
          y = canvas.height - pad - fontSize / 2;
          ctx.textAlign = "left";
        } else if (pos === "bottomRight") {
          x = canvas.width - pad;
          y = canvas.height - pad - fontSize / 2;
          ctx.textAlign = "right";
        }

        ctx.fillText(text, x, y);

        const { mime, ext } = getSafeFormat(it.file.type);
        const blob = await canvasToBlob(canvas, mime, 0.92);
        if (blob) {
          res.push({
            blob,
            url: URL.createObjectURL(blob),
            outName: `watermarked_${it.file.name.replace(/\.[^/.]+$/, "")}.${ext}`,
            width: canvas.width,
            height: canvas.height,
            origSize: it.file.size,
            outSize: blob.size,
          });
        }
      }
      setOutputs((prev) => {
        prev.forEach((o) => URL.revokeObjectURL(o.url));
        return res;
      });
    } finally {
      setProcessing(false);
    }
  };

  const watermarkFooter =
    items.length > 0 ? (
      <div>
        <div className="ilc-form-grid-2" style={{ marginBottom: "0.65rem" }}>
          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>
              Watermark Text
            </label>
            <input
              type="text"
              value={watermarkText}
              onChange={(e) => {
                setWatermarkText(e.target.value);
                renderWatermarked(items, e.target.value, opacity, color, position);
              }}
              className="ilc-input"
              style={{ width: "100%", padding: "0.42rem 0.6rem" }}
            />
          </div>
          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>
              Position
            </label>
            <select
              value={position}
              onChange={(e) => {
                setPosition(e.target.value);
                renderWatermarked(items, watermarkText, opacity, color, e.target.value);
              }}
              className="ilc-select"
              style={{ width: "100%", height: "35px", padding: "0 0.5rem" }}
            >
              <option value="bottomRight">Bottom Right</option>
              <option value="bottomLeft">Bottom Left</option>
              <option value="center">Center</option>
              <option value="topLeft">Top Left</option>
              <option value="topRight">Top Right</option>
            </select>
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: "140px" }}>
            <label style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.2rem" }}>
              <span>Opacity</span>
              <span>{Math.round(opacity * 100)}%</span>
            </label>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={opacity}
              onChange={(e) => {
                const op = parseFloat(e.target.value);
                setOpacity(op);
                renderWatermarked(items, watermarkText, op, color, position);
              }}
              style={{ width: "100%" }}
            />
          </div>
          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>
              Color
            </label>
            <input
              type="color"
              value={color}
              onChange={(e) => {
                setColor(e.target.value);
                renderWatermarked(items, watermarkText, opacity, e.target.value, position);
              }}
              style={{ width: 46, height: 34, padding: 2, borderRadius: "var(--radius-xs)", border: "1px solid var(--border)" }}
            />
          </div>
        </div>
      </div>
    ) : null;

  return (
    <SplitStudio>
      <LeftImagePane
        items={items}
        onAddFiles={async (files) => {
          const added = addFiles(files);
          await renderWatermarked([...items, ...added]);
        }}
        onRemoveAt={(idx) => {
          const next = items.filter((_, i) => i !== idx);
          removeAt(idx);
          renderWatermarked(next);
        }}
        onClearAll={() => {
          clearAll();
          setOutputs([]);
        }}
        onLoadSample={async () => {
          const added = addFiles([await createSampleImageFile()]);
          await renderWatermarked([...items, ...added]);
        }}
        dropTitle="Drop image(s) to add a text watermark"
        footer={watermarkFooter}
      />
      <RightImagePreviewPane
        outputs={outputs}
        processing={processing}
        zipName="iloveconvert_watermarked.zip"
        emptyTitle="Watermarked preview appears here"
        emptyHint="Upload image(s) on the left and customize text, position, and opacity."
      />
    </SplitStudio>
  );
}

// 9. Background Remover (Left Upload -> Right Interactive Cutout + Manual Fill / Clear / Wand / Undo)
export function BackgroundRemover() {
  const { items, addFiles, removeAt, clearAll } = useImageQueue();
  const [activeIdx, setActiveIdx] = useState(0);
  const [sensitivity, setSensitivity] = useState(32);
  const [brushMode, setBrushMode] = useState("fill"); // "fill" | "clear" | "wand"
  const [brushSize, setBrushSize] = useState(28);
  const [processing, setProcessing] = useState(false);
  const [outputs, setOutputs] = useState([]);
  const [undoDepth, setUndoDepth] = useState(0);

  const editCanvasRef = useRef(null);
  const activeWorkRef = useRef(null); // { idx, w, h, origData: Uint8ClampedArray, workImgData: ImageData, alpha: Uint8Array }
  const historyRef = useRef([]);
  const drawingRef = useRef(false);
  const lastPtRef = useRef(null);

  const activeItem = items[activeIdx] || null;
  const activeOut = outputs[activeIdx] || null;

  const paintActiveWorkToCanvas = useCallback((work) => {
    const canvas = editCanvasRef.current;
    if (!canvas || !work) return;
    if (canvas.width !== work.w || canvas.height !== work.h) {
      canvas.width = work.w;
      canvas.height = work.h;
    }
    const ctx = canvas.getContext("2d");
    const buf = work.workImgData.data;
    const orig = work.origData;
    const alpha = work.alpha;
    const total = work.w * work.h;
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      buf[p] = orig[p];
      buf[p + 1] = orig[p + 1];
      buf[p + 2] = orig[p + 2];
      buf[p + 3] = alpha[i];
    }
    ctx.putImageData(work.workImgData, 0, 0);
  }, []);

  const syncOutputBlobFromWork = useCallback(async (idx, work) => {
    if (!work) return;
    const off = document.createElement("canvas");
    off.width = work.w;
    off.height = work.h;
    const octx = off.getContext("2d");
    octx.putImageData(work.workImgData, 0, 0);
    const blob = await canvasToBlob(off, "image/png", 1);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    setOutputs((prev) =>
      prev.map((o, i) => {
        if (i !== idx) return o;
        if (o?.url) URL.revokeObjectURL(o.url);
        return {
          ...o,
          blob,
          url,
          outSize: blob.size,
        };
      })
    );
  }, []);

  const processBatch = async (sourceItems = items, sens = sensitivity, targetIdx = activeIdx) => {
    if (!sourceItems.length) {
      setOutputs([]);
      activeWorkRef.current = null;
      historyRef.current = [];
      setUndoDepth(0);
      return;
    }
    setProcessing(true);
    try {
      const res = [];
      for (let i = 0; i < sourceItems.length; i++) {
        const it = sourceItems[i];
        const img = await loadImg(it.url);
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);

        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const origData = new Uint8ClampedArray(imgData.data);
        const alpha = smartRemoveBackgroundPixels(imgData, null, sens);
        ctx.putImageData(imgData, 0, 0);

        const blob = await canvasToBlob(canvas, "image/png", 1);
        if (blob) {
          res.push({
            blob,
            url: URL.createObjectURL(blob),
            outName: `transparent_${it.file.name.replace(/\.[^/.]+$/, "")}.png`,
            width: canvas.width,
            height: canvas.height,
            origSize: it.file.size,
            outSize: blob.size,
            origData,
            alpha,
          });
        }
      }

      setOutputs((prev) => {
        prev.forEach((o) => o?.url && URL.revokeObjectURL(o.url));
        return res;
      });

      const chosen = res[targetIdx] || res[0];
      if (chosen) {
        const workData = new ImageData(new Uint8ClampedArray(chosen.origData), chosen.width, chosen.height);
        const work = {
          idx: res.indexOf(chosen),
          w: chosen.width,
          h: chosen.height,
          origData: chosen.origData,
          workImgData: workData,
          alpha: new Uint8Array(chosen.alpha),
        };
        activeWorkRef.current = work;
        historyRef.current = [];
        setUndoDepth(0);
        requestAnimationFrame(() => paintActiveWorkToCanvas(work));
      }
    } finally {
      setProcessing(false);
    }
  };

  // Re-sync visible canvas when switching active tab in multi-image queue
  const activateWorkFromOutput = useCallback(
    (idx, out) => {
      if (!out) return;
      const workData = new ImageData(new Uint8ClampedArray(out.origData), out.width, out.height);
      const work = {
        idx,
        w: out.width,
        h: out.height,
        origData: out.origData,
        workImgData: workData,
        alpha: new Uint8Array(out.alpha),
      };
      activeWorkRef.current = work;
      historyRef.current = [];
      setUndoDepth(0);
      requestAnimationFrame(() => paintActiveWorkToCanvas(work));
    },
    [paintActiveWorkToCanvas]
  );

  useEffect(() => {
    if (activeWorkRef.current && editCanvasRef.current) {
      paintActiveWorkToCanvas(activeWorkRef.current);
    }
  }, [activeOut, paintActiveWorkToCanvas]);

  const mapPointerToPixel = (e) => {
    const canvas = editCanvasRef.current;
    const work = activeWorkRef.current;
    if (!canvas || !work) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = Math.min(work.w - 1, Math.max(0, Math.round(((e.clientX - rect.left) / rect.width) * work.w)));
    const y = Math.min(work.h - 1, Math.max(0, Math.round(((e.clientY - rect.top) / rect.height) * work.h)));
    return { x, y };
  };

  const pushHistorySnapshot = (alphaArr) => {
    const stack = historyRef.current;
    stack.push(new Uint8Array(alphaArr));
    if (stack.length > 20) stack.shift();
    setUndoDepth(stack.length);
  };

  const stampBrushSegment = (work, x0, y0, x1, y1, mode, radiusPx) => {
    const canvas = editCanvasRef.current;
    if (!canvas || !work) return;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    const scaleFactor = rect.width > 0 ? work.w / rect.width : 1;
    const r = Math.max(3, Math.round((radiusPx / 2) * scaleFactor));

    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(dist / Math.max(2, r * 0.35)));

    let minX = work.w - 1;
    let minY = work.h - 1;
    let maxX = 0;
    let maxY = 0;

    for (let s = 0; s <= steps; s++) {
      const cx = Math.round(x0 + (dx * s) / steps);
      const cy = Math.round(y0 + (dy * s) / steps);
      const xStart = Math.max(0, cx - r);
      const xEnd = Math.min(work.w - 1, cx + r);
      const yStart = Math.max(0, cy - r);
      const yEnd = Math.min(work.h - 1, cy + r);
      if (xStart < minX) minX = xStart;
      if (yStart < minY) minY = yStart;
      if (xEnd > maxX) maxX = xEnd;
      if (yEnd > maxY) maxY = yEnd;

      const rSq = r * r;
      for (let py = yStart; py <= yEnd; py++) {
        const dy2 = (py - cy) * (py - cy);
        for (let px = xStart; px <= xEnd; px++) {
          const d2 = (px - cx) * (px - cx) + dy2;
          if (d2 > rSq) continue;
          const idx = py * work.w + px;
          const falloff = 1 - Math.sqrt(d2) / Math.max(1, r);
          const strength = Math.min(1, falloff * 2.4);
          if (mode === "fill") {
            const targetA = Math.round(255 * strength);
            if (targetA > work.alpha[idx]) {
              work.alpha[idx] = targetA;
              const p = idx * 4;
              work.workImgData.data[p] = work.origData[p];
              work.workImgData.data[p + 1] = work.origData[p + 1];
              work.workImgData.data[p + 2] = work.origData[p + 2];
              work.workImgData.data[p + 3] = targetA;
            }
          } else {
            const keepMax = Math.round(255 * (1 - strength));
            if (keepMax < work.alpha[idx]) {
              work.alpha[idx] = keepMax;
              work.workImgData.data[idx * 4 + 3] = keepMax;
            }
          }
        }
      }
    }

    if (maxX >= minX && maxY >= minY) {
      ctx.putImageData(work.workImgData, 0, 0, minX, minY, maxX - minX + 1, maxY - minY + 1);
    }
  };

  const applyMagicWandClearAt = async (pt) => {
    const work = activeWorkRef.current;
    if (!work || !pt) return;
    pushHistorySnapshot(work.alpha);

    const tmpImgData = new ImageData(new Uint8ClampedArray(work.origData), work.w, work.h);
    const p = (pt.y * work.w + pt.x) * 4;
    const clickRemoved = smartRemoveBackgroundPixels(
      tmpImgData,
      { x: pt.x, y: pt.y, r: work.origData[p], g: work.origData[p + 1], b: work.origData[p + 2] },
      sensitivity
    );

    for (let i = 0; i < work.w * work.h; i++) {
      if (clickRemoved[i] === 0) {
        work.alpha[i] = 0;
        work.workImgData.data[i * 4 + 3] = 0;
      }
    }
    paintActiveWorkToCanvas(work);
    const savedAlpha = new Uint8Array(work.alpha);
    setOutputs((prev) => prev.map((o, idx) => (idx === work.idx ? { ...o, alpha: savedAlpha } : o)));
    await syncOutputBlobFromWork(work.idx, work);
  };

  const handleCanvasPointerDown = (e) => {
    const work = activeWorkRef.current;
    if (!work) return;
    const pt = mapPointerToPixel(e);
    if (!pt) return;

    if (brushMode === "wand") {
      applyMagicWandClearAt(pt);
      return;
    }

    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pushHistorySnapshot(work.alpha);
    drawingRef.current = true;
    lastPtRef.current = pt;
    stampBrushSegment(work, pt.x, pt.y, pt.x, pt.y, brushMode, brushSize);
  };

  const handleCanvasPointerMove = (e) => {
    if (!drawingRef.current) return;
    const work = activeWorkRef.current;
    const pt = mapPointerToPixel(e);
    if (!work || !pt || !lastPtRef.current) return;
    stampBrushSegment(work, lastPtRef.current.x, lastPtRef.current.y, pt.x, pt.y, brushMode, brushSize);
    lastPtRef.current = pt;
  };

  const handleCanvasPointerEnd = async () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPtRef.current = null;
    const work = activeWorkRef.current;
    if (work) {
      const savedAlpha = new Uint8Array(work.alpha);
      setOutputs((prev) => prev.map((o, idx) => (idx === work.idx ? { ...o, alpha: savedAlpha } : o)));
      await syncOutputBlobFromWork(work.idx, work);
    }
  };

  const handleUndo = async () => {
    const work = activeWorkRef.current;
    const prevAlpha = historyRef.current.pop();
    if (!work || !prevAlpha) return;
    work.alpha = prevAlpha;
    paintActiveWorkToCanvas(work);
    setUndoDepth(historyRef.current.length);
    const savedAlpha = new Uint8Array(prevAlpha);
    setOutputs((prev) => prev.map((o, idx) => (idx === work.idx ? { ...o, alpha: savedAlpha } : o)));
    await syncOutputBlobFromWork(work.idx, work);
  };

  const handleResetAuto = async () => {
    await processBatch(items, sensitivity, activeIdx);
  };

  const leftFooter =
    items.length > 0 ? (
      <div>
        {items.length > 1 && (
          <div className="ilc-thumb-strip" style={{ marginTop: 0, marginBottom: "0.65rem" }}>
            {items.map((item, idx) => (
              <button
                key={`${item.file.name}-${idx}`}
                type="button"
                className={`ilc-thumb-chip ${activeIdx === idx ? "is-selected" : ""}`}
                onClick={() => {
                  setActiveIdx(idx);
                  activateWorkFromOutput(idx, outputs[idx]);
                }}
              >
                <img src={item.url} alt={item.file.name} />
                <span className="ilc-preview-name">{item.file.name}</span>
              </button>
            ))}
          </div>
        )}
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 170px" }}>
            <label style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.2rem" }}>
              <span>Auto Edge Sensitivity</span>
              <span>{sensitivity}</span>
            </label>
            <input
              type="range"
              min="12"
              max="65"
              value={sensitivity}
              onChange={(e) => {
                const s = parseInt(e.target.value, 10);
                setSensitivity(s);
                processBatch(items, s, activeIdx);
              }}
              style={{ width: "100%" }}
            />
          </div>
          <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={handleResetAuto}>
            <RefreshCw size={13} />
            <span>Re-run Auto</span>
          </button>
        </div>
      </div>
    ) : null;

  const rightToolbar = activeOut ? (
    <div className="ilc-brush-toolbar">
      <div className="ilc-mode-pills" role="group" aria-label="Manual mask editing mode">
        <button
          type="button"
          className={`ilc-mode-pill is-fill ${brushMode === "fill" ? "is-active" : ""}`}
          onClick={() => setBrushMode("fill")}
          title="Paint to restore / fill missing parts of subject"
        >
          <Paintbrush size={13} />
          <span>Manual Fill</span>
        </button>
        <button
          type="button"
          className={`ilc-mode-pill is-clear ${brushMode === "clear" ? "is-active" : ""}`}
          onClick={() => setBrushMode("clear")}
          title="Paint to clear / erase unwanted spots"
        >
          <Eraser size={13} />
          <span>Manual Clear</span>
        </button>
        <button
          type="button"
          className={`ilc-mode-pill ${brushMode === "wand" ? "is-active" : ""}`}
          onClick={() => setBrushMode("wand")}
          title="Tap enclosed area to clear connected color"
        >
          <Wand2 size={13} />
          <span>Tap Clear</span>
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
        {brushMode !== "wand" && (
          <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.75rem", fontWeight: 600 }}>
            <span>Size {brushSize}</span>
            <input
              type="range"
              min="6"
              max="76"
              value={brushSize}
              onChange={(e) => setBrushSize(parseInt(e.target.value, 10))}
              style={{ width: "76px" }}
            />
          </label>
        )}
        <button
          type="button"
          className="ilc-btn ilc-btn-secondary ilc-btn-sm"
          disabled={undoDepth === 0}
          onClick={handleUndo}
        >
          <Undo2 size={13} />
          <span>Undo</span>
        </button>
      </div>
    </div>
  ) : null;

  return (
    <SplitStudio>
      <LeftImagePane
        items={items}
        activeIdx={activeIdx}
        stageOverride={activeItem ? <img src={activeItem.url} alt={activeItem.file.name} /> : null}
        title="Uploaded Image"
        dropTitle="Drop studio photo or logo to remove background"
        dropHint="Auto edge detection keeps interior highlights safe + manual Fill/Clear brush tools"
        onAddFiles={async (files) => {
          const added = addFiles(files);
          const merged = [...items, ...added];
          const nextIdx = items.length === 0 ? 0 : activeIdx;
          setActiveIdx(nextIdx);
          await processBatch(merged, sensitivity, nextIdx);
        }}
        onRemoveAt={(idx) => {
          const next = items.filter((_, i) => i !== idx);
          removeAt(idx);
          setActiveIdx(0);
          processBatch(next, sensitivity, 0);
        }}
        onClearAll={() => {
          clearAll();
          setActiveIdx(0);
          setOutputs([]);
        }}
        onLoadSample={async () => {
          const sample = await createSampleCutoutFile();
          const added = addFiles([sample]);
          setActiveIdx(0);
          await processBatch([...items, ...added], sensitivity, 0);
        }}
        footer={leftFooter}
      />

      <StudioPane
        title="Transparent Preview"
        meta={activeOut ? `${activeOut.width}×${activeOut.height}px · ${formatBytes(activeOut.outSize)} PNG` : ""}
        toolbar={rightToolbar}
        stageClassName="ilc-checkerboard"
        actions={
          activeOut ? (
            <>
              <button
                type="button"
                className="ilc-btn ilc-btn-primary ilc-btn-sm"
                onClick={() => triggerDownload(activeOut.url, activeOut.outName)}
              >
                <Download size={14} />
                <span>Download PNG</span>
              </button>
              {outputs.length > 1 && (
                <button
                  type="button"
                  className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                  onClick={() => downloadAllAsZip(outputs, "iloveconvert_transparent.zip")}
                >
                  <Download size={13} />
                  <span>ZIP ({outputs.length})</span>
                </button>
              )}
            </>
          ) : null
        }
        footer={
          activeOut ? (
            <span style={{ fontSize: "0.76rem", color: "var(--text-secondary)" }}>
              Tip: Drag directly on the checkerboard preview using <strong>Manual Fill</strong> to restore missed parts or <strong>Manual Clear</strong> to erase leftover spots.
            </span>
          ) : null
        }
      >
        {processing && !activeOut ? (
          <span style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
            Removing background...
          </span>
        ) : activeOut ? (
          <canvas
            ref={editCanvasRef}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerEnd}
            onPointerCancel={handleCanvasPointerEnd}
            onPointerLeave={handleCanvasPointerEnd}
            style={{
              touchAction: brushMode === "wand" ? "manipulation" : "none",
              cursor: brushMode === "wand" ? "crosshair" : "cell",
            }}
          />
        ) : (
          <EmptyPreviewStage
            icon={<Eraser size={20} />}
            title="Transparent PNG preview appears here"
            hint="Upload a portrait or product image on the left — edit effortlessly with Manual Fill & Clear brushes."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

// 10. Image to Base64
export function ImageToBase64() {
  const { items, addFiles, removeAt, clearAll } = useImageQueue();
  const [activeIdx, setActiveIdx] = useState(0);
  const [encoded, setEncoded] = useState([]);
  const [copiedMode, setCopiedMode] = useState("");

  const encodeFiles = async (sourceItems) => {
    const res = [];
    for (const it of sourceItems) {
      const dataUri = await new Promise((resolve) => {
        const r = new FileReader();
        r.onload = (e) => resolve(e.target.result);
        r.readAsDataURL(it.file);
      });
      res.push({
        name: it.file.name,
        url: it.url,
        size: it.file.size,
        dataUri,
      });
    }
    setEncoded(res);
  };

  const activeEnc = encoded[activeIdx] || encoded[0] || null;

  const copyText = (val, key) => {
    if (!val) return;
    navigator.clipboard.writeText(val);
    setCopiedMode(key);
    setTimeout(() => setCopiedMode(""), 1600);
  };

  return (
    <SplitStudio>
      <LeftImagePane
        items={items}
        activeIdx={activeIdx}
        onSelectIndex={(idx) => setActiveIdx(idx)}
        title="Uploaded Image"
        dropTitle="Drop image(s) to encode into Base64 Data URI"
        onAddFiles={async (files) => {
          const added = addFiles(files);
          const merged = [...items, ...added];
          if (items.length === 0) setActiveIdx(0);
          await encodeFiles(merged);
        }}
        onRemoveAt={(idx) => {
          const next = items.filter((_, i) => i !== idx);
          removeAt(idx);
          setActiveIdx(0);
          encodeFiles(next);
        }}
        onClearAll={() => {
          clearAll();
          setActiveIdx(0);
          setEncoded([]);
        }}
        onLoadSample={async () => {
          const added = addFiles([await createSampleImageFile()]);
          await encodeFiles([...items, ...added]);
        }}
      />

      <StudioPane
        title="Base64 Data URI Output"
        meta={activeEnc ? `${activeEnc.dataUri.length.toLocaleString()} chars · ${activeEnc.name}` : ""}
        bodyMode={Boolean(activeEnc)}
        actions={
          activeEnc ? (
            <>
              <button
                type="button"
                className="ilc-btn ilc-btn-primary ilc-btn-sm"
                onClick={() => copyText(activeEnc.dataUri, "uri")}
              >
                {copiedMode === "uri" ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedMode === "uri" ? "Copied" : "Copy URI"}</span>
              </button>
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => copyText(`<img src="${activeEnc.dataUri}" alt="${activeEnc.name}" />`, "tag")}
              >
                {copiedMode === "tag" ? <Check size={13} /> : <Code2 size={13} />}
                <span>{copiedMode === "tag" ? "Copied" : "<img> Tag"}</span>
              </button>
            </>
          ) : null
        }
      >
        {activeEnc ? (
          <textarea
            readOnly
            value={activeEnc.dataUri}
            className="ilc-textarea mono"
            style={{ width: "100%", flex: 1, minHeight: "230px", padding: "0.75rem", fontSize: "0.76rem" }}
          />
        ) : (
          <EmptyPreviewStage
            icon={<Code2 size={20} />}
            title="Base64 string appears here"
            hint="Upload an image on the left to inspect and copy Data URI or HTML image snippet."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}
