"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Download,
  Camera,
  StopCircle,
  ExternalLink,
  AlertTriangle,
  ScanLine,
  QrCode,
  Sparkles,
  Trash2,
  Copy,
  Check,
  Barcode,
} from "lucide-react";
import QRCode from "qrcode";
import UploadDropzone from "../components/UploadDropzone";
import { SplitStudio, StudioPane, EmptyPreviewStage } from "../components/SplitStudio";

const CODE128_PATTERNS = [
  "212222","222122","222221","121223","121322","131222","122213","122312","132212","221213",
  "221312","231212","112232","122132","122231","113222","123122","123221","223211","221132",
  "221231","213212","223112","312131","311222","321122","321221","312212","322112","322211",
  "212123","212321","232121","111323","131123","131321","112313","132113","132311","211313",
  "231113","231311","112133","112331","132131","113123","113321","133121","313121","211331",
  "231131","213113","213311","213131","311123","311321","331121","312113","312311","332111",
  "314111","221411","431111","111224","111422","121124","121421","141122","141221","112214",
  "112412","122114","122411","142112","142211","241211","221114","413111","241112","134111",
  "111242","121142","121241","114212","124112","124211","411212","421112","421211","212141",
  "214121","412121","111143","111341","131141","114113","114311","411113","411311","113141",
  "114131","311141","411131","211412","211214","211232","2331112"
];

function encodeCode128B(text) {
  const startCode = 104;
  let checksum = startCode;
  const codes = [startCode];
  for (let i = 0; i < text.length; i++) {
    const ascii = text.charCodeAt(i);
    if (ascii < 32 || ascii > 126) continue;
    const val = ascii - 32;
    codes.push(val);
    checksum += val * (codes.length - 1);
  }
  codes.push(checksum % 103);
  codes.push(106);
  return codes.map((c) => CODE128_PATTERNS[c]).join("");
}

