"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Clock, Download, FileUp, GitCompare, Hash, RefreshCw, Sparkles, Table, Trash2 } from "lucide-react";
import UploadDropzone from "../components/UploadDropzone";
import { SplitStudio, StudioPane, EmptyPreviewStage } from "../components/SplitStudio";
import { formatBytes } from "../lib/quickDropDetect";
import { CopyButton, ErrorNote, Field, Segmented, downloadText } from "./extraShared";

/* ====================================================================== */
/* Hash Generator                                                          */
/* ====================================================================== */

const MD5_S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
const MD5_K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0);

function md5(bytes) {
  const len = bytes.length;
  const nBlocks = ((len + 8) >>> 6) + 1;
  const words = new Uint32Array(nBlocks * 16);
  for (let i = 0; i < len; i++) words[i >> 2] |= bytes[i] << ((i % 4) * 8);
  words[len >> 2] |= 0x80 << ((len % 4) * 8);
  const bitLen = len * 8;
  words[nBlocks * 16 - 2] = bitLen >>> 0;
  words[nBlocks * 16 - 1] = Math.floor(bitLen / 2 ** 32);
  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;
  for (let blk = 0; blk < nBlocks; blk++) {
    let A = a0;
    let B = b0;
    let C = c0;
    let D = d0;
    const base = blk * 16;
    for (let i = 0; i < 64; i++) {
      let F;
      let g;
      if (i < 16) {
        F = (B & C) | (~B & D);
        g = i;
      } else if (i < 32) {
        F = (D & B) | (~D & C);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * i) % 16;
      }
      F = (F + A + MD5_K[i] + words[base + g]) >>> 0;
      A = D;
      D = C;
      C = B;
      B = (B + ((F << MD5_S[i]) | (F >>> (32 - MD5_S[i])))) >>> 0;
    }
    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }
  return [a0, b0, c0, d0]
    .map((v) => [0, 8, 16, 24].map((s) => ((v >>> s) & 255).toString(16).padStart(2, "0")).join(""))
    .join("");
}

const toHexStr = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");

async function allHashes(bytes) {
  const out = { "MD5": md5(bytes) };
  for (const algo of ["SHA-1", "SHA-256", "SHA-384", "SHA-512"]) {
    out[algo] = toHexStr(await crypto.subtle.digest(algo, bytes));
  }
  return out;
}

