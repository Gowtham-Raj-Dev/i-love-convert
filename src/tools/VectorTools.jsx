"use client";

import { useState, useMemo } from "react";
import {
  Download,
  ZoomIn,
  ZoomOut,
  Sparkles,
  Copy,
  Check,
  Trash2,
  Shapes,
  Image as ImageIcon,
} from "lucide-react";
import { minifyHTML } from "../utils/toolHelpers";
import UploadDropzone from "../components/UploadDropzone";
import { SplitStudio, StudioPane, EmptyPreviewStage } from "../components/SplitStudio";
import { formatBytes } from "../lib/quickDropDetect";

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <!-- Studio Icon Sample -->
  <rect x="10" y="10" width="100" height="100" rx="24" fill="#17171A" />
  <rect x="26.000" y="26.000" width="40.500" height="40.500" rx="10" fill="#5B4EE8" />
  <rect x="53.500" y="53.500" width="40.500" height="40.500" rx="10" fill="#FFFFFF" />
</svg>`;

function triggerDownload(url, name) {
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
}

function downloadBlobText(text, mime, name) {
  const b = new Blob([text], { type: mime });
  const u = URL.createObjectURL(b);
  triggerDownload(u, name);
  setTimeout(() => URL.revokeObjectURL(u), 1500);
}

function SvgInputPane({
  title = "Upload or Edit SVG",
  code,
  setCode,
  onClear,
  onAfterChange,
  dropTitle = "Drop an .svg file or paste SVG code below",
  footer = null,
}) {
  const [fileName, setFileName] = useState("");

  const applyCode = (nextCode, name = "") => {
    setCode(nextCode);
    if (name) setFileName(name);
    onAfterChange?.(nextCode);
  };

  return (
    <StudioPane
      title={title}
      meta={fileName ? `${fileName} · ${code.length} chars` : code ? `${code.length} chars` : ""}
      bodyMode
      actions={
        <>
          <button
            type="button"
            className="ilc-btn ilc-btn-secondary ilc-btn-sm"
            onClick={() => applyCode(SAMPLE_SVG, "sample.svg")}
          >
            <Sparkles size={13} />
            <span>Sample</span>
          </button>
          {code && (
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => {
                setFileName("");
                onClear();
              }}
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          )}
        </>
      }
      footer={footer}
    >
      {!code && (
        <UploadDropzone
          onFilesSelected={async (f) => applyCode(await f.text(), f.name)}
          accept=".svg,image/svg+xml"
          title={dropTitle}
          hint="Upload an SVG or paste XML code manually below"
        />
      )}
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "0.3rem" }}>
          Manual SVG Markup Input
        </label>
        <textarea
          value={code}
          onChange={(e) => applyCode(e.target.value)}
          placeholder="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>...</svg>"
          className="ilc-textarea mono"
          style={{ width: "100%", flex: 1, minHeight: code ? "220px" : "95px", padding: "0.7rem", fontSize: "0.78rem" }}
        />
      </div>
    </StudioPane>
  );
}

// 11. SVG Optimizer
export function SvgOptimizer() {
  const [code, setCode] = useState("");
  const [stripComments, setStripComments] = useState(true);
  const [stripXmlHeader, setStripXmlHeader] = useState(true);
  const [copied, setCopied] = useState(false);

  const optimized = useMemo(() => {
    if (!code.trim()) return "";
    let clean = code;
    if (stripComments) clean = clean.replace(/<!--[\s\S]*?-->/g, "");
    if (stripXmlHeader) clean = clean.replace(/<\?xml[\s\S]*?\?>/g, "").replace(/<!DOCTYPE[\s\S]*?>/gi, "");
    return clean
      .replace(/<metadata[\s\S]*?<\/metadata>/gi, "")
      .replace(/\s+/g, " ")
      .replace(/>\s+</g, "><")
      .trim();
  }, [code, stripComments, stripXmlHeader]);

  const savedPct =
    code.length > 0 && optimized.length > 0
      ? Math.max(0, Math.round((1 - optimized.length / code.length) * 100))
      : 0;

  return (
    <SplitStudio>
      <SvgInputPane
        code={code}
        setCode={setCode}
        onClear={() => setCode("")}
        dropTitle="Drop an SVG file to optimize markup"
        footer={
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.82rem" }}>
              <input type="checkbox" checked={stripComments} onChange={(e) => setStripComments(e.target.checked)} />
              <span>Remove comments</span>
            </label>
            <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.82rem" }}>
              <input type="checkbox" checked={stripXmlHeader} onChange={(e) => setStripXmlHeader(e.target.checked)} />
              <span>Strip XML header</span>
            </label>
          </div>
        }
      />

      <StudioPane
        title="Optimized SVG Preview"
        meta={optimized ? `${code.length} → ${optimized.length} B (-${savedPct}%)` : ""}
        bodyMode={Boolean(optimized)}
        actions={
          optimized ? (
            <>
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  navigator.clipboard.writeText(optimized);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                }}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
              <button
                type="button"
                className="ilc-btn ilc-btn-primary ilc-btn-sm"
                onClick={() => downloadBlobText(optimized, "image/svg+xml", "optimized.svg")}
              >
                <Download size={14} />
                <span>Download SVG</span>
              </button>
            </>
          ) : null
        }
      >
        {optimized ? (
          <>
            <div className="ilc-checkerboard" style={{ borderRadius: "var(--radius-sm)", border: "1px solid var(--border)", padding: "1rem", display: "flex", alignItems: "center", justifyContent: "center", minHeight: "150px" }}>
              <div style={{ maxWidth: "150px", maxHeight: "150px" }} dangerouslySetInnerHTML={{ __html: optimized }} />
            </div>
            <textarea
              readOnly
              value={optimized}
              className="ilc-textarea mono"
              style={{ width: "100%", flex: 1, minHeight: "110px", padding: "0.65rem", fontSize: "0.76rem" }}
            />
          </>
        ) : (
          <EmptyPreviewStage
            icon={<Shapes size={20} />}
            title="Optimized SVG appears here"
            hint="Upload an SVG or click Sample on the left to preview minified vector output."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

// 12. SVG to PNG
export function SvgToPng() {
  const [code, setCode] = useState("");
  const [width, setWidth] = useState(512);
  const [rendering, setRendering] = useState(false);
  const [output, setOutput] = useState(null);

  const renderPng = (targetCode = code, targetWidth = width) => {
    if (!targetCode.trim()) {
      setOutput(null);
      return;
    }
    setRendering(true);
    const blob = new Blob([targetCode], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.src = svgUrl;
    img.onload = () => {
      const ratio = (img.naturalWidth || 120) / (img.naturalHeight || 120);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(16, targetWidth);
      canvas.height = Math.max(16, Math.round(canvas.width / ratio));
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      canvas.toBlob((pngBlob) => {
        if (pngBlob) {
          setOutput((prev) => {
            if (prev?.url) URL.revokeObjectURL(prev.url);
            return {
              url: URL.createObjectURL(pngBlob),
              width: canvas.width,
              height: canvas.height,
              size: pngBlob.size,
            };
          });
        }
        URL.revokeObjectURL(svgUrl);
        setRendering(false);
      }, "image/png");
    };
    img.onerror = () => {
      URL.revokeObjectURL(svgUrl);
      setRendering(false);
    };
  };

  return (
    <SplitStudio>
      <SvgInputPane
        code={code}
        setCode={setCode}
        onAfterChange={(c) => renderPng(c, width)}
        onClear={() => {
          setCode("");
          setOutput((prev) => {
            if (prev?.url) URL.revokeObjectURL(prev.url);
            return null;
          });
        }}
        dropTitle="Drop an SVG vector file to rasterize as PNG"
        footer={
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "flex-end", flexWrap: "wrap" }}>
            <div style={{ width: "150px" }}>
              <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>
                PNG Width (px)
              </label>
              <input
                type="number"
                min="32"
                max="4096"
                value={width}
                onChange={(e) => {
                  const w = parseInt(e.target.value, 10) || 512;
                  setWidth(w);
                  if (code.trim()) renderPng(code, w);
                }}
                className="ilc-input"
                style={{ width: "100%", padding: "0.42rem 0.6rem" }}
              />
            </div>
          </div>
        }
      />

      <StudioPane
        title="Rasterized PNG Preview"
        meta={output ? `${output.width}×${output.height}px · ${formatBytes(output.size)}` : ""}
        stageClassName={output ? "ilc-checkerboard" : ""}
        actions={
          output ? (
            <button
              type="button"
              className="ilc-btn ilc-btn-primary ilc-btn-sm"
              onClick={() => triggerDownload(output.url, "vector_export.png")}
            >
              <Download size={14} />
              <span>Download PNG</span>
            </button>
          ) : null
        }
      >
        {rendering && !output ? (
          <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Rasterizing SVG...</span>
        ) : output ? (
          <img src={output.url} alt="Rasterized PNG preview" />
        ) : (
          <EmptyPreviewStage
            icon={<ImageIcon size={20} />}
            title="PNG preview appears here"
            hint="Upload an SVG or paste SVG markup on the left to rasterize at custom resolution."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

// 13. PNG to SVG
export function PngToSvg() {
  const [preview, setPreview] = useState("");
  const [fileName, setFileName] = useState("");
  const [svgCode, setSvgCode] = useState("");
  const [tracing, setTracing] = useState(false);
  const [downscale, setDownscale] = useState(48);
  const [copied, setCopied] = useState(false);

  const traceFromUrl = (url, size = downscale) => {
    setTracing(true);
    const img = new Image();
    img.src = url;
    img.onload = () => {
      const ratio = img.naturalWidth / img.naturalHeight || 1;
      const w = ratio >= 1 ? size : Math.max(8, Math.round(size * ratio));
      const h = ratio >= 1 ? Math.max(8, Math.round(size / ratio)) : size;

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;

      const paths = [];
      for (let y = 0; y < h; y++) {
        let x = 0;
        while (x < w) {
          const i = (y * w + x) * 4;
          if (data[i + 3] <= 50) {
            x++;
            continue;
          }
          const hex =
            "#" + ((1 << 24) + (data[i] << 16) + (data[i + 1] << 8) + data[i + 2]).toString(16).slice(1);
          let run = 1;
          while (x + run < w) {
            const ni = (y * w + x + run) * 4;
            if (data[ni + 3] <= 50) break;
            const nHex =
              "#" + ((1 << 24) + (data[ni] << 16) + (data[ni + 1] << 8) + data[ni + 2]).toString(16).slice(1);
            if (nHex !== hex) break;
            run++;
          }
          paths.push(`<rect x="${x}" y="${y}" width="${run}" height="1" fill="${hex}" />`);
          x += run;
        }
      }

      setSvgCode(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">\n  ${paths.join("\n  ")}\n</svg>`
      );
      setTracing(false);
    };
  };

  const handleFile = (file) => {
    if (preview) URL.revokeObjectURL(preview);
    const url = URL.createObjectURL(file);
    setPreview(url);
    setFileName(file.name);
    traceFromUrl(url, downscale);
  };

  const loadSampleRaster = () => {
    const c = document.createElement("canvas");
    c.width = 160;
    c.height = 160;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#5B4EE8";
    ctx.beginPath();
    ctx.arc(80, 80, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(58, 58, 44, 44);
    c.toBlob((b) => {
      if (b) handleFile(new File([b], "sample_icon.png", { type: "image/png" }));
    });
  };

  return (
    <SplitStudio>
      <StudioPane
        title="Uploaded Graphic"
        meta={fileName}
        actions={
          preview ? (
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => {
                if (preview) URL.revokeObjectURL(preview);
                setPreview("");
                setFileName("");
                setSvgCode("");
              }}
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          ) : (
            <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={loadSampleRaster}>
              <Sparkles size={13} />
              <span>Try Sample</span>
            </button>
          )
        }
        footer={
          preview ? (
            <div>
              <label style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.2rem" }}>
                <span>Trace Grid Resolution</span>
                <span>{downscale} px</span>
              </label>
              <input
                type="range"
                min="24"
                max="96"
                step="8"
                value={downscale}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  setDownscale(val);
                  traceFromUrl(preview, val);
                }}
                style={{ width: "100%" }}
              />
            </div>
          ) : null
        }
      >
        {!preview ? (
          <UploadDropzone
            onFilesSelected={handleFile}
            accept="image/png,image/jpeg,image/webp"
            title="Drop PNG, JPG, or icon to vectorize into SVG"
            hint="Best for flat logos and crisp shapes"
          />
        ) : (
          <img src={preview} alt="Original raster" />
        )}
      </StudioPane>

      <StudioPane
        title="Traced SVG Preview"
        meta={svgCode ? formatBytes(svgCode.length) : ""}
        stageClassName={svgCode ? "ilc-checkerboard" : ""}
        actions={
          svgCode ? (
            <>
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  navigator.clipboard.writeText(svgCode);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                }}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
              <button
                type="button"
                className="ilc-btn ilc-btn-primary ilc-btn-sm"
                onClick={() => downloadBlobText(svgCode, "image/svg+xml", "traced_vector.svg")}
              >
                <Download size={14} />
                <span>Download SVG</span>
              </button>
            </>
          ) : null
        }
      >
        {tracing && !svgCode ? (
          <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Tracing pixels to SVG...</span>
        ) : svgCode ? (
          <div style={{ width: "220px", height: "220px" }} dangerouslySetInnerHTML={{ __html: svgCode }} />
        ) : (
          <EmptyPreviewStage
            icon={<Shapes size={20} />}
            title="Vectorized SVG appears here"
            hint="Upload a flat icon or click Try Sample on the left to generate crisp SVG paths."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

// 14. Vector Viewer
export function VectorViewer() {
  const [code, setCode] = useState("");
  const [zoom, setZoom] = useState(1);

  return (
    <SplitStudio>
      <SvgInputPane
        title="SVG Source"
        code={code}
        setCode={setCode}
        onClear={() => {
          setCode("");
          setZoom(1);
        }}
        dropTitle="Drop an .svg file or paste markup to inspect"
      />

      <StudioPane
        title="Interactive Vector Stage"
        stageClassName={code.trim() ? "ilc-checkerboard" : ""}
        actions={
          code.trim() ? (
            <div style={{ display: "flex", gap: "0.3rem", alignItems: "center" }}>
              <button type="button" onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))} className="ilc-icon-btn" style={{ width: 30, height: 30 }} aria-label="Zoom out">
                <ZoomOut size={13} />
              </button>
              <button type="button" onClick={() => setZoom(1)} className="ilc-btn ilc-btn-secondary ilc-btn-sm">
                {Math.round(zoom * 100)}%
              </button>
              <button type="button" onClick={() => setZoom((z) => Math.min(3, z + 0.25))} className="ilc-icon-btn" style={{ width: 30, height: 30 }} aria-label="Zoom in">
                <ZoomIn size={13} />
              </button>
              <button
                type="button"
                className="ilc-btn ilc-btn-primary ilc-btn-sm"
                onClick={() => downloadBlobText(code, "image/svg+xml", "vector.svg")}
              >
                <Download size={13} />
                <span>Save</span>
              </button>
            </div>
          ) : null
        }
      >
        {code.trim() ? (
          <div
            style={{
              transform: `scale(${zoom})`,
              transition: "transform 0.15s ease",
              maxWidth: "180px",
              maxHeight: "180px",
            }}
            dangerouslySetInnerHTML={{ __html: code }}
          />
        ) : (
          <EmptyPreviewStage
            icon={<Shapes size={20} />}
            title="Live SVG canvas appears here"
            hint="Upload an SVG or paste XML on the left to inspect and zoom cleanly."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

// 15. SVG Compressor
export function SVGCompressor() {
  const [code, setCode] = useState("");
  const [precision, setPrecision] = useState(1);
  const [copied, setCopied] = useState(false);

  const compressed = useMemo(() => {
    if (!code.trim()) return "";
    const coordRegex = /(-?\d+\.\d+)/g;
    const rounded = code.replace(coordRegex, (val) =>
      parseFloat(parseFloat(val).toFixed(precision)).toString()
    );
    return minifyHTML(rounded);
  }, [code, precision]);

  const savedPct =
    code.length > 0 && compressed.length > 0
      ? Math.max(0, Math.round((1 - compressed.length / code.length) * 100))
      : 0;

  return (
    <SplitStudio>
      <SvgInputPane
        code={code}
        setCode={setCode}
        onClear={() => setCode("")}
        dropTitle="Drop an SVG file to round coordinates & compress"
        footer={
          <div style={{ maxWidth: "220px" }}>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>
              Coordinate Precision
            </label>
            <select
              value={precision}
              onChange={(e) => setPrecision(parseInt(e.target.value, 10))}
              className="ilc-select"
              style={{ width: "100%", height: "35px", padding: "0 0.55rem", fontSize: "0.84rem" }}
            >
              <option value="0">0 (Integer coordinates)</option>
              <option value="1">1 decimal place</option>
              <option value="2">2 decimal places</option>
              <option value="3">3 decimal places</option>
            </select>
          </div>
        }
      />

      <StudioPane
        title="Compressed SVG Output"
        meta={compressed ? `${code.length} → ${compressed.length} B (-${savedPct}%)` : ""}
        bodyMode={Boolean(compressed)}
        actions={
          compressed ? (
            <>
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  navigator.clipboard.writeText(compressed);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                }}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
              <button
                type="button"
                className="ilc-btn ilc-btn-primary ilc-btn-sm"
                onClick={() => downloadBlobText(compressed, "image/svg+xml", "compressed_vector.svg")}
              >
                <Download size={14} />
                <span>Download SVG</span>
              </button>
            </>
          ) : null
        }
      >
        {compressed ? (
          <>
            <div className="ilc-checkerboard" style={{ borderRadius: "var(--radius-sm)", border: "1px solid var(--border)", padding: "1rem", display: "flex", alignItems: "center", justifyContent: "center", minHeight: "145px" }}>
              <div style={{ maxWidth: "145px", maxHeight: "145px" }} dangerouslySetInnerHTML={{ __html: compressed }} />
            </div>
            <textarea
              readOnly
              value={compressed}
              className="ilc-textarea mono"
              style={{ width: "100%", flex: 1, minHeight: "110px", padding: "0.65rem", fontSize: "0.76rem" }}
            />
          </>
        ) : (
          <EmptyPreviewStage
            icon={<Shapes size={20} />}
            title="Compressed SVG appears here"
            hint="Upload an SVG or paste code on the left to inspect size savings and download."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}
