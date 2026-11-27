"use client";

import { useState, useMemo, useRef } from "react";
import { Sparkles, Upload, Trash2, Copy, Check, Download, Type } from "lucide-react";
import * as helpers from "../utils/toolHelpers";
import { SplitStudio, StudioPane, EmptyPreviewStage } from "../components/SplitStudio";

function downloadTxt(content, filename) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

const BaseTextTool = ({
  placeholder,
  sampleText,
  onProcess,
  options = null,
  downloadName = "text_result.txt",
}) => {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const fileRef = useRef(null);

  const output = useMemo(() => {
    if (!text) return "";
    return onProcess(text);
  }, [text, onProcess]);

  return (
    <SplitStudio>
      <StudioPane
        title="Input / Upload Text"
        meta={text ? `${text.length.toLocaleString()} chars` : ""}
        bodyMode
        actions={
          <>
            <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => fileRef.current?.click()}>
              <Upload size={13} />
              <span>Upload</span>
            </button>
            {sampleText && (
              <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => setText(sampleText)}>
                <Sparkles size={13} />
                <span>Sample</span>
              </button>
            )}
            {text && (
              <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => setText("")}>
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.csv,.log"
              className="ilc-sr-only"
              onChange={async (e) => {
                if (e.target.files?.[0]) setText(await e.target.files[0].text());
                e.target.value = "";
              }}
            />
          </>
        }
        footer={options ? options() : null}
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          className="ilc-textarea"
          style={{ width: "100%", flex: 1, minHeight: "215px", padding: "0.75rem", fontSize: "0.9rem" }}
        />
      </StudioPane>

      <StudioPane
        title="Processed Output Preview"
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
                onClick={() => downloadTxt(output, downloadName)}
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
            className="ilc-textarea"
            style={{ width: "100%", flex: 1, minHeight: "235px", padding: "0.75rem", fontSize: "0.9rem" }}
          />
        ) : (
          <EmptyPreviewStage
            icon={<Type size={20} />}
            title="Processed text appears here"
            hint="Upload a .txt file, click Sample, or paste/type text on the left."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
};

// 41 & 42. Word Counter & Character Counter
export function WordCounter() {
  const [val, setVal] = useState("");
  const fileRef = useRef(null);

  const words = helpers.countWords(val);
  const chars = helpers.countCharacters(val, true);
  const charsNoSpace = helpers.countCharacters(val, false);
  const lines = helpers.countLines(val);
  const readingTime = words === 0 ? 0 : Math.ceil(words / 200);

  return (
    <SplitStudio>
      <StudioPane
        title="Input / Upload Text"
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
              onClick={() => setVal("ILoveConvert processes words, sentences, and reading time instantly inside your browser.")}
            >
              <Sparkles size={13} />
              <span>Sample</span>
            </button>
            {val && (
              <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => setVal("")}>
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.log"
              className="ilc-sr-only"
              onChange={async (e) => {
                if (e.target.files?.[0]) setVal(await e.target.files[0].text());
                e.target.value = "";
              }}
            />
          </>
        }
      >
        <textarea
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder="Upload a file or type/paste text to count words and characters in real time..."
          className="ilc-textarea"
          style={{ width: "100%", flex: 1, minHeight: "225px", padding: "0.75rem", fontSize: "0.92rem" }}
        />
      </StudioPane>

      <StudioPane title="Live Counts & Reading Time" bodyMode={Boolean(val)}>
        {val ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "0.7rem", textAlign: "center", alignContent: "start" }}>
            {[
              { label: "Words", val: words },
              { label: "Characters", val: chars },
              { label: "No Spaces", val: charsNoSpace },
              { label: "Lines", val: lines },
              { label: "Reading Time", val: `${readingTime} min` },
            ].map((item) => (
              <div key={item.label} style={{ padding: "0.9rem 0.65rem", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", backgroundColor: "var(--bg-surface)" }}>
                <div style={{ fontSize: "0.76rem", color: "var(--text-secondary)", marginBottom: "0.25rem" }}>
                  {item.label}
                </div>
                <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--accent)" }}>
                  {item.val}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyPreviewStage
            icon={<Type size={20} />}
            title="Live statistics appear here"
            hint="Upload a file or start typing on the left to count words, characters, and reading time."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

export function CharacterCounter() {
  return <WordCounter />;
}

// 43. Remove Duplicate Lines
export function RemoveDuplicateLines() {
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [ignoreEmpty, setIgnoreEmpty] = useState(true);

  return (
    <BaseTextTool
      placeholder="Upload a file or paste lines to remove duplicates..."
      sampleText={"image-compressor\nmerge-pdf\nimage-compressor\njson-formatter\nmerge-pdf"}
      downloadName="deduplicated.txt"
      onProcess={(input) => helpers.removeDuplicates(input, caseSensitive, ignoreEmpty)}
      options={() => (
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.84rem" }}>
            <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} />
            <span>Case Sensitive</span>
          </label>
          <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.84rem" }}>
            <input type="checkbox" checked={ignoreEmpty} onChange={(e) => setIgnoreEmpty(e.target.checked)} />
            <span>Ignore Empty Lines</span>
          </label>
        </div>
      )}
    />
  );
}

// 44. Case Converter
export function CaseConverter() {
  const [mode, setMode] = useState("title");

  return (
    <BaseTextTool
      placeholder="Type or paste text to convert letter case..."
      sampleText="everything you need to convert create and optimize"
      downloadName="converted_case.txt"
      onProcess={(input) => helpers.convertCase(input, mode)}
      options={() => (
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          {["upper", "lower", "title", "sentence", "camel"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`ilc-btn ilc-btn-sm ${mode === m ? "ilc-btn-primary" : "ilc-btn-secondary"}`}
            >
              {m === "camel" ? "camelCase" : m.toUpperCase()}
            </button>
          ))}
        </div>
      )}
    />
  );
}

// 45. Text Sorter
export function TextSorter() {
  const [order, setOrder] = useState("asc");
  const [type, setType] = useState("alpha");

  return (
    <BaseTextTool
      placeholder="Upload or paste lines to sort..."
      sampleText={"Zebra\nApple\nMango\nBanana"}
      downloadName="sorted_lines.txt"
      onProcess={(input) => helpers.sortLines(input, order, type)}
      options={() => (
        <div className="ilc-form-grid-2">
          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>
              Method
            </label>
            <select value={type} onChange={(e) => setType(e.target.value)} className="ilc-select" style={{ width: "100%", height: "35px", padding: "0 0.5rem" }}>
              <option value="alpha">Alphabetical</option>
              <option value="numeric">Numerical</option>
              <option value="length">Line Length</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 600, display: "block", marginBottom: "0.2rem" }}>
              Order
            </label>
            <select value={order} onChange={(e) => setOrder(e.target.value)} className="ilc-select" style={{ width: "100%", height: "35px", padding: "0 0.5rem" }}>
              <option value="asc">Ascending (A–Z)</option>
              <option value="desc">Descending (Z–A)</option>
            </select>
          </div>
        </div>
      )}
    />
  );
}