export function HashGenerator() {
  const [mode, setMode] = useState("text");
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [hashes, setHashes] = useState(null);
  const [upper, setUpper] = useState(false);
  const [compare, setCompare] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (mode !== "text") return;
    let alive = true;
    if (!text) {
      setHashes(null);
      return;
    }
    allHashes(new TextEncoder().encode(text)).then((h) => alive && setHashes(h));
    return () => {
      alive = false;
    };
  }, [text, mode]);

  const onFile = async (f) => {
    setError("");
    setFile(f);
    setHashes(null);
    if (f.size > 1024 * 1024 * 1024) {
      setError("Files over 1 GB are too big to hash in the browser.");
      return;
    }
    setBusy(true);
    try {
      setHashes(await allHashes(new Uint8Array(await f.arrayBuffer())));
    } catch (e) {
      setError(e?.message || "Could not read this file.");
    } finally {
      setBusy(false);
    }
  };

  const cmp = compare.trim().toLowerCase();
  const match = cmp && hashes ? Object.entries(hashes).find(([, v]) => v === cmp)?.[0] : null;

  return (
    <SplitStudio>
      <StudioPane title="Input" bodyMode>
        <Segmented
          ariaLabel="Input type"
          value={mode}
          onChange={(v) => {
            setMode(v);
            setHashes(null);
            setFile(null);
          }}
          options={[
            { value: "text", label: "Text" },
            { value: "file", label: "File" },
          ]}
        />
        {mode === "text" ? (
          <textarea
            className="ilc-textarea mono tk-textarea"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste text to hash..."
            style={{ minHeight: 200 }}
          />
        ) : file ? (
          <div className="tk-file-chip">
            <FileUp size={18} />
            <span>
              {file.name} <span className="tk-muted">({formatBytes(file.size)})</span>
            </span>
            <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => {
              setFile(null);
              setHashes(null);
            }}>
              Change
            </button>
          </div>
        ) : (
          <UploadDropzone onFilesSelected={(f) => onFile(Array.isArray(f) ? f[0] : f)} title="Drop any file to get its checksums" hint="The file is read on your device only." />
        )}
        <Field label="Compare with a known hash (optional)">
          <input className="ilc-input tk-input mono" value={compare} onChange={(e) => setCompare(e.target.value)} placeholder="Paste a hash to check it" />
        </Field>
        {cmp && hashes ? (
          <div className={`tk-note ${match ? "is-good" : "is-error"}`}>{match ? `Match: this is the ${match} hash.` : "No match with any hash above."}</div>
        ) : null}
        <ErrorNote>{error}</ErrorNote>
      </StudioPane>

      <StudioPane
        title="Hashes"
        bodyMode={Boolean(hashes)}
        actions={
          hashes ? (
            <label className="tk-check">
              <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />
              <span>UPPER CASE</span>
            </label>
          ) : null
        }
      >
        {hashes ? (
          <div className="tk-kv-list">
            {Object.entries(hashes).map(([k, v]) => {
              const val = upper ? v.toUpperCase() : v;
              return (
                <div key={k} className={`tk-kv ${match === k ? "is-match" : ""}`}>
                  <div className="tk-kv-head">
                    <strong>{k}</strong>
                    <CopyButton text={val} />
                  </div>
                  <code className="tk-kv-val">{val}</code>
                </div>
              );
            })}
          </div>
        ) : busy ? (
          <span className="tk-muted">Reading file...</span>
        ) : (
          <EmptyPreviewStage icon={<Hash size={20} />} title="Hashes appear here" hint="Type text or drop a file to see MD5, SHA-1, SHA-256, SHA-384, and SHA-512." />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

/* ====================================================================== */
/* UUID Generator                                                          */
/* ====================================================================== */

function uuidv4() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = toHexStr(b);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function UuidGenerator() {
  const [count, setCount] = useState(10);
  const [upper, setUpper] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [braces, setBraces] = useState(false);
  const [raw, setRaw] = useState([]);

  const make = (n = count) => setRaw(Array.from({ length: Math.min(1000, Math.max(1, n)) }, uuidv4));
  useEffect(() => {
    make(10);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const list = raw.map((u) => {
    let v = hyphens ? u : u.replace(/-/g, "");
    if (upper) v = v.toUpperCase();
    return braces ? `{${v}}` : v;
  });
  const text = list.join("\n");

  return (
    <SplitStudio>
      <StudioPane
        title="Options"
        bodyMode
        footer={
          <button type="button" className="ilc-btn ilc-btn-primary" onClick={() => make()}>
            <RefreshCw size={16} />
            <span>Generate {count} UUID{count === 1 ? "" : "s"}</span>
          </button>
        }
      >
        <Field label="How many" value={count}>
          <input type="range" min="1" max="200" value={Math.min(count, 200)} onChange={(e) => setCount(Number(e.target.value))} />
        </Field>
        <Field label="Or type a number (up to 1000)">
          <input type="number" min="1" max="1000" className="ilc-input tk-input" value={count} onChange={(e) => setCount(Math.min(1000, Math.max(1, Number(e.target.value) || 1)))} />
        </Field>
        <div className="tk-check-list">
          <label className="tk-check">
            <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />
            <span>UPPER CASE</span>
          </label>
          <label className="tk-check">
            <input type="checkbox" checked={hyphens} onChange={(e) => setHyphens(e.target.checked)} />
            <span>Dashes (-)</span>
          </label>
          <label className="tk-check">
            <input type="checkbox" checked={braces} onChange={(e) => setBraces(e.target.checked)} />
            <span>Curly braces {"{ }"}</span>
          </label>
        </div>
        {list[0] ? (
          <div className="tk-big-value">
            <code>{list[0]}</code>
            <CopyButton text={list[0]} />
          </div>
        ) : null}
      </StudioPane>
      <StudioPane
        title="UUIDs"
        meta={`${list.length} generated`}
        bodyMode
        actions={
          <>
            <CopyButton text={text} label="Copy all" />
            <button type="button" className="ilc-btn ilc-btn-primary ilc-btn-sm" onClick={() => downloadText(text, "uuids.txt")}>
              <Download size={14} />
              <span>Download</span>
            </button>
          </>
        }
      >
        <textarea readOnly className="ilc-textarea mono tk-textarea" value={text} style={{ minHeight: 300 }} />
      </StudioPane>
    </SplitStudio>
  );
}

/* ====================================================================== */
/* Password Generator                                                      */
/* ====================================================================== */

const SETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/~",
};
const SIMILAR = /[Il1O0o|`'"]/g;

function randInt(max) {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  let x;
  do {
    crypto.getRandomValues(buf);
    x = buf[0];
  } while (x >= limit);
  return x % max;
}

function makePassword(len, opts) {
  const pools = Object.keys(SETS)
    .filter((k) => opts[k])
    .map((k) => (opts.noSimilar ? SETS[k].replace(SIMILAR, "") : SETS[k]));
  if (!pools.length) return "";
  const all = pools.join("");
  const chars = pools.map((p) => p[randInt(p.length)]);
  while (chars.length < len) chars.push(all[randInt(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.slice(0, len).join("");
}

function strength(len, opts) {
  const pool = Object.keys(SETS)
    .filter((k) => opts[k])
    .reduce((a, k) => a + (opts.noSimilar ? SETS[k].replace(SIMILAR, "") : SETS[k]).length, 0);
  const bits = pool ? Math.round(len * Math.log2(pool)) : 0;
  if (bits >= 100) return { bits, label: "Very strong", level: 4 };
  if (bits >= 75) return { bits, label: "Strong", level: 3 };
  if (bits >= 50) return { bits, label: "Okay", level: 2 };
  return { bits, label: "Weak", level: 1 };
}

export function PasswordGenerator() {
  const [len, setLen] = useState(16);
  const [opts, setOpts] = useState({ upper: true, lower: true, digits: true, symbols: true, noSimilar: true });
  const [count, setCount] = useState(5);
  const [main, setMain] = useState("");
  const [more, setMore] = useState([]);

  const regen = (l = len, o = opts, c = count) => {
    setMain(makePassword(l, o));
    setMore(Array.from({ length: c }, () => makePassword(l, o)));
  };
  useEffect(() => {
    regen();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const s = strength(len, opts);
  const toggle = (k) => {
    const next = { ...opts, [k]: !opts[k] };
    if (!next.upper && !next.lower && !next.digits && !next.symbols) return;
    setOpts(next);
    regen(len, next);
  };

  return (
    <SplitStudio>
      <StudioPane title="Your password" bodyMode>
        <div className="tk-password">
          <code className="mono">{main}</code>
          <div className="tk-password-actions">
            <button type="button" className="ilc-icon-btn" aria-label="New password" onClick={() => regen()}>
              <RefreshCw size={16} />
            </button>
            <CopyButton text={main} label="Copy" className="ilc-btn ilc-btn-primary ilc-btn-sm" />
          </div>
        </div>
        <div className={`tk-strength level-${s.level}`}>
          <div className="tk-strength-bars">
            {[1, 2, 3, 4].map((n) => (
              <span key={n} className={n <= s.level ? "is-on" : ""} />
            ))}
          </div>
          <span>
            {s.label} &middot; about {s.bits} bits
          </span>
        </div>
        <Field label="Length" value={`${len} characters`}>
          <input
            type="range"
            min="6"
            max="64"
            value={len}
            onChange={(e) => {
              const l = Number(e.target.value);
              setLen(l);
              regen(l);
            }}
          />
        </Field>
        <div className="tk-check-list">
          {[
            ["upper", "A-Z"],
            ["lower", "a-z"],
            ["digits", "0-9"],
            ["symbols", "!@#$"],
            ["noSimilar", "Skip look-alikes (I, l, 1, O, 0)"],
          ].map(([k, label]) => (
            <label key={k} className="tk-check">
              <input type="checkbox" checked={opts[k]} onChange={() => toggle(k)} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </StudioPane>
      <StudioPane
        title="More passwords"
        bodyMode
        actions={<CopyButton text={more.join("\n")} label="Copy all" />}
        footer={
          <Field label="How many" value={count}>
            <input
              type="range"
              min="1"
              max="30"
              value={count}
              onChange={(e) => {
                const c = Number(e.target.value);
                setCount(c);
                setMore(Array.from({ length: c }, () => makePassword(len, opts)));
              }}
            />
          </Field>
        }
      >
        <div className="tk-kv-list">
          {more.map((p, i) => (
            <div key={`${p}-${i}`} className="tk-kv is-row">
              <code className="tk-kv-val">{p}</code>
              <CopyButton text={p} label="" className="ilc-icon-btn tk-icon-sm" />
            </div>
          ))}
        </div>
      </StudioPane>
    </SplitStudio>
  );
}

/* ====================================================================== */
/* CSV helpers                                                             */
/* ====================================================================== */

function detectDelimiter(text) {
  const first = text.split(/\r?\n/).find((l) => l.trim()) || "";
  const cands = [",", ";", "\t", "|"];
  let best = ",";
  let bestN = 0;
  for (const d of cands) {
    let n = 0;
    let q = false;
    for (const ch of first) {
      if (ch === '"') q = !q;
      else if (!q && ch === d) n++;
    }
    if (n > bestN) {
      bestN = n;
      best = d;
    }
  }
  return best;
}

function parseCsv(text, delim) {
  const rows = [];
  let row = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else q = false;
      } else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === delim) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.length > 1 || r[0] !== "");
}

function inferValue(v) {
  const t = v.trim();
  if (t === "") return "";
  if (t === "true") return true;
  if (t === "false") return false;
  if (t === "null") return null;
  if (/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(t) && t.length < 16) return Number(t);
  return v;
}

function flatten(obj, prefix = "", out = {}) {
  if (obj === null || typeof obj !== "object" || Array.isArray(obj)) {
    out[prefix || "value"] = Array.isArray(obj) ? JSON.stringify(obj) : obj;
    return out;
  }
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flatten(v, key, out);
    else out[key] = Array.isArray(v) ? JSON.stringify(v) : v;
  }
  return out;
}

function csvCell(v, delim) {
  if (v === null || v === undefined) return "";
  const s = String(v);
  return s.includes(delim) || /["\r\n]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function PreviewTable({ headers, rows, max = 50 }) {
  return (
    <div className="tk-table-wrap">
      <table className="tk-table">
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, max).map((r, i) => (
            <tr key={i}>
              {headers.map((_, j) => (
                <td key={j}>{r[j] === undefined || r[j] === null ? "" : String(r[j])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > max ? <div className="tk-muted" style={{ padding: "0.5rem" }}>Showing {max} of {rows.length} rows.</div> : null}
    </div>
  );
}

function TextInputPane({ title, value, setValue, placeholder, sample, accept, error, children }) {
  const fileRef = useRef(null);
  return (
    <StudioPane
      title={title}
      meta={value ? `${value.length.toLocaleString()} chars` : ""}
      bodyMode
      actions={
        <>
          <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => fileRef.current?.click()}>
            <FileUp size={13} />
            <span>Upload</span>
          </button>
          {sample ? (
            <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => setValue(sample)}>
              <Sparkles size={13} />
              <span>Sample</span>
            </button>
          ) : null}
          {value ? (
            <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={() => setValue("")}>
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          ) : null}
          <input
            ref={fileRef}
            type="file"
            accept={accept}
            className="ilc-sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) setValue(await f.text());
              e.target.value = "";
            }}
          />
        </>
      }
    >
      <textarea
        className="ilc-textarea mono tk-textarea"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onDrop={async (e) => {
          const f = e.dataTransfer?.files?.[0];
          if (f) {
            e.preventDefault();
            setValue(await f.text());
          }
        }}
        placeholder={placeholder}
        spellCheck={false}
        style={{ minHeight: 240 }}
      />
      {children}
      <ErrorNote>{error}</ErrorNote>
    </StudioPane>
  );
}

const SAMPLE_JSON = `[
  { "id": 1, "name": "Asha", "email": "asha@example.com", "address": { "city": "Chennai", "zip": "600001" }, "active": true },
  { "id": 2, "name": "Ravi", "email": "ravi@example.com", "address": { "city": "Madurai", "zip": "625001" }, "active": false },
  { "id": 3, "name": "Meena, K", "email": "meena@example.com", "address": { "city": "Coimbatore", "zip": "641001" }, "tags": ["new", "vip"] }
]`;

export function JsonToCsv() {
  const [input, setInput] = useState("");
  const [delim, setDelim] = useState(",");

  const { headers, rows, csv, error } = useMemo(() => {
    if (!input.trim()) return { headers: [], rows: [], csv: "", error: "" };
    try {
      let data = JSON.parse(input);
      if (data && !Array.isArray(data) && typeof data === "object") {
        const arr = Object.values(data).find((v) => Array.isArray(v) && v.length && typeof v[0] === "object");
        data = arr || [data];
      }
      if (!Array.isArray(data)) data = [data];
      const flat = data.map((d) => flatten(d));
      const hs = [];
      const seen = new Set();
      flat.forEach((o) =>
        Object.keys(o).forEach((k) => {
          if (!seen.has(k)) {
            seen.add(k);
            hs.push(k);
          }
        })
      );
      const rs = flat.map((o) => hs.map((h) => o[h]));
      const text = [hs.map((h) => csvCell(h, delim)).join(delim), ...rs.map((r) => r.map((v) => csvCell(v, delim)).join(delim))].join("\r\n");
      return { headers: hs, rows: rs, csv: text, error: "" };
    } catch (e) {
      return { headers: [], rows: [], csv: "", error: `Invalid JSON: ${e.message}` };
    }
  }, [input, delim]);

  return (
    <SplitStudio>
      <TextInputPane title="JSON input" value={input} setValue={setInput} placeholder='[{"name":"Asha","city":"Chennai"}]' sample={SAMPLE_JSON} accept=".json,.txt" error={error}>
        <Field label="Separator">
          <Segmented
            ariaLabel="Separator"
            value={delim}
            onChange={setDelim}
            options={[
              { value: ",", label: "Comma" },
              { value: ";", label: "Semicolon" },
              { value: "\t", label: "Tab" },
            ]}
          />
        </Field>
      </TextInputPane>
      <StudioPane
        title="CSV"
        meta={rows.length ? `${rows.length} rows · ${headers.length} columns` : ""}
        bodyMode={Boolean(csv)}
        actions={
          csv ? (
            <>
              <CopyButton text={csv} />
              <button type="button" className="ilc-btn ilc-btn-primary ilc-btn-sm" onClick={() => downloadText(`﻿${csv}`, delim === "\t" ? "data.tsv" : "data.csv", "text/csv;charset=utf-8")}>
                <Download size={14} />
                <span>Download</span>
              </button>
            </>
          ) : null
        }
      >
        {csv ? (
          <>
            <PreviewTable headers={headers} rows={rows} />
            <textarea readOnly className="ilc-textarea mono tk-textarea" value={csv} style={{ minHeight: 140 }} />
          </>
        ) : (
          <EmptyPreviewStage icon={<Table size={20} />} title="CSV table appears here" hint="Paste a JSON array on the left, or click Sample." />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

const SAMPLE_CSV = `id,name,city,score,active
1,Asha,Chennai,92.5,true
2,Ravi,Madurai,88,false
3,"Meena, K",Coimbatore,95,true`;

export function CsvToJson() {
  const [input, setInput] = useState("");
  const [header, setHeader] = useState(true);
  const [types, setTypes] = useState(true);
  const [indent, setIndent] = useState(2);

  const { json, count, delimName, error } = useMemo(() => {
    if (!input.trim()) return { json: "", count: 0, delimName: "", error: "" };
    try {
      const d = detectDelimiter(input);
      const rows = parseCsv(input, d);
      const conv = (v) => (types ? inferValue(v) : v);
      let data;
      if (header && rows.length) {
        const hs = rows[0].map((h, i) => h.trim() || `column${i + 1}`);
        data = rows.slice(1).map((r) => Object.fromEntries(hs.map((h, i) => [h, conv(r[i] ?? "")])));
      } else {
        data = rows.map((r) => r.map(conv));
      }
      const names = { ",": "comma", ";": "semicolon", "\t": "tab", "|": "pipe" };
      return { json: JSON.stringify(data, null, indent || undefined), count: data.length, delimName: names[d], error: "" };
    } catch (e) {
      return { json: "", count: 0, delimName: "", error: e.message };
    }
  }, [input, header, types, indent]);

  return (
    <SplitStudio>
      <TextInputPane title="CSV input" value={input} setValue={setInput} placeholder={"name,city\nAsha,Chennai"} sample={SAMPLE_CSV} accept=".csv,.tsv,.txt" error={error}>
        <div className="tk-check-list">
          <label className="tk-check">
            <input type="checkbox" checked={header} onChange={(e) => setHeader(e.target.checked)} />
            <span>First row is header</span>
          </label>
          <label className="tk-check">
            <input type="checkbox" checked={types} onChange={(e) => setTypes(e.target.checked)} />
            <span>Keep numbers and true/false</span>
          </label>
        </div>
        <Field label="Indent">
          <Segmented
            ariaLabel="Indent"
            value={indent}
            onChange={setIndent}
            options={[
              { value: 2, label: "2 spaces" },
              { value: 4, label: "4 spaces" },
              { value: 0, label: "Minified" },
            ]}
          />
        </Field>
      </TextInputPane>
      <StudioPane
        title="JSON"
        meta={json ? `${count} rows · ${delimName} separated` : ""}
        bodyMode={Boolean(json)}
        actions={
          json ? (
            <>
              <CopyButton text={json} />
              <button type="button" className="ilc-btn ilc-btn-primary ilc-btn-sm" onClick={() => downloadText(json, "data.json", "application/json")}>
                <Download size={14} />
                <span>Download</span>
              </button>
            </>
          ) : null
        }
      >
        {json ? (
          <textarea readOnly className="ilc-textarea mono tk-textarea" value={json} style={{ minHeight: 320 }} />
        ) : (
          <EmptyPreviewStage icon={<Table size={20} />} title="JSON appears here" hint="Paste CSV on the left, or click Sample." />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

/* ====================================================================== */
/* Timestamp Converter                                                     */
/* ====================================================================== */

function relTime(ms) {
  const diff = ms - Date.now();
  const abs = Math.abs(diff);
  const units = [
    ["year", 31536000000],
    ["month", 2592000000],
    ["day", 86400000],
    ["hour", 3600000],
    ["minute", 60000],
    ["second", 1000],
  ];
  for (const [u, v] of units) {
    if (abs >= v || u === "second") {
      const n = Math.round(diff / v);
      return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(n, u);
    }
  }
  return "";
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function toLocalInput(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function TimestampConverter() {
  const [now, setNow] = useState(() => Date.now());
  const [ts, setTs] = useState("");
  const [unit, setUnit] = useState("auto");
  const [dateStr, setDateStr] = useState("");

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    setTs(String(Math.floor(Date.now() / 1000)));
    setDateStr(toLocalInput(new Date()));
    return () => clearInterval(id);
  }, []);

  const parsed = useMemo(() => {
    const t = ts.trim();
    if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
    const n = Number(t);
    const isMs = unit === "ms" || (unit === "auto" && Math.abs(n) >= 1e11);
    const ms = isMs ? n : n * 1000;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return null;
    return { d, ms, isMs };
  }, [ts, unit]);

  const fromDate = useMemo(() => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return null;
    return { s: Math.floor(d.getTime() / 1000), ms: d.getTime(), iso: d.toISOString() };
  }, [dateStr]);

  const tz = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "";
  const rows = parsed
    ? [
        ["Your time", parsed.d.toLocaleString("en-GB", { dateStyle: "full", timeStyle: "long" })],
        ["UTC", parsed.d.toUTCString()],
        ["ISO 8601", parsed.d.toISOString()],
        ["Relative", relTime(parsed.ms)],
        ["Seconds", String(Math.floor(parsed.ms / 1000))],
        ["Milliseconds", String(Math.round(parsed.ms))],
      ]
    : [];

  return (
    <div className="tk-stack">
      <div className="tk-now">
        <Clock size={18} />
        <span>Current Unix time</span>
        <code className="mono">{Math.floor(now / 1000)}</code>
        <CopyButton text={String(Math.floor(now / 1000))} />
        <span className="tk-muted mono">{now} ms</span>
      </div>
      <SplitStudio>
        <StudioPane title="Timestamp to date" bodyMode>
          <Field label="Unix timestamp">
            <input className="ilc-input tk-input mono" value={ts} onChange={(e) => setTs(e.target.value)} placeholder="1735689600" inputMode="numeric" />
          </Field>
          <Segmented
            ariaLabel="Unit"
            value={unit}
            onChange={setUnit}
            options={[
              { value: "auto", label: "Auto" },
              { value: "s", label: "Seconds" },
              { value: "ms", label: "Milliseconds" },
            ]}
          />
          {parsed ? (
            <div className="tk-kv-list">
              {rows.map(([k, v]) => (
                <div key={k} className="tk-kv is-row">
                  <span className="tk-kv-key">{k}</span>
                  <code className="tk-kv-val">{v}</code>
                  <CopyButton text={v} label="" className="ilc-icon-btn tk-icon-sm" />
                </div>
              ))}
            </div>
          ) : (
            <div className="tk-note is-error">{ts.trim() ? "Type a whole number like 1735689600." : "Type a timestamp above."}</div>
          )}
        </StudioPane>
        <StudioPane title="Date to timestamp" meta={tz ? `Time zone: ${tz}` : ""} bodyMode>
          <Field label="Date and time">
            <input type="datetime-local" step="1" className="ilc-input tk-input" value={dateStr} onChange={(e) => setDateStr(e.target.value)} />
          </Field>
          {fromDate ? (
            <div className="tk-kv-list">
              {[
                ["Seconds", String(fromDate.s)],
                ["Milliseconds", String(fromDate.ms)],
                ["ISO 8601 (UTC)", fromDate.iso],
              ].map(([k, v]) => (
                <div key={k} className="tk-kv is-row">
                  <span className="tk-kv-key">{k}</span>
                  <code className="tk-kv-val">{v}</code>
                  <CopyButton text={v} label="" className="ilc-icon-btn tk-icon-sm" />
                </div>
              ))}
            </div>
          ) : null}
          <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => setDateStr(toLocalInput(new Date()))}>
            Use now
          </button>
        </StudioPane>
      </SplitStudio>
    </div>
  );
}

/* ====================================================================== */
/* Text Compare                                                            */
/* ====================================================================== */

function lcsOps(a, b, eq) {
  // Returns ops: ["=", i, j] | ["-", i] | ["+", j]
  let start = 0;
  while (start < a.length && start < b.length && eq(a[start], b[start])) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && eq(a[endA - 1], b[endB - 1])) {
    endA--;
    endB--;
  }
  const n = endA - start;
  const m = endB - start;
  const ops = [];
  for (let i = 0; i < start; i++) ops.push(["=", i, i]);
  if (n * m > 16_000_000) {
    for (let i = start; i < endA; i++) ops.push(["-", i]);
    for (let j = start; j < endB; j++) ops.push(["+", j]);
  } else {
    const W = m + 1;
    const T = n * m > 4_000_000 ? new Uint16Array((n + 1) * W) : new Uint32Array((n + 1) * W);
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        T[i * W + j] = eq(a[start + i], b[start + j]) ? T[(i + 1) * W + j + 1] + 1 : Math.max(T[(i + 1) * W + j], T[i * W + j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (eq(a[start + i], b[start + j])) {
        ops.push(["=", start + i, start + j]);
        i++;
        j++;
      } else if (T[(i + 1) * W + j] >= T[i * W + j + 1]) {
        ops.push(["-", start + i]);
        i++;
      } else {
        ops.push(["+", start + j]);
        j++;
      }
    }
    while (i < n) ops.push(["-", start + i++]);
    while (j < m) ops.push(["+", start + j++]);
  }
  for (let k = 0; k < a.length - endA; k++) ops.push(["=", endA + k, endB + k]);
  return ops;
}

function wordDiff(oldLine, newLine) {
  const ta = oldLine.split(/(\s+)/);
  const tb = newLine.split(/(\s+)/);
  const ops = lcsOps(ta, tb, (x, y) => x === y);
  const left = [];
  const right = [];
  ops.forEach((op) => {
    if (op[0] === "=") {
      left.push({ t: ta[op[1]] });
      right.push({ t: tb[op[2]] });
    } else if (op[0] === "-") left.push({ t: ta[op[1]], c: true });
    else right.push({ t: tb[op[1]], c: true });
  });
  return { left, right };
}

const SAMPLE_A = `CodeLove Toolkit
Free tools that run in your browser.
Convert images and PDFs.
No sign-up needed.`;
const SAMPLE_B = `CodeLove Toolkit
Free and private tools that run in your browser.
Convert images, PDFs, and text.
No sign-up needed.
Works on phones too.`;

export function TextDiff() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [ignoreSpace, setIgnoreSpace] = useState(false);

  const result = useMemo(() => {
    if (!a && !b) return null;
    const la = a.split(/\r?\n/);
    const lb = b.split(/\r?\n/);
    const norm = (s) => {
      let t = s;
      if (ignoreSpace) t = t.replace(/\s+/g, " ").trim();
      if (ignoreCase) t = t.toLowerCase();
      return t;
    };
    const na = la.map(norm);
    const nb = lb.map(norm);
    const ops = lcsOps(na, nb, (x, y) => x === y);
    const lines = [];
    let added = 0;
    let removed = 0;
    for (let k = 0; k < ops.length; k++) {
      const op = ops[k];
      if (op[0] === "=") {
        lines.push({ type: "same", o: op[1] + 1, n: op[2] + 1, text: lb[op[2]] });
        continue;
      }
      // Collect a block of removes then adds and pair them for word highlights.
      const dels = [];
      const adds = [];
      while (k < ops.length && ops[k][0] !== "=") {
        if (ops[k][0] === "-") dels.push(ops[k][1]);
        else adds.push(ops[k][1]);
        k++;
      }
      k--;
      removed += dels.length;
      added += adds.length;
      const pairs = Math.min(dels.length, adds.length);
      const wd = [];
      for (let p = 0; p < pairs; p++) wd.push(wordDiff(la[dels[p]], lb[adds[p]]));
      dels.forEach((i, p) => lines.push({ type: "del", o: i + 1, parts: p < pairs ? wd[p].left : null, text: la[i] }));
      adds.forEach((j, p) => lines.push({ type: "add", n: j + 1, parts: p < pairs ? wd[p].right : null, text: lb[j] }));
    }
    return { lines, added, removed, same: added === 0 && removed === 0 };
  }, [a, b, ignoreCase, ignoreSpace]);

  return (
    <div className="tk-stack">
      <SplitStudio>
        <StudioPane
          title="Original text"
          meta={a ? `${a.split(/\r?\n/).length} lines` : ""}
          bodyMode
          actions={
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => {
                setA(SAMPLE_A);
                setB(SAMPLE_B);
              }}
            >
              <Sparkles size={13} />
              <span>Sample</span>
            </button>
          }
        >
          <textarea className="ilc-textarea tk-textarea" value={a} onChange={(e) => setA(e.target.value)} placeholder="Paste the original text..." style={{ minHeight: 200 }} />
        </StudioPane>
        <StudioPane
          title="Changed text"
          meta={b ? `${b.split(/\r?\n/).length} lines` : ""}
          bodyMode
          actions={
            a || b ? (
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  setA("");
                  setB("");
                }}
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            ) : null
          }
        >
          <textarea className="ilc-textarea tk-textarea" value={b} onChange={(e) => setB(e.target.value)} placeholder="Paste the new text..." style={{ minHeight: 200 }} />
        </StudioPane>
      </SplitStudio>
      <div className="tk-subcard">
        <div className="tk-subcard-head">
          <GitCompare size={15} /> Differences
          {result ? (
            <span className="tk-diff-stats">
              <span className="is-add">+{result.added} added</span>
              <span className="is-del">&minus;{result.removed} removed</span>
            </span>
          ) : null}
          <span className="tk-subcard-tools">
            <label className="tk-check">
              <input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} />
              <span>Ignore case</span>
            </label>
            <label className="tk-check">
              <input type="checkbox" checked={ignoreSpace} onChange={(e) => setIgnoreSpace(e.target.checked)} />
              <span>Ignore extra spaces</span>
            </label>
          </span>
        </div>
        {!result ? (
          <p className="tk-muted">Paste two texts above to compare them.</p>
        ) : result.same ? (
          <div className="tk-note is-good">The two texts are the same.</div>
        ) : (
          <div className="tk-diff" role="table" aria-label="Line differences">
            {result.lines.map((l, i) => (
              <div key={i} className={`tk-diff-line is-${l.type}`} role="row">
                <span className="tk-diff-no">{l.o || ""}</span>
                <span className="tk-diff-no">{l.n || ""}</span>
                <span className="tk-diff-sign">{l.type === "add" ? "+" : l.type === "del" ? "-" : ""}</span>
                <span className="tk-diff-text">
                  {l.parts ? l.parts.map((p, k) => (p.c ? <mark key={k}>{p.t}</mark> : <span key={k}>{p.t}</span>)) : l.text || " "}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ====================================================================== */
/* Lorem Ipsum                                                             */
/* ====================================================================== */

const LOREM_WORDS =
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum curabitur pretium tincidunt lacus nulla gravida orci a odio nullam varius turpis et commodo pharetra est eros bibendum elit nec luctus magna felis sollicitudin mauris integer in mauris eu nibh euismod gravida duis ac tellus et risus vulputate vehicula donec lobortis risus a elit etiam tempor ut ullamcorper ligula eu tempor congue eros est euismod turpis id tincidunt sapien risus a quam maecenas fermentum consequat mi donec fermentum pellentesque malesuada nulla a mi duis sapien sem aliquet nec commodo eget consequat quis neque".split(
    " "
  );
const LOREM_START = "Lorem ipsum dolor sit amet, consectetur adipiscing elit";

function rnd(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function sentence() {
  const n = rnd(7, 15);
  const words = Array.from({ length: n }, () => LOREM_WORDS[rnd(0, LOREM_WORDS.length - 1)]);
  if (n > 9) words[rnd(3, n - 4)] += ",";
  const s = words.join(" ");
  return `${s[0].toUpperCase()}${s.slice(1)}.`;
}

function makeLorem(kind, count, startLorem) {
  if (kind === "words") {
    const words = Array.from({ length: count }, () => LOREM_WORDS[rnd(0, LOREM_WORDS.length - 1)]);
    if (startLorem) words.splice(0, Math.min(5, count), ...LOREM_START.toLowerCase().replace(",", "").split(" ").slice(0, Math.min(5, count)));
    const s = words.join(" ");
    return [`${s[0].toUpperCase()}${s.slice(1)}.`];
  }
  if (kind === "sentences") {
    const list = Array.from({ length: count }, sentence);
    if (startLorem) list[0] = `${LOREM_START}.`;
    return [list.join(" ")];
  }
  const paras = Array.from({ length: count }, () => Array.from({ length: rnd(4, 7) }, sentence).join(" "));
  if (startLorem) paras[0] = `${LOREM_START}. ${paras[0]}`;
  return paras;
}

export function LoremIpsumGenerator() {
  const [kind, setKind] = useState("paragraphs");
  const [count, setCount] = useState(3);
  const [startLorem, setStartLorem] = useState(true);
  const [html, setHtml] = useState(false);
  const [paras, setParas] = useState([]);

  const regen = (k = kind, c = count, s = startLorem) => setParas(makeLorem(k, c, s));
  useEffect(() => {
    regen();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const text = html ? paras.map((p) => `<p>${p}</p>`).join("\n") : paras.join("\n\n");
  const words = paras.join(" ").split(/\s+/).filter(Boolean).length;
  const max = kind === "words" ? 500 : kind === "sentences" ? 50 : 20;

  return (
    <SplitStudio>
      <StudioPane
        title="Options"
        bodyMode
        footer={
          <button type="button" className="ilc-btn ilc-btn-primary" onClick={() => regen()}>
            <RefreshCw size={16} />
            <span>Generate new text</span>
          </button>
        }
      >
        <Field label="Make">
          <Segmented
            ariaLabel="Unit"
            value={kind}
            onChange={(v) => {
              const c = v === "words" ? 50 : v === "sentences" ? 5 : 3;
              setKind(v);
              setCount(c);
              regen(v, c);
            }}
            options={[
              { value: "paragraphs", label: "Paragraphs" },
              { value: "sentences", label: "Sentences" },
              { value: "words", label: "Words" },
            ]}
          />
        </Field>
        <Field label="How many" value={count}>
          <input
            type="range"
            min="1"
            max={max}
            value={count}
            onChange={(e) => {
              const c = Number(e.target.value);
              setCount(c);
              regen(kind, c);
            }}
          />
        </Field>
        <div className="tk-check-list">
          <label className="tk-check">
            <input
              type="checkbox"
              checked={startLorem}
              onChange={(e) => {
                setStartLorem(e.target.checked);
                regen(kind, count, e.target.checked);
              }}
            />
            <span>Start with &ldquo;Lorem ipsum dolor sit amet&rdquo;</span>
          </label>
          <label className="tk-check">
            <input type="checkbox" checked={html} onChange={(e) => setHtml(e.target.checked)} />
            <span>Wrap in &lt;p&gt; tags (HTML)</span>
          </label>
        </div>
      </StudioPane>
      <StudioPane
        title="Text"
        meta={`${words} words · ${text.length} characters`}
        bodyMode
        actions={
          <>
            <CopyButton text={text} />
            <button type="button" className="ilc-btn ilc-btn-primary ilc-btn-sm" onClick={() => downloadText(text, html ? "lorem.html" : "lorem.txt")}>
              <Download size={14} />
              <span>Download</span>
            </button>
          </>
        }
      >
        {html ? (
          <textarea readOnly className="ilc-textarea mono tk-textarea" value={text} style={{ minHeight: 300 }} />
        ) : (
          <div className="tk-lorem">
            {paras.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        )}
      </StudioPane>
    </SplitStudio>
  );
}