// 51. QR Code Generator
export function QrCodeGenerator() {
  const [text, setText] = useState("");
  const [colorDark, setColorDark] = useState("#171717");
  const [colorLight, setColorLight] = useState("#FFFFFF");
  const [size, setSize] = useState(256);
  const [level, setLevel] = useState("M");
  const [svgData, setSvgData] = useState("");
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !text.trim()) return;
    QRCode.toCanvas(canvas, text, {
      width: size,
      margin: 2,
      errorCorrectionLevel: level,
      color: { dark: colorDark, light: colorLight },
    }).catch(() => {});

    QRCode.toString(text, {
      type: "svg",
      margin: 2,
      errorCorrectionLevel: level,
      color: { dark: colorDark, light: colorLight },
    })
      .then(setSvgData)
      .catch(() => setSvgData(""));
  }, [text, colorDark, colorLight, size, level]);

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "iloveconvert_qr.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const downloadSvg = () => {
    if (!svgData) return;
    const blob = new Blob([svgData], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = "iloveconvert_qr.svg";
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <SplitStudio>
      <StudioPane
        title="QR Content & Styling"
        bodyMode
        actions={
          <>
            <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => setText("https://iloveconvert.codelove.in")}>
              <Sparkles size={13} />
              <span>Sample</span>
            </button>
            {text && (
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  setText("");
                  setSvgData("");
                }}
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            )}
          </>
        }
      >
        <div>
          <label style={{ fontSize: "0.8rem", fontWeight: 600, display: "block", marginBottom: "0.25rem" }}>
            QR URL or Text Content
          </label>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="https://example.com or enter any text"
            className="ilc-input"
            style={{ width: "100%", padding: "0.55rem 0.7rem" }}
          />
        </div>

        <div className="ilc-form-grid-2">
          <div>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>Size</label>
            <select value={size} onChange={(e) => setSize(parseInt(e.target.value, 10))} className="ilc-select" style={{ width: "100%", height: "36px", padding: "0 0.5rem" }}>
              <option value="128">128 px</option>
              <option value="256">256 px</option>
              <option value="512">512 px</option>
              <option value="1024">1024 px</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>Error Correction</label>
            <select value={level} onChange={(e) => setLevel(e.target.value)} className="ilc-select" style={{ width: "100%", height: "36px", padding: "0 0.5rem" }}>
              <option value="L">L (7%)</option>
              <option value="M">M (15%)</option>
              <option value="Q">Q (25%)</option>
              <option value="H">H (30%)</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>Foreground</label>
            <input type="color" value={colorDark} onChange={(e) => setColorDark(e.target.value)} style={{ width: "100%", height: "36px", padding: "2px", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }} />
          </div>
          <div>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>Background</label>
            <input type="color" value={colorLight} onChange={(e) => setColorLight(e.target.value)} style={{ width: "100%", height: "36px", padding: "2px", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }} />
          </div>
        </div>
      </StudioPane>

      <StudioPane
        title="QR Code Preview"
        meta={text.trim() ? `${size}×${size}px · Level ${level}` : ""}
        actions={
          text.trim() ? (
            <>
              <button type="button" onClick={downloadPng} className="ilc-btn ilc-btn-primary ilc-btn-sm">
                <Download size={14} />
                <span>PNG</span>
              </button>
              <button type="button" onClick={downloadSvg} className="ilc-btn ilc-btn-secondary ilc-btn-sm" disabled={!svgData}>
                <Download size={14} />
                <span>SVG</span>
              </button>
            </>
          ) : null
        }
      >
        {text.trim() ? (
          <div style={{ padding: "1rem", backgroundColor: "#FFFFFF", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}>
            <canvas ref={canvasRef} style={{ maxWidth: "220px", maxHeight: "220px", width: "auto", height: "auto" }} />
          </div>
        ) : (
          <EmptyPreviewStage
            icon={<QrCode size={20} />}
            title="QR code preview appears here"
            hint="Enter a URL/text or click Sample on the left to generate PNG & SVG QR codes."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

// 52. QR Scanner
export function QrScanner() {
  const [scanResult, setScanResult] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(0);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const decodeImageFile = async (file) => {
    if (!file) return;
    stopCamera();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setScanning(true);
    setError("");
    setScanResult("");

    try {
      const jsQR = (await import("jsqr")).default;
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Unable to load selected image."));
        el.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, canvas.width, canvas.height, { inversionAttempts: "attemptBoth" });
      if (!code?.data) throw new Error("No readable QR code was found in this image.");
      setScanResult(code.data);
    } catch (e) {
      setError(e?.message || "Failed to decode QR image.");
    } finally {
      setScanning(false);
    }
  };

  const startCamera = async () => {
    setError("");
    setScanResult("");
    if (!navigator?.mediaDevices?.getUserMedia) {
      setError("Camera scanning requires HTTPS or MediaDevices support.");
      return;
    }
    try {
      const jsQR = (await import("jsqr")).default;
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(async () => {
        if (!videoRef.current) return;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        const offscreen = document.createElement("canvas");
        const ctx = offscreen.getContext("2d", { willReadFrequently: true });
        const tick = () => {
          const video = videoRef.current;
          if (!video || !streamRef.current) return;
          if (video.readyState === video.HAVE_ENOUGH_DATA) {
            offscreen.width = video.videoWidth;
            offscreen.height = video.videoHeight;
            ctx.drawImage(video, 0, 0, offscreen.width, offscreen.height);
            const imgData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
            const match = jsQR(imgData.data, offscreen.width, offscreen.height, { inversionAttempts: "attemptBoth" });
            if (match?.data) {
              setScanResult(match.data);
              stopCamera();
              return;
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      });
    } catch (e) {
      setError(e?.name === "NotAllowedError" ? "Camera permission denied." : e?.message || "Unable to open camera.");
      stopCamera();
    }
  };

  const isUrl = /^https?:\/\//i.test(scanResult.trim());

  return (
    <SplitStudio>
      <StudioPane
        title="Upload QR Screenshot or Scan Camera"
        actions={
          previewUrl || scanResult ? (
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => {
                stopCamera();
                if (previewUrl) URL.revokeObjectURL(previewUrl);
                setPreviewUrl("");
                setScanResult("");
                setError("");
              }}
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          ) : !cameraActive ? (
            <button type="button" onClick={startCamera} className="ilc-btn ilc-btn-secondary ilc-btn-sm">
              <Camera size={13} />
              <span>Camera</span>
            </button>
          ) : (
            <button type="button" onClick={stopCamera} className="ilc-btn ilc-btn-secondary ilc-btn-sm">
              <StopCircle size={13} />
              <span>Stop</span>
            </button>
          )
        }
      >
        {cameraActive ? (
          <div className="ilc-camera-box" style={{ width: "100%", marginBottom: 0 }}>
            <video ref={videoRef} playsInline muted className="ilc-camera-video" />
          </div>
        ) : previewUrl ? (
          <img src={previewUrl} alt="Uploaded QR code" />
        ) : (
          <UploadDropzone
            onFilesSelected={decodeImageFile}
            accept="image/*"
            title="Drop or upload a QR code screenshot"
            hint="Decodes PNG, JPG, or WEBP locally via jsQR"
          />
        )}
      </StudioPane>

      <StudioPane
        title="Decoded QR Output"
        meta={scanResult ? "jsQR" : ""}
        bodyMode={Boolean(scanResult || error)}
        actions={
          scanResult ? (
            <>
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  navigator.clipboard.writeText(scanResult);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                }}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
              {isUrl && (
                <a href={scanResult.trim()} target="_blank" rel="noopener noreferrer" className="ilc-btn ilc-btn-primary ilc-btn-sm">
                  <ExternalLink size={13} />
                  <span>Open</span>
                </a>
              )}
            </>
          ) : null
        }
      >
        {scanning ? (
          <span style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>Scanning pixels...</span>
        ) : error ? (
          <div style={{ padding: "0.75rem", borderRadius: "var(--radius-sm)", backgroundColor: "var(--error-light)", color: "var(--error)", fontSize: "0.84rem", display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        ) : scanResult ? (
          <div className="mono" style={{ padding: "0.85rem", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)", wordBreak: "break-all", fontSize: "0.88rem" }}>
            {scanResult}
          </div>
        ) : (
          <EmptyPreviewStage
            icon={<ScanLine size={20} />}
            title="Decoded link or text appears here"
            hint="Upload a QR image or start camera scan on the left."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

// 53. Barcode Generator
export function BarcodeGenerator() {
  const [value, setValue] = useState("");
  const [height, setHeight] = useState(84);
  const [scale, setScale] = useState(2);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !value.trim()) return;
    const clean = value.replace(/[^\x20-\x7E]/g, "");
    const ctx = canvas.getContext("2d");
    if (!clean) return;

    const pattern = encodeCode128B(clean);
    let totalUnits = 0;
    for (const ch of pattern) totalUnits += parseInt(ch, 10);

    const quietZone = 16;
    canvas.width = totalUnits * scale + quietZone * 2;
    canvas.height = height + 44;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#111111";
    let x = quietZone;
    for (let i = 0; i < pattern.length; i++) {
      const w = parseInt(pattern[i], 10) * scale;
      if (i % 2 === 0) ctx.fillRect(x, 12, w, height);
      x += w;
    }
    ctx.font = "600 13px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#111111";
    ctx.fillText(clean, canvas.width / 2, height + 32);
  }, [value, height, scale]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas || !value.trim()) return;
    const link = document.createElement("a");
    link.download = `barcode_${value.replace(/[^a-z0-9]/gi, "_")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <SplitStudio>
      <StudioPane
        title="CODE128 Input & Bar Options"
        bodyMode
        actions={
          <>
            <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => setValue("ILOVECONVERT")}>
              <Sparkles size={13} />
              <span>Sample</span>
            </button>
            {value && (
              <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => setValue("")}>
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            )}
          </>
        }
      >
        <div>
          <label style={{ fontSize: "0.8rem", fontWeight: 600, display: "block", marginBottom: "0.25rem" }}>
            Alphanumeric Barcode Data
          </label>
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            maxLength={32}
            placeholder="e.g. SKU-2026-884"
            className="ilc-input"
            style={{ width: "100%", padding: "0.55rem 0.7rem", fontWeight: 600 }}
          />
        </div>
        <div className="ilc-form-grid-2">
          <div>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>Height (px)</label>
            <input
              type="number"
              min="32"
              max="200"
              value={height}
              onChange={(e) => setHeight(Math.max(32, parseInt(e.target.value, 10) || 84))}
              className="ilc-input"
              style={{ width: "100%", padding: "0.45rem 0.6rem" }}
            />
          </div>
          <div>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>Density</label>
            <select value={scale} onChange={(e) => setScale(parseInt(e.target.value, 10))} className="ilc-select" style={{ width: "100%", height: "36px", padding: "0 0.5rem" }}>
              <option value="1">1x Compact</option>
              <option value="2">2x Standard</option>
              <option value="3">3x Wide</option>
            </select>
          </div>
        </div>
      </StudioPane>

      <StudioPane
        title="Barcode Preview"
        meta={value.trim() ? "CODE128-B" : ""}
        actions={
          value.trim() ? (
            <button type="button" onClick={download} className="ilc-btn ilc-btn-primary ilc-btn-sm">
              <Download size={14} />
              <span>Download PNG</span>
            </button>
          ) : null
        }
      >
        {value.trim() ? (
          <div style={{ padding: "0.85rem", backgroundColor: "#FFFFFF", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)", maxWidth: "100%", overflowX: "auto" }}>
            <canvas ref={canvasRef} />
          </div>
        ) : (
          <EmptyPreviewStage
            icon={<Barcode size={20} />}
            title="Barcode appears here"
            hint="Enter alphanumeric data or click Sample on the left to generate a printable barcode."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

// 54. Barcode Reader
export function BarcodeReader() {
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const decodeBarcodeFile = async (file) => {
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setScanning(true);
    setError("");
    setResult(null);

    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Could not load uploaded image."));
        el.src = url;
      });
      if (typeof window !== "undefined" && "BarcodeDetector" in window) {
        try {
          const detector = new window.BarcodeDetector();
          const detected = await detector.detect(img);
          if (detected?.[0]?.rawValue) {
            setResult({ text: detected[0].rawValue, format: detected[0].format || "barcode", engine: "BarcodeDetector" });
            setScanning(false);
            return;
          }
        } catch {}
      }
      const { BrowserMultiFormatReader } = await import("@zxing/library");
      const reader = new BrowserMultiFormatReader();
      const decoded = await reader.decodeFromImageUrl(url);
      setResult({
        text: decoded.getText(),
        format: String(decoded.getBarcodeFormat?.() ?? "Barcode"),
        engine: "ZXing MultiFormatReader",
      });
    } catch {
      setError("No readable barcode detected. Supports CODE128, EAN-13, UPC-A, Code 39, ITF, and QR.");
    } finally {
      setScanning(false);
    }
  };

  return (
    <SplitStudio>
      <StudioPane
        title="Upload Barcode Image"
        actions={
          previewUrl ? (
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => {
                if (previewUrl) URL.revokeObjectURL(previewUrl);
                setPreviewUrl("");
                setResult(null);
                setError("");
              }}
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          ) : null
        }
      >
        {previewUrl ? (
          <img src={previewUrl} alt="Barcode upload" />
        ) : (
          <UploadDropzone
            onFilesSelected={decodeBarcodeFile}
            accept="image/*"
            title="Drop or upload a product barcode image"
            hint="Decodes locally via BarcodeDetector or ZXing"
          />
        )}
      </StudioPane>

      <StudioPane
        title="Decoded Barcode Output"
        meta={result ? `${result.engine} · ${result.format}` : ""}
        bodyMode={Boolean(result || error)}
        actions={
          result ? (
            <button
              type="button"
              className="ilc-btn ilc-btn-primary ilc-btn-sm"
              onClick={() => {
                navigator.clipboard.writeText(result.text);
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              }}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          ) : null
        }
      >
        {scanning ? (
          <span style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>Decoding barcode...</span>
        ) : error ? (
          <div style={{ padding: "0.75rem", borderRadius: "var(--radius-sm)", backgroundColor: "var(--error-light)", color: "var(--error)", fontSize: "0.84rem", display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        ) : result ? (
          <div className="mono" style={{ padding: "0.85rem", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)", fontSize: "0.95rem", fontWeight: 700, wordBreak: "break-all" }}>
            {result.text}
          </div>
        ) : (
          <EmptyPreviewStage
            icon={<ScanLine size={20} />}
            title="Decoded barcode appears here"
            hint="Upload a crisp barcode image on the left to decode."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}
