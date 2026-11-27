"use client";

import { useState, useRef } from "react";
import { AlertTriangle, Sparkles, Upload, Trash2, Copy, Check, Download, Code2, CheckCircle2 } from "lucide-react";
import * as helpers from "../utils/toolHelpers";
import { SplitStudio, StudioPane, EmptyPreviewStage } from "../components/SplitStudio";

function triggerDownloadText(content, filename, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

const BaseDevTool = ({
  inputPlaceholder,
  sampleInput,
  onProcess,
  outputLabel = "Output Preview",
  downloadName = "output.txt",
  showLanguageSelect = false,
  accept = ".txt,.json,.html,.css,.js,.xml,.sql,.md",
}) => {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [lang, setLang] = useState("html");
  const [copied, setCopied] = useState(false);
  const fileRef = useRef(null);

  const runProcess = (nextInput = input, nextLang = lang) => {
    setError("");
    if (!nextInput.trim()) {
      setOutput("");
      return;
    }
    try {
      setOutput(onProcess(nextInput, nextLang));
    } catch (e) {
      setError(e?.message || "Could not process input.");
      setOutput("");
    }
  };

  const handleFile = async (file) => {
    if (!file) return;
    const text = await file.text();
    setInput(text);
    runProcess(text, lang);
  };

  return (
    <SplitStudio>
      <StudioPane
        title="Input / Upload Code"
        meta={input ? `${input.length.toLocaleString()} chars` : ""}
        bodyMode
        actions={
          <>
            <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => fileRef.current?.click()}>
              <Upload size={13} />
              <span>Upload</span>
            </button>
            {sampleInput && (
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  setInput(sampleInput);
                  runProcess(sampleInput, lang);
                }}
              >
                <Sparkles size={13} />
                <span>Sample</span>
              </button>
            )}
            {input && (
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  setInput("");
                  setOutput("");
                  setError("");
                }}
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept={accept}
              className="ilc-sr-only"
              onChange={(e) => {
                if (e.target.files?.[0]) handleFile(e.target.files[0]);
                e.target.value = "";
              }}
            />
          </>
        }
        footer={
          <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap", alignItems: "center" }}>
            {showLanguageSelect && (
              <select
                value={lang}
                onChange={(e) => {
                  const next = e.target.value;
                  setLang(next);
                  runProcess(input, next);
                }}
                className="ilc-select"
                style={{ height: "36px", padding: "0 0.55rem", fontSize: "0.82rem" }}
              >
                <option value="html">HTML</option>
                <option value="css">CSS</option>
                <option value="javascript">JavaScript</option>
              </select>
            )}
            <button type="button" onClick={() => runProcess()} className="ilc-btn ilc-btn-primary ilc-btn-sm" disabled={!input.trim()}>
              Run &amp; Preview Output
            </button>
          </div>
        }
      >
        <textarea
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            runProcess(e.target.value, lang);
          }}
          onDrop={async (e) => {
            if (e.dataTransfer?.files?.[0]) {
              e.preventDefault();
              await handleFile(e.dataTransfer.files[0]);
            }
          }}
          placeholder={inputPlaceholder}
          className="ilc-textarea mono"
          style={{ width: "100%", flex: 1, minHeight: "225px", padding: "0.75rem", fontSize: "0.82rem" }}
        />
        {error && (
          <div style={{ padding: "0.65rem 0.75rem", backgroundColor: "var(--error-light)", borderRadius: "var(--radius-sm)", color: "var(--error)", display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.82rem" }}>
            <AlertTriangle size={15} />
            <span>{error}</span>
          </div>
        )}
      </StudioPane>

      <StudioPane
        title={outputLabel}
        meta={output ? `${output.length.toLocaleString()} chars` : ""}
        bodyMode={Boolean(output)}
        actions={
          output ? (
            <>
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  navigator.clipboard.writeText(output);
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
                onClick={() => triggerDownloadText(output, downloadName)}
              >
                <Download size={14} />
                <span>Download</span>
              </button>
            </>
          ) : null
        }
      >
        {output ? (
          <textarea
            readOnly
            value={output}
            className="ilc-textarea mono"
            style={{ width: "100%", flex: 1, minHeight: "240px", padding: "0.75rem", fontSize: "0.82rem" }}
          />
        ) : (
          <EmptyPreviewStage
            icon={<Code2 size={20} />}
            title="Output preview appears here"
            hint="Upload a file, click Sample, or paste/type code on the left to inspect and copy."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
};

// 26. JSON Formatter
export function JsonFormatter() {
  return (
    <BaseDevTool
      accept=".json,.txt"
      inputPlaceholder='{"name":"ILoveConvert","features":["fast","private"]}'
      sampleInput='{"studio":"ILoveConvert","tools":54,"categories":["image","pdf","dev"]}'
      onProcess={(input) => JSON.stringify(JSON.parse(input), null, 2)}
      outputLabel="Beautified JSON Preview"
      downloadName="formatted.json"
    />
  );
}

// 27. JSON Validator
export function JsonValidator() {
  const [val, setVal] = useState("");
  const [status, setStatus] = useState(null);
  const fileRef = useRef(null);

  const validate = (target = val) => {
    if (!target.trim()) {
      setStatus(null);
      return;
    }
    try {
      const parsed = JSON.parse(target);
      const keys = Array.isArray(parsed)
        ? `${parsed.length} array items`
        : typeof parsed === "object" && parsed !== null
        ? `${Object.keys(parsed).length} top-level keys`
        : typeof parsed;
      setStatus({ success: true, message: `Valid JSON (RFC 8259) — ${keys}.`, formatted: JSON.stringify(parsed, null, 2) });
    } catch (e) {
      setStatus({ success: false, message: `Invalid JSON: ${e.message}`, formatted: "" });
    }
  };

  return (
    <SplitStudio>
      <StudioPane
        title="Input / Upload JSON"
        meta={val ? `${val.length} chars` : ""}
        bodyMode
        actions={
          <>
            <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => fileRef.current?.click()}>
              <Upload size={13} />
              <span>Upload</span>
            </button>
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => {
                const s = '{\n  "studio": "ILoveConvert",\n  "private": true\n}';
                setVal(s);
                validate(s);
              }}
            >
              <Sparkles size={13} />
              <span>Sample</span>
            </button>
            {val && (
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  setVal("");
                  setStatus(null);
                }}
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept=".json,.txt"
              className="ilc-sr-only"
              onChange={async (e) => {
                if (e.target.files?.[0]) {
                  const t = await e.target.files[0].text();
                  setVal(t);
                  validate(t);
                }
                e.target.value = "";
              }}
            />
          </>
        }
        footer={
          <button type="button" onClick={() => validate()} className="ilc-btn ilc-btn-primary ilc-btn-sm" disabled={!val.trim()}>
            Validate JSON
          </button>
        }
      >
        <textarea
          value={val}
          onChange={(e) => {
            setVal(e.target.value);
            validate(e.target.value);
          }}
          placeholder="Drop a .json file or paste JSON here to validate..."
          className="ilc-textarea mono"
          style={{ width: "100%", flex: 1, minHeight: "225px", padding: "0.75rem", fontSize: "0.84rem" }}
        />
      </StudioPane>

      <StudioPane title="Validation Report" bodyMode={Boolean(status)}>
        {status ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem", flex: 1 }}>
            <div
              style={{
                padding: "0.85rem 1rem",
                borderRadius: "var(--radius-sm)",
                border: `1px solid ${status.success ? "var(--success)" : "var(--error)"}`,
                backgroundColor: status.success ? "var(--success-light)" : "var(--error-light)",
                color: status.success ? "var(--success)" : "var(--error)",
                fontSize: "0.88rem",
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              {status.success ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
              <span>{status.message}</span>
            </div>
            {status.formatted && (
              <textarea
                readOnly
                value={status.formatted}
                className="ilc-textarea mono"
                style={{ width: "100%", flex: 1, minHeight: "180px", padding: "0.75rem", fontSize: "0.8rem" }}
              />
            )}
          </div>
        ) : (
          <EmptyPreviewStage
            icon={<CheckCircle2 size={20} />}
            title="Validation result appears here"
            hint="Upload or paste JSON on the left to verify structure and syntax."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

// 28. HTML Minifier
export function HtmlMinifier() {
  return (
    <BaseDevTool
      accept=".html,.htm,.txt"
      inputPlaceholder="<!-- Comment -->\n<div class='container'>\n  <p>Hello World</p>\n</div>"
      sampleInput={`<!-- Studio Header -->\n<div class="card">\n  <h1>ILoveConvert</h1>\n  <p>Private browser tools</p>\n</div>`}
      onProcess={(input) => helpers.minifyHTML(input)}
      outputLabel="Minified HTML Preview"
      downloadName="minified.html"
    />
  );
}

// 29. CSS Minifier
export function CssMinifier() {
  return (
    <BaseDevTool
      accept=".css,.txt"
      inputPlaceholder="body {\n  margin: 0;\n}"
      sampleInput={`/* Theme Card */\n.card {\n  background: #ffffff;\n  padding: 24px;\n  border-radius: 12px;\n}`}
      onProcess={(input) => helpers.minifyCSS(input)}
      outputLabel="Minified CSS Preview"
      downloadName="minified.css"
    />
  );
}

// 30. JS Minifier
export function JsMinifier() {
  return (
    <BaseDevTool
      accept=".js,.mjs,.txt"
      inputPlaceholder="function hello() {\n  console.log('Hello');\n}"
      sampleInput={`// Greet helper\nfunction greet(name) {\n  const url = "https://iloveconvert.codelove.in";\n  return \`Hello \${name} from \${url}\`;\n}`}
      onProcess={(input) => helpers.minifyJS(input)}
      outputLabel="Minified JavaScript Preview"
      downloadName="minified.js"
    />
  );
}

// 31. Base64 Encoder
export function Base64Encoder() {
  return (
    <BaseDevTool
      inputPlaceholder="Type text to encode to Base64..."
      sampleInput="ILoveConvert Studio — zero uploads!"
      onProcess={(input) => btoa(unescape(encodeURIComponent(input)))}
      outputLabel="Encoded Base64 Preview"
      downloadName="encoded_base64.txt"
    />
  );
}

// 32. Base64 Decoder
export function Base64Decoder() {
  return (
    <BaseDevTool
      inputPlaceholder="Paste Base64 string to decode..."
      sampleInput="SUxvdmVDb252ZXJ0IFN0dWRpbyDigJQgMTAlJSBicm93c2VyIGJhc2Vk"
      onProcess={(input) => decodeURIComponent(escape(atob(input.trim())))}
      outputLabel="Decoded Text Preview"
      downloadName="decoded_text.txt"
    />
  );
}

// 33. URL Encoder
export function UrlEncoder() {
  return (
    <BaseDevTool
      inputPlaceholder="https://example.com/search?query=hello world"
      sampleInput="https://iloveconvert.codelove.in/tools/?q=compress pdf & image"
      onProcess={(input) => encodeURIComponent(input)}
      outputLabel="Encoded URL Preview"
      downloadName="encoded_url.txt"
    />
  );
}

// 34. URL Decoder
export function UrlDecoder() {
  return (
    <BaseDevTool
      inputPlaceholder="https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dhello%20world"
      sampleInput="https%3A%2F%2Filoveconvert.codelove.in%2Ftools%2F%3Fq%3Dpdf%20merge"
      onProcess={(input) => decodeURIComponent(input)}
      outputLabel="Decoded URL Preview"
      downloadName="decoded_url.txt"
    />
  );
}

// 35. JWT Decoder
export function JwtDecoder() {
  return (
    <BaseDevTool
      inputPlaceholder="Paste JSON Web Token (header.payload.signature)..."
      sampleInput="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhcHAiOiJJTG92ZUNvbnZlcnQiLCJyb2xlIjoic3R1ZGlvIn0.signature"
      onProcess={(input) => {
        const parts = input.trim().split(".");
        if (parts.length !== 3) {
          throw new Error("Invalid JWT layout. Expected header.payload.signature separated by '.'");
        }
        const decodeB64Url = (segment) => {
          const b64 = segment.replace(/-/g, "+").replace(/_/g, "/");
          const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
          return JSON.parse(decodeURIComponent(escape(atob(padded))));
        };
        return JSON.stringify(
          { Header: decodeB64Url(parts[0]), Payload: decodeB64Url(parts[1]) },
          null,
          2
        );
      }}
      outputLabel="Decoded JWT Preview"
      downloadName="jwt_claims.json"
    />
  );
}

// 36. Regex Tester
export function RegexTester() {
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("");
  const [matches, setMatches] = useState([]);
  const [error, setError] = useState("");

  const runTest = (p = pattern, f = flags, t = text) => {
    setError("");
    if (!p || !t) {
      setMatches([]);
      return;
    }
    try {
      const regex = new RegExp(p, f);
      const items = [];
      if (f.includes("g")) {
        let match;
        while ((match = regex.exec(t)) !== null) {
          items.push({ text: match[0], index: match.index });
          if (match.index === regex.lastIndex) regex.lastIndex++;
        }
      } else {
        const match = regex.exec(t);
        if (match) items.push({ text: match[0], index: match.index });
      }
      setMatches(items);
    } catch (e) {
      setError(e?.message || "Invalid Regular Expression syntax.");
      setMatches([]);
    }
  };

  return (
    <SplitStudio>
      <StudioPane
        title="Pattern & Test Input"
        bodyMode
        actions={
          <>
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => {
                const p = "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}";
                const f = "g";
                const t = "Contact gowtham@codelove.in or studio@example.org today.";
                setPattern(p);
                setFlags(f);
                setText(t);
                runTest(p, f, t);
              }}
            >
              <Sparkles size={13} />
              <span>Sample</span>
            </button>
            {(pattern || text) && (
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  setPattern("");
                  setText("");
                  setMatches([]);
                  setError("");
                }}
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            )}
          </>
        }
      >
        <div className="ilc-form-grid-2">
          <div>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>
              RegEx Pattern
            </label>
            <input
              type="text"
              value={pattern}
              onChange={(e) => {
                setPattern(e.target.value);
                runTest(e.target.value, flags, text);
              }}
              placeholder="e.g. [a-zA-Z]+"
              className="ilc-input mono"
              style={{ width: "100%", padding: "0.48rem 0.65rem" }}
            />
          </div>
          <div>
            <label style={{ fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>
              Flags
            </label>
            <input
              type="text"
              value={flags}
              onChange={(e) => {
                setFlags(e.target.value);
                runTest(pattern, e.target.value, text);
              }}
              placeholder="g, i, m"
              className="ilc-input mono"
              style={{ width: "100%", padding: "0.48rem 0.65rem" }}
            />
          </div>
        </div>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            runTest(pattern, flags, e.target.value);
          }}
          placeholder="Type or paste text to match against..."
          className="ilc-textarea mono"
          style={{ width: "100%", flex: 1, minHeight: "175px", padding: "0.65rem" }}
        />
        {error && (
          <div style={{ padding: "0.65rem", borderRadius: "var(--radius-sm)", backgroundColor: "var(--error-light)", color: "var(--error)", fontSize: "0.82rem" }}>
            {error}
          </div>
        )}
      </StudioPane>

      <StudioPane
        title="Regex Matches"
        meta={pattern && text ? `${matches.length} found` : ""}
        bodyMode={Boolean(pattern && text)}
      >
        {pattern && text ? (
          matches.length > 0 ? (
            <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", alignContent: "flex-start" }}>
              {matches.map((m, idx) => (
                <span
                  key={idx}
                  className="mono"
                  style={{
                    padding: "0.28rem 0.55rem",
                    border: "1px solid var(--accent-border)",
                    borderRadius: "6px",
                    backgroundColor: "var(--accent-light)",
                    fontSize: "0.8rem",
                  }}
                >
                  &ldquo;{m.text}&rdquo; @ {m.index}
                </span>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>No matches in test text.</p>
          )
        ) : (
          <EmptyPreviewStage
            icon={<Code2 size={20} />}
            title="Regex matches appear here"
            hint="Enter a RegEx pattern and test text (or click Sample) on the left."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

// 37. Code Beautifier
export function CodeBeautifier() {
  return (
    <BaseDevTool
      inputPlaceholder="body{margin:0;padding:0;} div{color:#5B4EE8;}"
      sampleInput="body{margin:0;padding:0;background:#F8F8F6;} .btn{color:#ffffff;padding:12px;}"
      showLanguageSelect
      onProcess={(input, lang) => {
        if (lang === "css") {
          return input
            .replace(/\{/g, " {\n  ")
            .replace(/;/g, ";\n  ")
            .replace(/\s*\}\s*/g, "\n}\n\n")
            .trim();
        }
        if (lang === "html") return helpers.formatXML(input);
        return input.replace(/;/g, ";\n").replace(/{/g, " {\n  ").replace(/}/g, "\n}").trim();
      }}
      outputLabel="Beautified Code Preview"
      downloadName="beautified_code.txt"
    />
  );
}

// 38. XML Formatter
export function XmlFormatter() {
  return (
    <BaseDevTool
      accept=".xml,.svg,.txt"
      inputPlaceholder="<root><child name='value'/></root>"
      sampleInput="<studio name='ILoveConvert'><tools count='54'><category>Document</category></tools></studio>"
      onProcess={(input) => helpers.formatXML(input)}
      outputLabel="Formatted XML Preview"
      downloadName="formatted.xml"
    />
  );
}

// 39. SQL Formatter
export function SqlFormatter() {
  return (
    <BaseDevTool
      accept=".sql,.txt"
      inputPlaceholder="select * from users where id=1 group by role"
      sampleInput="select id, name, category from studio_tools where active = 1 order by name limit 10"
      onProcess={(input) => helpers.formatSQL(input)}
      outputLabel="Formatted SQL Preview"
      downloadName="query.sql"
    />
  );
}

// 40. Markdown Previewer
export function MarkdownPreviewer() {
  const [md, setMd] = useState("");
  const [copied, setCopied] = useState(false);
  const fileRef = useRef(null);

  const parseMarkdown = (raw) => {
    if (!raw) return "";
    return raw
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/^### (.*$)/gim, "<h3>$1</h3>")
      .replace(/^## (.*$)/gim, "<h2>$1</h2>")
      .replace(/^# (.*$)/gim, "<h1>$1</h1>")
      .replace(/^- (.*$)/gim, "<li>$1</li>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(
        /```([\s\S]*?)```/gm,
        '<pre style="background:var(--bg-surface);padding:0.75rem;border-radius:8px;overflow:auto;margin:0.75rem 0;border:1px solid var(--border)"><code>$1</code></pre>'
      )
      .replace(/`([^`]+)`/g, '<code style="background:var(--bg-surface);padding:0.1rem 0.35rem;border-radius:4px">$1</code>')
      .replace(/\n/g, "<br/>");
  };

  const renderedHtml = parseMarkdown(md);

  return (
    <SplitStudio>
      <StudioPane
        title="Markdown Input / Upload"
        meta={md ? `${md.length} chars` : ""}
        bodyMode
        actions={
          <>
            <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => fileRef.current?.click()}>
              <Upload size={13} />
              <span>Upload</span>
            </button>
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() =>
                setMd("# ILoveConvert Markdown\n\nPreview **bold**, *italics*, and code live.\n\n- Browser-only rendering\n- Clean Light & Dark themes\n\n```js\nconst site = 'ILoveConvert';\n```")
              }
            >
              <Sparkles size={13} />
              <span>Sample</span>
            </button>
            {md && (
              <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => setMd("")}>
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept=".md,.txt"
              className="ilc-sr-only"
              onChange={async (e) => {
                if (e.target.files?.[0]) setMd(await e.target.files[0].text());
                e.target.value = "";
              }}
            />
          </>
        }
      >
        <textarea
          value={md}
          onChange={(e) => setMd(e.target.value)}
          placeholder="Write Markdown (# Heading, **bold**, lists) or upload a .md file..."
          className="ilc-textarea mono"
          style={{ width: "100%", flex: 1, minHeight: "235px", padding: "0.75rem", fontSize: "0.82rem" }}
        />
      </StudioPane>

      <StudioPane
        title="Rendered HTML Preview"
        bodyMode={Boolean(renderedHtml)}
        actions={
          renderedHtml ? (
            <>
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  navigator.clipboard.writeText(renderedHtml);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                }}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? "Copied" : "Copy HTML"}</span>
              </button>
              <button
                type="button"
                className="ilc-btn ilc-btn-primary ilc-btn-sm"
                onClick={() => triggerDownloadText(renderedHtml, "markdown_export.html", "text/html")}
              >
                <Download size={14} />
                <span>Download HTML</span>
              </button>
            </>
          ) : null
        }
      >
        {renderedHtml ? (
          <div
            style={{
              padding: "0.9rem",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-sm)",
              flex: 1,
              minHeight: "235px",
              backgroundColor: "var(--bg-surface)",
              color: "var(--text-primary)",
              overflow: "auto",
              lineHeight: 1.65,
            }}
            dangerouslySetInnerHTML={{ __html: renderedHtml }}
          />
        ) : (
          <EmptyPreviewStage
            icon={<Code2 size={20} />}
            title="Rendered Markdown appears here"
            hint="Upload a .md file, click Sample, or type Markdown on the left."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}
