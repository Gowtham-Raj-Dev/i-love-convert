"use client";

import { useState, useMemo } from "react";
import { Copy, RefreshCw, Check, Palette, Trash2, Sparkles } from "lucide-react";
import * as helpers from "../utils/toolHelpers";
import { SplitStudio, StudioPane, EmptyPreviewStage } from "../components/SplitStudio";

// 46. HEX to RGB
export function HexToRgb() {
  const [hex, setHex] = useState("");
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => (hex.trim() ? helpers.hexToRgb(hex.trim()) : null), [hex]);
  const rgbStr = parsed ? `rgb(${parsed.r}, ${parsed.g}, ${parsed.b})` : "";

  const copy = () => {
    if (!rgbStr) return;
    navigator.clipboard.writeText(rgbStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <SplitStudio>
      <StudioPane
        title="HEX Color Input"
        bodyMode
        actions={
          <>
            <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => setHex("#5B4EE8")}>
              <Sparkles size={13} />
              <span>Sample</span>
            </button>
            {hex && (
              <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => setHex("")}>
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            )}
          </>
        }
      >
        <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>Enter HEX Color Code</label>
        <input
          type="text"
          value={hex}
          onChange={(e) => setHex(e.target.value)}
          placeholder="#5B4EE8 or #0F766E"
          className="ilc-input mono"
          style={{ width: "100%", padding: "0.65rem 0.75rem", textTransform: "uppercase", fontWeight: 700, fontSize: "1rem" }}
        />
        {hex.trim() && !parsed && (
          <p style={{ fontSize: "0.82rem", color: "var(--error)" }}>Enter a valid 6-digit HEX code (e.g. #5B4EE8).</p>
        )}
      </StudioPane>

      <StudioPane
        title="RGB Preview & Value"
        bodyMode={Boolean(parsed)}
        actions={
          parsed ? (
            <button type="button" onClick={copy} className="ilc-btn ilc-btn-primary ilc-btn-sm">
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? "Copied" : "Copy RGB"}</span>
            </button>
          ) : null
        }
      >
        {parsed ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem", flex: 1 }}>
            <div style={{ flex: 1, minHeight: "140px", backgroundColor: hex.trim(), borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }} />
            <div style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", backgroundColor: "var(--bg-surface)", textAlign: "center" }}>
              <div style={{ fontSize: "0.74rem", color: "var(--text-secondary)", marginBottom: "0.2rem" }}>Converted RGB</div>
              <div className="mono" style={{ fontSize: "1.1rem", fontWeight: 700 }}>{rgbStr}</div>
            </div>
          </div>
        ) : (
          <EmptyPreviewStage
            icon={<Palette size={20} />}
            title="Color swatch & RGB appear here"
            hint="Enter a HEX color code or click Sample on the left."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

// 47. RGB to HEX
export function RgbToHex() {
  const [rgb, setRgb] = useState({ r: 91, g: 78, b: 232 });
  const [copied, setCopied] = useState(false);

  const hex = useMemo(() => helpers.rgbToHex(rgb.r, rgb.g, rgb.b), [rgb]);

  const handleSlider = (e) => {
    const { name, value } = e.target;
    setRgb((prev) => ({
      ...prev,
      [name]: Math.max(0, Math.min(255, parseInt(value, 10) || 0)),
    }));
  };

  return (
    <SplitStudio>
      <StudioPane
        title="RGB Channels"
        bodyMode
        actions={
          <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => setRgb({ r: 91, g: 78, b: 232 })}>
            <RefreshCw size={13} />
            <span>Reset</span>
          </button>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "0.95rem", justifyContent: "center", flex: 1 }}>
          {["r", "g", "b"].map((colorKey) => (
            <div key={colorKey} style={{ display: "grid", gridTemplateColumns: "22px 1fr 60px", gap: "0.65rem", alignItems: "center" }}>
              <span style={{ fontWeight: 700, textTransform: "uppercase", fontSize: "0.86rem" }}>{colorKey}</span>
              <input
                type="range"
                name={colorKey}
                min="0"
                max="255"
                value={rgb[colorKey]}
                onChange={handleSlider}
                style={{ width: "100%", accentColor: "var(--accent)" }}
              />
              <input
                type="number"
                name={colorKey}
                min="0"
                max="255"
                value={rgb[colorKey]}
                onChange={handleSlider}
                className="ilc-input"
                style={{ width: "100%", padding: "0.3rem", textAlign: "center" }}
              />
            </div>
          ))}
        </div>
      </StudioPane>

      <StudioPane
        title="HEX Preview & Value"
        bodyMode
        actions={
          <button
            type="button"
            className="ilc-btn ilc-btn-primary ilc-btn-sm"
            onClick={() => {
              navigator.clipboard.writeText(hex);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? "Copied" : "Copy HEX"}</span>
          </button>
        }
      >
        <div style={{ flex: 1, minHeight: "145px", backgroundColor: hex, borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }} />
        <div style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", backgroundColor: "var(--bg-surface)", textAlign: "center" }}>
          <div style={{ fontSize: "0.74rem", color: "var(--text-secondary)", marginBottom: "0.2rem" }}>HEX Output</div>
          <div className="mono" style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--accent)" }}>{hex}</div>
        </div>
      </StudioPane>
    </SplitStudio>
  );
}

// 48. Color Picker
export function ColorPicker() {
  const [color, setColor] = useState("#5B4EE8");
  const [copied, setCopied] = useState("");

  const copyVal = (val, key) => {
    navigator.clipboard.writeText(val);
    setCopied(key);
    setTimeout(() => setCopied(""), 1800);
  };

  const rgbVal = useMemo(() => {
    const res = helpers.hexToRgb(color) || { r: 91, g: 78, b: 232 };
    return `rgb(${res.r}, ${res.g}, ${res.b})`;
  }, [color]);

  const hslVal = useMemo(() => {
    const res = helpers.hexToRgb(color) || { r: 91, g: 78, b: 232 };
    const r = res.r / 255;
    const g = res.g / 255;
    const b = res.b / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  }, [color]);

  return (
    <SplitStudio>
      <StudioPane title="Select Color">
        <div style={{ textAlign: "center" }}>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            aria-label="Pick a color"
            style={{ width: "120px", height: "120px", border: "1px solid var(--border)", borderRadius: "20px", cursor: "pointer", padding: "5px", backgroundColor: "var(--bg-surface)" }}
          />
          <p style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: "0.65rem" }}>
            Tap swatch to open color wheel
          </p>
        </div>
      </StudioPane>

      <StudioPane title="HEX / RGB / HSL Preview" bodyMode>
        <div style={{ height: "90px", backgroundColor: color, borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
          {[
            { label: "HEX", val: color.toUpperCase() },
            { label: "RGB", val: rgbVal },
            { label: "HSL", val: hslVal },
          ].map((item) => (
            <div key={item.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", padding: "0.55rem 0.75rem", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", backgroundColor: "var(--bg-surface)" }}>
              <div style={{ minWidth: 0 }}>
                <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--text-secondary)", marginRight: "0.65rem" }}>{item.label}</span>
                <strong className="mono" style={{ fontSize: "0.86rem", wordBreak: "break-all" }}>{item.val}</strong>
              </div>
              <button type="button" onClick={() => copyVal(item.val, item.label)} className="ilc-btn ilc-btn-secondary ilc-btn-sm">
                {copied === item.label ? "Copied" : <Copy size={13} />}
              </button>
            </div>
          ))}
        </div>
      </StudioPane>
    </SplitStudio>
  );
}

// 49. Gradient Generator
export function GradientGenerator() {
  const [color1, setColor1] = useState("#5B4EE8");
  const [color2, setColor2] = useState("#0F766E");
  const [angle, setAngle] = useState(135);
  const [type, setType] = useState("linear");
  const [copied, setCopied] = useState(false);

  const cssRule =
    type === "linear"
      ? `linear-gradient(${angle}deg, ${color1}, ${color2})`
      : `radial-gradient(circle, ${color1}, ${color2})`;

  return (
    <SplitStudio>
      <StudioPane title="Gradient Settings" bodyMode>
        <div className="ilc-form-grid-2">
          <div>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.25rem" }}>Stop 1</label>
            <input type="color" value={color1} onChange={(e) => setColor1(e.target.value)} style={{ width: "100%", height: "40px", padding: "2px", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }} />
          </div>
          <div>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.25rem" }}>Stop 2</label>
            <input type="color" value={color2} onChange={(e) => setColor2(e.target.value)} style={{ width: "100%", height: "40px", padding: "2px", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }} />
          </div>
        </div>
        <div>
          <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.25rem" }}>Gradient Type</label>
          <select value={type} onChange={(e) => setType(e.target.value)} className="ilc-select" style={{ width: "100%", height: "38px", padding: "0 0.55rem" }}>
            <option value="linear">Linear Gradient</option>
            <option value="radial">Radial Gradient</option>
          </select>
        </div>
        {type === "linear" && (
          <div>
            <label style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.25rem" }}>
              <span>Angle</span>
              <span>{angle}&deg;</span>
            </label>
            <input type="range" min="0" max="360" value={angle} onChange={(e) => setAngle(parseInt(e.target.value, 10))} style={{ width: "100%", accentColor: "var(--accent)" }} />
          </div>
        )}
      </StudioPane>

      <StudioPane
        title="Gradient Preview & CSS"
        bodyMode
        actions={
          <button
            type="button"
            className="ilc-btn ilc-btn-primary ilc-btn-sm"
            onClick={() => {
              navigator.clipboard.writeText(`background: ${cssRule};`);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? "Copied CSS" : "Copy CSS"}</span>
          </button>
        }
      >
        <div style={{ flex: 1, minHeight: "160px", background: cssRule, borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }} />
        <div style={{ padding: "0.65rem 0.75rem", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", backgroundColor: "var(--bg-surface)" }}>
          <code className="mono" style={{ fontSize: "0.8rem", wordBreak: "break-all" }}>background: {cssRule};</code>
        </div>
      </StudioPane>
    </SplitStudio>
  );
}

// 50. Palette Generator
export function PaletteGenerator() {
  const [baseColor, setBaseColor] = useState("#5B4EE8");
  const [mode, setMode] = useState("monochromatic");
  const [randomPalette, setRandomPalette] = useState(() => helpers.generateRandomPalette("random", "#5B4EE8"));
  const [copiedIndex, setCopiedIndex] = useState(null);

  const colors = useMemo(() => {
    if (mode === "random") return randomPalette;
    return helpers.generateRandomPalette(mode, baseColor);
  }, [mode, baseColor, randomPalette]);

  const regenerate = () => {
    if (mode === "random") {
      setRandomPalette(helpers.generateRandomPalette("random", baseColor));
    } else {
      setBaseColor(
        helpers.rgbToHex(Math.floor(Math.random() * 256), Math.floor(Math.random() * 256), Math.floor(Math.random() * 256))
      );
    }
  };

  return (
    <SplitStudio>
      <StudioPane
        title="Palette Controls"
        bodyMode
        actions={
          <button type="button" onClick={regenerate} className="ilc-btn ilc-btn-primary ilc-btn-sm">
            <RefreshCw size={13} />
            <span>{mode === "random" ? "Shuffle" : "Randomize"}</span>
          </button>
        }
      >
        <div>
          <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.25rem" }}>Base Color</label>
          <input type="color" value={baseColor} onChange={(e) => setBaseColor(e.target.value)} style={{ width: "100%", height: "44px", padding: "3px", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }} />
        </div>
        <div>
          <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.25rem" }}>Harmony Rule</label>
          <select
            value={mode}
            onChange={(e) => {
              const nextMode = e.target.value;
              setMode(nextMode);
              if (nextMode === "random") setRandomPalette(helpers.generateRandomPalette("random", baseColor));
            }}
            className="ilc-select"
            style={{ width: "100%", height: "38px", padding: "0 0.55rem" }}
          >
            <option value="monochromatic">Monochromatic</option>
            <option value="analogous">Analogous</option>
            <option value="complementary">Complementary</option>
            <option value="triadic">Triadic</option>
            <option value="random">Randomized</option>
          </select>
        </div>
      </StudioPane>

      <StudioPane title="Generated Swatches" meta={`${colors.length} colors`} bodyMode>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(95px, 1fr))", gap: "0.65rem", alignContent: "start" }}>
          {colors.map((c, idx) => (
            <div key={idx} style={{ textAlign: "center" }}>
              <div style={{ height: "90px", backgroundColor: c, borderRadius: "var(--radius-sm)", border: "1px solid var(--border)", marginBottom: "0.35rem" }} />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(c);
                  setCopiedIndex(idx);
                  setTimeout(() => setCopiedIndex(null), 1600);
                }}
                className="ilc-btn ilc-btn-secondary ilc-btn-sm mono"
                style={{ width: "100%" }}
              >
                {copiedIndex === idx ? "Copied" : c}
              </button>
            </div>
          ))}
        </div>
      </StudioPane>
    </SplitStudio>
  );
}
