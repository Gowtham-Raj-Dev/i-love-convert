"use client";

import { useState } from "react";
import {
  Trash2,
  FileText,
  Lock,
  Unlock,
  FileSpreadsheet,
  ArrowUp,
  ArrowDown,
  AlertTriangle,
  Info,
  Presentation,
  Download,
  Copy,
  Check,
  Sparkles,
  Plus,
} from "lucide-react";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import UploadDropzone from "../components/UploadDropzone";
import FilePreview from "../components/FilePreview";
import { SplitStudio, StudioPane, EmptyPreviewStage } from "../components/SplitStudio";
import { formatBytes } from "../lib/quickDropDetect";
import { compressPdf, PDF_LEVELS } from "../lib/compressPdf";
import { Field, Progress, Segmented } from "./extraShared";

function safeWinAnsi(str) {
  return String(str || "")
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[\u2022\u25CF\u25AA]/g, "*")
    .replace(/\t/g, "  ")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
}

function wrapTextLines(text, font, fontSize, maxWidth) {
  const safe = safeWinAnsi(text);
  if (!safe.trim()) return [""];
  const words = safe.split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (font.widthOfTextAtSize(word, fontSize) <= maxWidth) {
        current = word;
      } else {
        let chunk = "";
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, fontSize) > maxWidth) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        current = chunk;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function loadPdfJs() {
  const pdfjsLib = await import("pdfjs-dist");
  if (pdfjsLib.GlobalWorkerOptions) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  }
  return pdfjsLib;
}

function makeBlobDownload(bytes, mime, name) {
  const blob = new Blob([bytes], { type: mime });
  return { url: URL.createObjectURL(blob), name, size: blob.size };
}

async function makePdfDownload(bytes, name) {
  const base = makeBlobDownload(bytes, "application/pdf", name);
  let previewUrl = "";
  let pageCount = 0;
  try {
    const pdfjsLib = await loadPdfJs();
    const doc = await pdfjsLib.getDocument({ data: new Uint8Array(bytes) }).promise;
    pageCount = doc.numPages;
    const page = await doc.getPage(1);
    const vp = page.getViewport({ scale: 0.7 });
    const canvas = document.createElement("canvas");
    canvas.width = vp.width;
    canvas.height = vp.height;
    await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp }).promise;
    previewUrl = canvas.toDataURL("image/png");
  } catch {}
  return { ...base, previewUrl, pageCount };
}

function PdfOutputPane({
  title = "PDF Output Preview",
  output,
  loading = false,
  emptyTitle = "PDF preview appears here",
  emptyHint = "Upload or fill content on the left to preview Page 1 and download.",
  extraInfo = "",
}) {
  return (
    <StudioPane
      title={title}
      meta={
        output
          ? `${output.pageCount ? `${output.pageCount} page${output.pageCount === 1 ? "" : "s"} · ` : ""}${formatBytes(output.size)}`
          : ""
      }
      actions={
        output ? (
          <a href={output.url} download={output.name} className="ilc-btn ilc-btn-primary ilc-btn-sm">
            <Download size={14} />
            <span>Download PDF</span>
          </a>
        ) : null
      }
      footer={
        output && extraInfo ? (
          <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>{extraInfo}</span>
        ) : null
      }
    >
      {loading ? (
        <span style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>Generating PDF...</span>
      ) : output ? (
        output.previewUrl ? (
          <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "0.4rem", backgroundColor: "#FFFFFF" }}>
            <img src={output.previewUrl} alt={`Preview of ${output.name}`} />
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "1.25rem" }}>
            <FileText size={32} color="var(--accent)" style={{ margin: "0 auto 0.6rem" }} />
            <div style={{ fontWeight: 700, fontSize: "0.94rem", marginBottom: "0.25rem" }}>{output.name}</div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
              Ready to download ({formatBytes(output.size)})
            </div>
          </div>
        )
      ) : (
        <EmptyPreviewStage icon={<FileText size={20} />} title={emptyTitle} hint={emptyHint} />
      )}
    </StudioPane>
  );
}

function triggerDownload(url, filename) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
}

// 16. PDF to Word
export function PdfToWord() {
  const [file, setFile] = useState(null);
  const [extracting, setExtracting] = useState(false);
  const [pageCount, setPageCount] = useState(0);
  const [extractedText, setExtractedText] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const handleFile = (f) => {
    setFile(f);
    setExtractedText("");
    setPageCount(0);
    setError("");
  };

  const extract = async () => {
    if (!file) return;
    setExtracting(true);
    setError("");
    try {
      const pdfjsLib = await loadPdfJs();
      const buffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise;
      setPageCount(pdf.numPages);

      const pageBlocks = [];
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent();
        let lastY = null;
        let line = [];
        const lines = [];

        for (const item of content.items) {
          const str = item.str || "";
          const y = item.transform ? Math.round(item.transform[5]) : null;
          if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
            if (line.join(" ").trim()) lines.push(line.join(" ").replace(/\s+/g, " ").trim());
            line = [];
          }
          if (str) line.push(str);
          if (y !== null) lastY = y;
        }
        if (line.join(" ").trim()) lines.push(line.join(" ").replace(/\s+/g, " ").trim());

        pageBlocks.push(
          `--- Page ${pageNum} ---\n${
            lines.length > 0
              ? lines.join("\n")
              : "(No selectable text found on this page — page may contain scanned images only)"
          }`
        );
      }
      setExtractedText(pageBlocks.join("\n\n"));
    } catch (e) {
      setError(e?.message || "Failed to extract text from PDF.");
    } finally {
      setExtracting(false);
    }
  };

  const downloadDoc = () => {
    const escaped = extractedText
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br/>");
    const html =
      "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>" +
      `<head><meta charset="utf-8"><title>${file?.name || "Document"}</title></head>` +
      `<body style="font-family:Calibri,Arial,sans-serif;line-height:1.5;font-size:11pt;"><p>${escaped}</p></body></html>`;
    const blob = new Blob(["\ufeff", html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, `${(file?.name || "document").replace(/\.pdf$/i, "")}.doc`);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          gap: "0.55rem",
          padding: "0.65rem 0.85rem",
          borderRadius: "var(--radius-sm)",
          backgroundColor: "var(--bg-base)",
          border: "1px solid var(--border)",
          fontSize: "0.8rem",
          color: "var(--text-secondary)",
          marginBottom: "1rem",
        }}
      >
        <Info size={15} color="var(--accent)" style={{ flexShrink: 0, marginTop: "0.1rem" }} />
        <span>
          <strong>Limitation notice:</strong> Extracts selectable text from PDFs locally into Word-compatible output. Scanned image-only pages are not OCR-parsed.
        </span>
      </div>

      <SplitStudio>
        <StudioPane
          title="Upload PDF"
          meta={file ? formatBytes(file.size) : ""}
          bodyMode={Boolean(file)}
          actions={
            file ? (
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  setFile(null);
                  setExtractedText("");
                  setPageCount(0);
                  setError("");
                }}
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            ) : null
          }
        >
          {!file ? (
            <UploadDropzone
              onFilesSelected={handleFile}
              accept=".pdf,application/pdf"
              title="Drop a PDF document to extract text"
              hint="Processed locally via pdf.js"
            />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              <FilePreview
                file={file}
                meta={pageCount ? `${pageCount} pages` : "Ready to extract"}
                onRemove={() => {
                  setFile(null);
                  setExtractedText("");
                  setPageCount(0);
                }}
              />
              <button type="button" onClick={extract} className="ilc-btn ilc-btn-primary" disabled={extracting}>
                <FileText size={15} />
                <span>{extracting ? "Extracting..." : "Extract Editable Text"}</span>
              </button>
              {error && (
                <div style={{ padding: "0.65rem", borderRadius: "var(--radius-sm)", backgroundColor: "var(--error-light)", color: "var(--error)", fontSize: "0.84rem", display: "flex", gap: "0.45rem", alignItems: "center" }}>
                  <AlertTriangle size={15} />
                  <span>{error}</span>
                </div>
              )}
            </div>
          )}
        </StudioPane>

        <StudioPane
          title="Word Output Preview"
          meta={extractedText ? `${pageCount} page${pageCount === 1 ? "" : "s"} extracted` : ""}
          bodyMode={Boolean(extractedText)}
          actions={
            extractedText ? (
              <>
                <button
                  type="button"
                  className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                  onClick={() => {
                    navigator.clipboard.writeText(extractedText);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1600);
                  }}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
                <button type="button" className="ilc-btn ilc-btn-primary ilc-btn-sm" onClick={downloadDoc}>
                  <Download size={14} />
                  <span>Download .doc</span>
                </button>
              </>
            ) : null
          }
        >
          {extractedText ? (
            <textarea
              readOnly
              value={extractedText}
              className="ilc-textarea mono"
              style={{ width: "100%", flex: 1, minHeight: "230px", padding: "0.75rem", fontSize: "0.8rem" }}
            />
          ) : (
            <EmptyPreviewStage
              icon={<FileText size={20} />}
              title="Extracted text appears here"
              hint="Upload a PDF on the left and click Extract Editable Text."
            />
          )}
        </StudioPane>
      </SplitStudio>
    </div>
  );
}

// 17. Word (.docx) to PDF
export function WordToPdf() {
  const [file, setFile] = useState(null);
  const [docTitle, setDocTitle] = useState("");
  const [paragraphs, setParagraphs] = useState([]);
  const [rawText, setRawText] = useState("");
  const [generating, setGenerating] = useState(false);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState("");

  const handleDocx = async (selectedFile) => {
    setFile(selectedFile);
    setError("");
    setOutput(null);

    if (selectedFile.name.toLowerCase().endsWith(".txt")) {
      const txt = await selectedFile.text();
      setDocTitle(selectedFile.name.replace(/\.txt$/i, ""));
      setRawText(txt);
      setParagraphs(txt.split(/\r?\n/).map((line) => ({ text: line, isHeading: false })));
      return;
    }

    try {
      const JSZip = (await import("jszip")).default;
      const zip = await JSZip.loadAsync(await selectedFile.arrayBuffer());
      const docXmlFile = zip.file("word/document.xml");
      if (!docXmlFile) throw new Error("Could not locate word/document.xml inside this .docx archive.");
      const xmlStr = await docXmlFile.async("string");
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlStr, "application/xml");
      const pNodes = Array.from(xmlDoc.getElementsByTagName("w:p"));

      const parsed = [];
      for (const p of pNodes) {
        const pStyle = p.getElementsByTagName("w:pStyle")[0]?.getAttribute("w:val") || "";
        const runs = Array.from(p.getElementsByTagName("w:t"));
        const text = runs.map((r) => r.textContent || "").join("").trim();
        if (text) parsed.push({ text, isHeading: /heading|title|subtitle/i.test(pStyle) });
      }
      if (!parsed.length) throw new Error("No readable paragraphs found in this .docx file.");
      setDocTitle(selectedFile.name.replace(/\.docx$/i, ""));
      setParagraphs(parsed);
      setRawText(parsed.map((p) => p.text).join("\n\n"));
    } catch (e) {
      setError(e?.message || "Could not parse .docx file. You can type or paste document text manually below.");
    }
  };

  const generatePdf = async () => {
    if (!rawText.trim()) return;
    setGenerating(true);
    setError("");
    try {
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      const pageWidth = 595;
      const pageHeight = 842;
      const margin = 52;
      const maxWidth = pageWidth - margin * 2;
      let page = pdfDoc.addPage([pageWidth, pageHeight]);
      let y = pageHeight - margin;

      const ensureSpace = (needed) => {
        if (y - needed < margin) {
          page = pdfDoc.addPage([pageWidth, pageHeight]);
          y = pageHeight - margin;
        }
      };

      const titleLines = wrapTextLines(docTitle || "Document", boldFont, 20, maxWidth);
      for (const tl of titleLines) {
        ensureSpace(28);
        page.drawText(tl, { x: margin, y, size: 20, font: boldFont, color: rgb(0.09, 0.09, 0.09) });
        y -= 26;
      }
      y -= 10;

      const activeBlocks =
        file && paragraphs.length > 0 && rawText === paragraphs.map((p) => p.text).join("\n\n")
          ? paragraphs
          : rawText.split(/\r?\n/).map((line) => ({ text: line, isHeading: false }));

      for (const block of activeBlocks) {
        if (!block.text.trim()) {
          y -= 10;
          continue;
        }
        const size = block.isHeading ? 14 : 11;
        const activeFont = block.isHeading ? boldFont : font;
        const lineHeight = block.isHeading ? 20 : 16;
        const wrapped = wrapTextLines(block.text, activeFont, size, maxWidth);
        for (const wl of wrapped) {
          ensureSpace(lineHeight + 4);
          page.drawText(wl, { x: margin, y, size, font: activeFont, color: rgb(0.16, 0.16, 0.18) });
          y -= lineHeight;
        }
        y -= block.isHeading ? 8 : 5;
      }

      const bytes = await pdfDoc.save();
      const filename = `${(docTitle || "document").toLowerCase().replace(/[^a-z0-9]+/g, "_")}.pdf`;
      setOutput(await makePdfDownload(bytes, filename));
    } catch (e) {
      setError(e?.message || "Failed to generate PDF.");
    } finally {
      setGenerating(false);
    }
  };

  const loadSample = () => {
    setDocTitle("Project Proposal");
    setRawText("Overview\nClean document compiled locally in Toolkit.\n\nHighlights\nZero file uploads and instant multi-page PDF export.");
    setParagraphs([]);
    setOutput(null);
  };

  return (
    <SplitStudio>
      <StudioPane
        title="Upload Word (.docx) or Write Manually"
        meta={file ? file.name : rawText ? `${rawText.length} chars` : ""}
        bodyMode
        actions={
          <>
            <button type="button" className="ilc-btn ilc-btn-secondary ilc-btn-sm" onClick={loadSample}>
              <Sparkles size={13} />
              <span>Sample</span>
            </button>
            {(file || rawText || docTitle) && (
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => {
                  setFile(null);
                  setDocTitle("");
                  setRawText("");
                  setParagraphs([]);
                  setOutput(null);
                  setError("");
                }}
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            )}
          </>
        }
        footer={
          <button type="button" onClick={generatePdf} className="ilc-btn ilc-btn-primary" disabled={generating || !rawText.trim()}>
            <FileText size={15} />
            <span>{generating ? "Compiling PDF..." : "Convert & Preview PDF"}</span>
          </button>
        }
      >
        {!file ? (
          <UploadDropzone
            onFilesSelected={handleDocx}
            accept=".docx,.txt,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            title="Drop a .docx or .txt file"
            hint="Or fill document text manually below"
          />
        ) : (
          <FilePreview file={file} meta={`${paragraphs.length} paragraphs`} onRemove={() => setFile(null)} />
        )}
        <input
          type="text"
          value={docTitle}
          onChange={(e) => setDocTitle(e.target.value)}
          placeholder="Document title (optional)"
          className="ilc-input"
          style={{ width: "100%", padding: "0.48rem 0.65rem" }}
        />
        <textarea
          value={rawText}
          onChange={(e) => {
            setRawText(e.target.value);
            setOutput(null);
          }}
          placeholder="Or type / paste document paragraphs here..."
          className="ilc-textarea"
          style={{ width: "100%", flex: 1, minHeight: "120px", padding: "0.65rem", fontSize: "0.86rem" }}
        />
        {error && (
          <div style={{ padding: "0.6rem", borderRadius: "var(--radius-sm)", backgroundColor: "var(--error-light)", color: "var(--error)", fontSize: "0.82rem" }}>
            {error}
          </div>
        )}
      </StudioPane>

      <PdfOutputPane
        title="Word to PDF Preview"
        output={output}
        loading={generating}
        emptyTitle="PDF preview appears here"
        emptyHint="Upload a .docx file or fill text manually on the left and click Convert & Preview PDF."
      />
    </SplitStudio>
  );
}

// 18. Merge PDF
export function MergePdf() {
  const [files, setFiles] = useState([]);
  const [merging, setMerging] = useState(false);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState("");

  const handleFiles = (selected) => {
    const arr = Array.isArray(selected) ? selected : [selected];
    setError("");
    setOutput(null);
    setFiles((prev) => [...prev, ...arr]);
  };

  const move = (idx, dir) => {
    const next = [...files];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setFiles(next);
  };

  const merge = async () => {
    if (files.length < 2) return;
    setMerging(true);
    setError("");
    try {
      const mergedPdf = await PDFDocument.create();
      for (const f of files) {
        const buf = await f.arrayBuffer();
        const doc = await PDFDocument.load(buf);
        const pages = await mergedPdf.copyPages(doc, doc.getPageIndices());
        pages.forEach((p) => mergedPdf.addPage(p));
      }
      const bytes = await mergedPdf.save();
      setOutput(await makePdfDownload(bytes, "merged_toolkit.pdf"));
    } catch {
      setError("Failed to merge PDFs. Ensure none of the files require a password.");
    } finally {
      setMerging(false);
    }
  };

  return (
    <SplitStudio>
      <StudioPane
        title="Upload PDFs to Merge"
        meta={files.length ? `${files.length} PDF${files.length === 1 ? "" : "s"} queued` : ""}
        bodyMode
        actions={
          files.length > 0 ? (
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => {
                setFiles([]);
                setOutput(null);
                setError("");
              }}
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          ) : null
        }
        footer={
          files.length > 0 ? (
            <button type="button" onClick={merge} className="ilc-btn ilc-btn-primary" disabled={merging || files.length < 2}>
              <span>{merging ? "Merging..." : `Merge ${files.length} PDF${files.length === 1 ? "" : "s"}`}</span>
            </button>
          ) : null
        }
      >
        <UploadDropzone
          onFilesSelected={handleFiles}
          accept=".pdf,application/pdf"
          multiple
          title="Drop 2 or more PDFs (or add more anytime)"
          hint="Reorder uploaded PDFs below before merging"
        />

        {files.length > 0 && (
          <div className="ilc-queue-list">
            {files.map((f, i) => (
              <div key={`${f.name}-${i}`} className="ilc-queue-row">
                <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", minWidth: 0, flex: 1 }}>
                  <span className="ilc-file-badge-icon" style={{ width: 30, height: 30, fontSize: "0.75rem", fontWeight: 700 }}>
                    {i + 1}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div className="ilc-preview-name">{f.name}</div>
                    <div className="ilc-preview-meta">{formatBytes(f.size)}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.25rem", flexShrink: 0 }}>
                  <button type="button" className="ilc-icon-btn" style={{ width: 28, height: 28 }} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">
                    <ArrowUp size={13} />
                  </button>
                  <button type="button" className="ilc-icon-btn" style={{ width: 28, height: 28 }} disabled={i === files.length - 1} onClick={() => move(i, 1)} aria-label="Move down">
                    <ArrowDown size={13} />
                  </button>
                  <button type="button" className="ilc-icon-btn ilc-btn-danger-ghost" style={{ width: 28, height: 28 }} onClick={() => setFiles(files.filter((_, idx) => idx !== i))} aria-label="Remove">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div style={{ padding: "0.65rem", borderRadius: "var(--radius-sm)", backgroundColor: "var(--error-light)", color: "var(--error)", fontSize: "0.84rem" }}>
            {error}
          </div>
        )}
      </StudioPane>

      <PdfOutputPane
        title="Merged PDF Preview"
        output={output}
        loading={merging}
        emptyTitle="Merged PDF appears here"
        emptyHint="Upload at least 2 PDFs on the left and click Merge."
      />
    </SplitStudio>
  );
}

// 19. Split PDF
export function SplitPdf() {
  const [file, setFile] = useState(null);
  const [pagesCount, setPagesCount] = useState(0);
  const [range, setRange] = useState("1");
  const [splitting, setSplitting] = useState(false);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState("");

  const handleFile = async (f) => {
    setFile(f);
    setOutput(null);
    setError("");
    try {
      const pdfDoc = await PDFDocument.load(await f.arrayBuffer());
      const count = pdfDoc.getPageCount();
      setPagesCount(count);
      setRange(count > 1 ? `1-${Math.min(2, count)}` : "1");
    } catch {
      setError("Could not read PDF pages. Ensure the PDF is not password protected.");
    }
  };

  const split = async () => {
    if (!file || pagesCount === 0) return;
    setSplitting(true);
    setError("");
    try {
      const pdfDoc = await PDFDocument.load(await file.arrayBuffer());
      const indices = [];
      for (const part of range.split(",")) {
        const trimmed = part.trim();
        if (!trimmed) continue;
        if (trimmed.includes("-")) {
          const [s, e] = trimmed.split("-").map((n) => parseInt(n, 10));
          for (let i = s; i <= e; i++) {
            if (i >= 1 && i <= pagesCount) indices.push(i - 1);
          }
        } else {
          const v = parseInt(trimmed, 10);
          if (v >= 1 && v <= pagesCount) indices.push(v - 1);
        }
      }
      if (!indices.length) throw new Error(`Enter valid page numbers between 1 and ${pagesCount}.`);
      const splitDoc = await PDFDocument.create();
      const copied = await splitDoc.copyPages(pdfDoc, indices);
      copied.forEach((p) => splitDoc.addPage(p));
      const bytes = await splitDoc.save();
      setOutput(await makePdfDownload(bytes, `split_${file.name}`));
    } catch (e) {
      setError(e?.message || "Failed to split PDF.");
    } finally {
      setSplitting(false);
    }
  };

  return (
    <SplitStudio>
      <StudioPane
        title="Upload PDF & Page Range"
        meta={pagesCount ? `${pagesCount} pages total` : ""}
        bodyMode={Boolean(file)}
        actions={
          file ? (
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => {
                setFile(null);
                setPagesCount(0);
                setOutput(null);
                setError("");
              }}
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          ) : null
        }
      >
        {!file ? (
          <UploadDropzone
            onFilesSelected={handleFile}
            accept=".pdf,application/pdf"
            title="Drop a PDF file to extract page ranges"
            hint="e.g. 1, 3-5"
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            <FilePreview
              file={file}
              meta={pagesCount ? `${pagesCount} pages total` : ""}
              onRemove={() => {
                setFile(null);
                setPagesCount(0);
                setOutput(null);
              }}
            />
            {pagesCount > 0 && (
              <>
                <div>
                  <label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.25rem" }}>
                    Pages to Extract (1&ndash;{pagesCount})
                  </label>
                  <input
                    type="text"
                    value={range}
                    onChange={(e) => setRange(e.target.value)}
                    placeholder="e.g. 1, 3-5"
                    className="ilc-input"
                    style={{ width: "100%", padding: "0.52rem 0.7rem" }}
                  />
                </div>
                <button type="button" onClick={split} className="ilc-btn ilc-btn-primary" disabled={splitting}>
                  {splitting ? "Extracting..." : "Extract & Preview PDF"}
                </button>
              </>
            )}
            {error && (
              <div style={{ padding: "0.65rem", borderRadius: "var(--radius-sm)", backgroundColor: "var(--error-light)", color: "var(--error)", fontSize: "0.84rem" }}>
                {error}
              </div>
            )}
          </div>
        )}
      </StudioPane>

      <PdfOutputPane
        title="Split PDF Preview"
        output={output}
        loading={splitting}
        emptyTitle="Extracted PDF appears here"
        emptyHint="Upload a PDF on the left, set page ranges, and preview Page 1 before saving."
      />
    </SplitStudio>
  );
}

// 20. Compress PDF
export function CompressPdf() {
  const [file, setFile] = useState(null);
  const [compressing, setCompressing] = useState(false);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState("");
  const [level, setLevel] = useState("medium");
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [note, setNote] = useState("");

  const compress = async (targetFile = file, targetLevel = level) => {
    if (!targetFile) return;
    setCompressing(true);
    setError("");
    setNote("");
    setProgress({ done: 0, total: 0 });
    try {
      const res = await compressPdf(await targetFile.arrayBuffer(), targetLevel, (done, total) => setProgress({ done, total }));
      setOutput((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return null;
      });
      setOutput(await makePdfDownload(res.bytes, `compressed_${targetFile.name}`));
      if (!res.smaller) setNote("This PDF is already as small as this tool can make it, so the download is your original file.");
      else if (!res.images) setNote("This PDF has no pictures inside. PDFs with only text are already small, so there is little to save.");
      else if (!res.shrunk) setNote("The pictures in this PDF are already small or use a format this tool leaves as it is. Try the High level.");
    } catch {
      setError("This PDF could not be opened. If it has a password, unlock it first with PDF Unlock.");
    } finally {
      setCompressing(false);
    }
  };

  return (
    <SplitStudio>
      <StudioPane
        title="Upload PDF"
        meta={file ? formatBytes(file.size) : ""}
        bodyMode={Boolean(file)}
        actions={
          file ? (
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              disabled={compressing}
              onClick={() => {
                setFile(null);
                setOutput(null);
                setError("");
              }}
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          ) : null
        }
      >
        {!file ? (
          <UploadDropzone
            onFilesSelected={(f) => {
              setFile(f);
              setOutput(null);
              setError("");
              compress(f);
            }}
            accept=".pdf,application/pdf"
            title="Drop a PDF file to make it smaller"
            hint="Pictures inside are compressed. Text stays sharp."
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            <FilePreview file={file} onRemove={() => { if (compressing) return; setFile(null); setOutput(null); setNote(""); }} />
            <Field label="Compression level" hint={compressing ? "Working..." : PDF_LEVELS[level].hint}>
              <Segmented
                ariaLabel="Compression level"
                value={level}
                onChange={(v) => {
                  if (compressing || v === level) return;
                  setLevel(v);
                  compress(file, v);
                }}
                options={Object.entries(PDF_LEVELS).map(([value, l]) => ({ value, label: l.label }))}
              />
            </Field>
            {compressing && progress.total ? (
              <Progress value={progress.done} max={progress.total} label={`Picture ${progress.done} of ${progress.total}`} />
            ) : null}
            {note && !compressing ? <div className="tk-field-hint">{note}</div> : null}
            {error && (
              <div style={{ padding: "0.65rem", borderRadius: "var(--radius-sm)", backgroundColor: "var(--error-light)", color: "var(--error)", fontSize: "0.84rem" }}>
                {error}
              </div>
            )}
          </div>
        )}
      </StudioPane>

      <PdfOutputPane
        title="Compressed PDF Preview"
        output={output}
        loading={compressing}
        extraInfo={file && output ? `Original ${formatBytes(file.size)} → Compressed ${formatBytes(output.size)}${output.size < file.size ? ` (${Math.round((1 - output.size / file.size) * 100)}% smaller)` : ""}` : ""}
        emptyTitle="Compressed PDF appears here"
        emptyHint="Upload a PDF on the left, pick a level, and download the smaller file."
      />
    </SplitStudio>
  );
}

// 21. PDF Unlock
export function PdfUnlock() {
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState("");

  const unlock = async () => {
    if (!file) return;
    setUnlocking(true);
    setError("");
    setOutput(null);
    try {
      const buf = await file.arrayBuffer();
      if (!password) {
        try {
          const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
          const bytes = await doc.save();
          setOutput(await makePdfDownload(bytes, `unlocked_${file.name}`));
          return;
        } catch {
          throw new Error("This PDF requires its open password. Enter it above.");
        }
      }

      const pdfjsLib = await loadPdfJs();
      const srcDoc = await pdfjsLib.getDocument({ data: new Uint8Array(buf), password }).promise;
      const outDoc = await PDFDocument.create();
      for (let i = 1; i <= srcDoc.numPages; i++) {
        const page = await srcDoc.getPage(i);
        const viewport = page.getViewport({ scale: 1.75 });
        const baseViewport = page.getViewport({ scale: 1.0 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
        const img = await outDoc.embedJpg(canvas.toDataURL("image/jpeg", 0.92));
        const outPage = outDoc.addPage([baseViewport.width, baseViewport.height]);
        outPage.drawImage(img, { x: 0, y: 0, width: baseViewport.width, height: baseViewport.height });
      }
      const bytes = await outDoc.save();
      setOutput(await makePdfDownload(bytes, `unlocked_${file.name}`));
    } catch (e) {
      setError(e?.message || "Unlock failed. Check your password and try again.");
    } finally {
      setUnlocking(false);
    }
  };

  return (
    <SplitStudio>
      <StudioPane
        title="Upload Protected PDF"
        meta={file ? formatBytes(file.size) : ""}
        bodyMode={Boolean(file)}
        actions={
          file ? (
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => {
                setFile(null);
                setPassword("");
                setOutput(null);
                setError("");
              }}
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          ) : null
        }
      >
        {!file ? (
          <UploadDropzone
            onFilesSelected={(f) => { setFile(f); setOutput(null); setError(""); }}
            accept=".pdf,application/pdf"
            title="Drop a locked PDF file"
            hint="Enter password after upload if required to open"
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            <FilePreview file={file} onRemove={() => { setFile(null); setOutput(null); }} />
            <div>
              <label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.25rem" }}>
                PDF Password (optional for permission locks)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="ilc-input"
                style={{ width: "100%", padding: "0.52rem 0.7rem" }}
              />
            </div>
            <button type="button" onClick={unlock} className="ilc-btn ilc-btn-primary" disabled={unlocking}>
              <Unlock size={15} />
              <span>{unlocking ? "Unlocking..." : "Unlock & Preview PDF"}</span>
            </button>
            {error && (
              <div style={{ padding: "0.65rem", borderRadius: "var(--radius-sm)", backgroundColor: "var(--error-light)", color: "var(--error)", fontSize: "0.84rem" }}>
                {error}
              </div>
            )}
          </div>
        )}
      </StudioPane>

      <PdfOutputPane
        title="Unlocked PDF Preview"
        output={output}
        loading={unlocking}
        emptyTitle="Unlocked PDF appears here"
        emptyHint="Upload a locked PDF on the left and click Unlock."
      />
    </SplitStudio>
  );
}

// 22. PDF Protect
export function PdfProtect() {
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [locking, setLocking] = useState(false);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState("");

  const lock = async () => {
    if (!file || !password) return;
    setLocking(true);
    setError("");
    setOutput(null);
    try {
      const { encryptPDF } = await import("@pdfsmaller/pdf-encrypt-lite");
      const rawBytes = new Uint8Array(await file.arrayBuffer());
      const encryptedBytes = await encryptPDF(rawBytes, password, password);
      setOutput(makeBlobDownload(encryptedBytes, "application/pdf", `protected_${file.name}`));
    } catch (e) {
      setError(e?.message || "Failed to encrypt PDF. Make sure the file is not already encrypted.");
    } finally {
      setLocking(false);
    }
  };

  return (
    <SplitStudio>
      <StudioPane
        title="Upload PDF & Set Password"
        meta={file ? formatBytes(file.size) : ""}
        bodyMode={Boolean(file)}
        actions={
          file ? (
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => {
                setFile(null);
                setPassword("");
                setOutput(null);
                setError("");
              }}
            >
              <Trash2 size={13} />
              <span>Clear</span>
            </button>
          ) : null
        }
      >
        {!file ? (
          <UploadDropzone
            onFilesSelected={(f) => { setFile(f); setOutput(null); setError(""); }}
            accept=".pdf,application/pdf"
            title="Drop a PDF to encrypt with a password"
            hint="Applies standard 128-bit RC4 PDF encryption locally"
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            <FilePreview file={file} onRemove={() => { setFile(null); setOutput(null); }} />
            <div>
              <label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "0.25rem" }}>
                Open Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Choose a strong password"
                className="ilc-input"
                style={{ width: "100%", padding: "0.52rem 0.7rem" }}
              />
            </div>
            <button type="button" onClick={lock} className="ilc-btn ilc-btn-primary" disabled={locking || !password}>
              <Lock size={15} />
              <span>{locking ? "Encrypting..." : "Encrypt & Protect PDF"}</span>
            </button>
            {error && (
              <div style={{ padding: "0.65rem", borderRadius: "var(--radius-sm)", backgroundColor: "var(--error-light)", color: "var(--error)", fontSize: "0.84rem" }}>
                {error}
              </div>
            )}
          </div>
        )}
      </StudioPane>

      <StudioPane
        title="Encrypted PDF Output"
        meta={output ? `RC4 128-bit · ${formatBytes(output.size)}` : ""}
        actions={
          output ? (
            <a href={output.url} download={output.name} className="ilc-btn ilc-btn-primary ilc-btn-sm">
              <Download size={14} />
              <span>Download PDF</span>
            </a>
          ) : null
        }
      >
        {output ? (
          <div style={{ textAlign: "center", padding: "1.25rem" }}>
            <Lock size={34} color="var(--accent)" style={{ margin: "0 auto 0.65rem" }} />
            <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "0.25rem" }}>{output.name}</div>
            <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
              Encrypted cleanly with 128-bit RC4. Keep a backup of your open password.
            </p>
          </div>
        ) : (
          <EmptyPreviewStage
            icon={<Lock size={20} />}
            title="Protected file appears here"
            hint="Upload a PDF and enter a password on the left to encrypt."
          />
        )}
      </StudioPane>
    </SplitStudio>
  );
}

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (inQuotes && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      row.push(cell);
      cell = "";
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c !== "")) rows.push(row);
  return rows;
}

function colIndexFromRef(ref) {
  const letters = (ref || "").replace(/[^A-Z]/gi, "").toUpperCase();
  let col = 0;
  for (let i = 0; i < letters.length; i++) col = col * 26 + (letters.charCodeAt(i) - 64);
  return Math.max(0, col - 1);
}

// 23. Excel (.xlsx / .csv) to PDF
export function ExcelToPdf() {
  const [file, setFile] = useState(null);
  const [sheets, setSheets] = useState([]);
  const [activeSheet, setActiveSheet] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState("");

  const handleSpreadsheet = async (selected) => {
    setFile(selected);
    setError("");
    setOutput(null);
    const lower = selected.name.toLowerCase();
    try {
      if (lower.endsWith(".csv")) {
        const rows = parseCsvRows(await selected.text());
        if (!rows.length) throw new Error("CSV file contains no rows.");
        setSheets([{ name: selected.name.replace(/\.csv$/i, ""), rows }]);
        setActiveSheet(0);
        return;
      }

      const JSZip = (await import("jszip")).default;
      const zip = await JSZip.loadAsync(await selected.arrayBuffer());
      const parser = new DOMParser();

      const sharedStrings = [];
      const ssFile = zip.file("xl/sharedStrings.xml");
      if (ssFile) {
        const ssDoc = parser.parseFromString(await ssFile.async("string"), "application/xml");
        for (const si of Array.from(ssDoc.getElementsByTagName("si"))) {
          sharedStrings.push(Array.from(si.getElementsByTagName("t")).map((t) => t.textContent || "").join(""));
        }
      }

      const sheetPaths = Object.keys(zip.files)
        .filter((p) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(p))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      if (!sheetPaths.length) throw new Error("Could not find worksheets in this .xlsx workbook.");

      const parsedSheets = [];
      for (let sIdx = 0; sIdx < sheetPaths.length; sIdx++) {
        const sXml = await zip.file(sheetPaths[sIdx]).async("string");
        const sDoc = parser.parseFromString(sXml, "application/xml");
        const rows = [];
        for (const rNode of Array.from(sDoc.getElementsByTagName("row"))) {
          const rowArr = [];
          for (const c of Array.from(rNode.getElementsByTagName("c"))) {
            const colIdx = colIndexFromRef(c.getAttribute("r"));
            const type = c.getAttribute("t");
            let val = "";
            if (type === "s") val = sharedStrings[parseInt(c.getElementsByTagName("v")[0]?.textContent || "0", 10)] ?? "";
            else if (type === "inlineStr") val = Array.from(c.getElementsByTagName("t")).map((t) => t.textContent || "").join("");
            else val = c.getElementsByTagName("v")[0]?.textContent || "";
            while (rowArr.length <= colIdx) rowArr.push("");
            rowArr[colIdx] = val;
          }
          if (rowArr.some((x) => x !== "")) rows.push(rowArr);
        }
        if (rows.length > 0) parsedSheets.push({ name: `Sheet ${sIdx + 1}`, rows });
      }
      if (!parsedSheets.length) throw new Error("Workbook worksheets were empty.");
      setSheets(parsedSheets);
      setActiveSheet(0);
    } catch (e) {
      setError(e?.message || "Failed to parse Excel workbook.");
    }
  };

  const currentRows = sheets[activeSheet]?.rows || [];
  const colCount = currentRows.length ? Math.max(1, ...currentRows.map((r) => r.length)) : 3;

  const generate = async () => {
    if (!sheets.length) return;
    setGenerating(true);
    setError("");
    try {
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      for (const sheet of sheets) {
        const cols = Math.min(8, Math.max(1, ...sheet.rows.map((r) => r.length)));
        const landscape = cols > 4;
        const pageW = landscape ? 842 : 595;
        const pageH = landscape ? 595 : 842;
        const margin = 40;
        const colW = (pageW - margin * 2) / cols;
        let page = pdfDoc.addPage([pageW, pageH]);
        let y = pageH - margin;
        page.drawText(safeWinAnsi(sheet.name), { x: margin, y, size: 16, font: boldFont, color: rgb(0.09, 0.09, 0.09) });
        y -= 26;
        for (let rIdx = 0; rIdx < sheet.rows.length; rIdx++) {
          if (y < margin + 22) {
            page = pdfDoc.addPage([pageW, pageH]);
            y = pageH - margin;
          }
          const isHeader = rIdx === 0;
          for (let cIdx = 0; cIdx < cols; cIdx++) {
            const rawCell = safeWinAnsi(sheet.rows[rIdx]?.[cIdx] || "");
            const clipped = rawCell.length > Math.floor(colW / 5.5) ? rawCell.slice(0, Math.max(1, Math.floor(colW / 5.5) - 1)) + "…" : rawCell;
            page.drawText(clipped, { x: margin + cIdx * colW + 2, y, size: 9.5, font: isHeader ? boldFont : font, color: rgb(0.15, 0.15, 0.18) });
          }
          y -= 18;
          if (isHeader) {
            page.drawLine({ start: { x: margin, y: y + 10 }, end: { x: pageW - margin, y: y + 10 }, thickness: 0.75, color: rgb(0.8, 0.8, 0.8) });
            y -= 4;
          }
        }
      }
      const bytes = await pdfDoc.save();
      const base = (file?.name || "spreadsheet").replace(/\.(xlsx|csv)$/i, "");
      setOutput(await makePdfDownload(bytes, `${base}.pdf`));
    } catch (e) {
      setError(e?.message || "Failed to generate spreadsheet PDF.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <SplitStudio>
      <StudioPane
        title="Upload Spreadsheet (.xlsx / .csv)"
        meta={sheets.length ? `${sheets.length} sheet(s) · ${currentRows.length} rows` : ""}
        bodyMode
        actions={
          <>
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => {
                setFile(null);
                setSheets([{ name: "Sample Invoice", rows: [["Item", "Qty", "Total"], ["Studio Export", "1", "$0"], ["PDF Layout", "2", "$120"]] }]);
                setActiveSheet(0);
                setOutput(null);
              }}
            >
              <Sparkles size={13} />
              <span>Sample</span>
            </button>
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => {
                if (!sheets.length) {
                  setSheets([{ name: "Sheet1", rows: [["Column 1", "Column 2", "Column 3"], ["", "", ""]] }]);
                } else {
                  const copy = [...sheets];
                  copy[activeSheet] = { ...copy[activeSheet], rows: [...currentRows, Array(colCount).fill("")] };
                  setSheets(copy);
                }
              }}
            >
              <Plus size={13} />
              <span>Row</span>
            </button>
            {(file || sheets.length > 0) && (
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => { setFile(null); setSheets([]); setOutput(null); setError(""); }}
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            )}
          </>
        }
        footer={
          sheets.length > 0 ? (
            <button type="button" onClick={generate} className="ilc-btn ilc-btn-primary" disabled={generating}>
              <FileSpreadsheet size={15} />
              <span>{generating ? "Exporting..." : "Export Table as PDF"}</span>
            </button>
          ) : null
        }
      >
        {!file && sheets.length === 0 ? (
          <UploadDropzone
            onFilesSelected={handleSpreadsheet}
            accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
            title="Drop an Excel (.xlsx) or CSV file"
            hint="Or click Sample / + Row above to build a table manually"
          />
        ) : (
          <>
            {file && <FilePreview file={file} onRemove={() => { setFile(null); setSheets([]); setOutput(null); }} />}
            {sheets.length > 1 && (
              <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                {sheets.map((s, idx) => (
                  <button
                    key={s.name}
                    type="button"
                    className={`ilc-btn ilc-btn-sm ${activeSheet === idx ? "ilc-btn-primary" : "ilc-btn-secondary"}`}
                    onClick={() => setActiveSheet(idx)}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            )}
            <div style={{ overflowX: "auto", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", maxHeight: "230px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem" }}>
                <tbody>
                  {currentRows.slice(0, 25).map((row, rIdx) => (
                    <tr key={rIdx} style={{ borderBottom: "1px solid var(--border)" }}>
                      {Array.from({ length: colCount }).map((_, cIdx) => (
                        <td key={cIdx} style={{ padding: "0.25rem" }}>
                          <input
                            type="text"
                            value={row[cIdx] ?? ""}
                            onChange={(e) => {
                              const copy = [...sheets];
                              const rows = copy[activeSheet].rows.map((r) => [...r]);
                              rows[rIdx][cIdx] = e.target.value;
                              copy[activeSheet] = { ...copy[activeSheet], rows };
                              setSheets(copy);
                            }}
                            className="ilc-input"
                            style={{ width: "100%", minWidth: "75px", padding: "0.28rem 0.4rem", fontWeight: rIdx === 0 ? 700 : 400 }}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        {error && (
          <div style={{ padding: "0.65rem", borderRadius: "var(--radius-sm)", backgroundColor: "var(--error-light)", color: "var(--error)", fontSize: "0.82rem" }}>
            {error}
          </div>
        )}
      </StudioPane>

      <PdfOutputPane
        title="Spreadsheet PDF Preview"
        output={output}
        loading={generating}
        emptyTitle="Spreadsheet PDF appears here"
        emptyHint="Upload .xlsx / .csv or build rows manually on the left and export to PDF."
      />
    </SplitStudio>
  );
}

// 24. PPT to PDF
export function PptToPdf() {
  const [file, setFile] = useState(null);
  const [slides, setSlides] = useState([]);
  const [compiling, setCompiling] = useState(false);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState("");

  const handlePptx = async (selected) => {
    setFile(selected);
    setError("");
    setOutput(null);
    try {
      const JSZip = (await import("jszip")).default;
      const zip = await JSZip.loadAsync(await selected.arrayBuffer());
      const slidePaths = Object.keys(zip.files)
        .filter((p) => /^ppt\/slides\/slide\d+\.xml$/i.test(p))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      if (!slidePaths.length) throw new Error("Could not find slide XML files inside this .pptx presentation.");

      const parser = new DOMParser();
      const imported = [];
      for (let i = 0; i < slidePaths.length; i++) {
        const xml = await zip.file(slidePaths[i]).async("string");
        const doc = parser.parseFromString(xml, "application/xml");
        const texts = Array.from(doc.getElementsByTagName("a:t")).map((t) => (t.textContent || "").trim()).filter(Boolean);
        imported.push({ title: texts[0] || `Slide ${i + 1}`, body: texts.slice(1).join("\n") });
      }
      setSlides(imported);
    } catch (e) {
      setError(e?.message || "Could not extract slides from .pptx. Try manual slides using + Slide.");
    }
  };

  const compileSlides = async () => {
    if (!slides.length) return;
    setCompiling(true);
    setError("");
    try {
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      for (const slide of slides) {
        const page = pdfDoc.addPage([792, 594]);
        page.drawRectangle({
          x: 32,
          y: 32,
          width: 728,
          height: 530,
          borderColor: rgb(0.36, 0.31, 0.91),
          borderWidth: 1.5,
          color: rgb(0.99, 0.99, 0.98),
        });
        let y = 510;
        for (const tl of wrapTextLines(slide.title || "Untitled Slide", boldFont, 24, 650)) {
          page.drawText(tl, { x: 64, y, size: 24, font: boldFont, color: rgb(0.09, 0.09, 0.09) });
          y -= 30;
        }
        y -= 14;
        for (const rawLine of (slide.body || "").split(/\r?\n/)) {
          for (const wl of wrapTextLines(rawLine, font, 14, 650)) {
            if (y > 60) {
              page.drawText(wl, { x: 64, y, size: 14, font, color: rgb(0.24, 0.24, 0.27) });
              y -= 22;
            }
          }
          y -= 6;
        }
      }
      const bytes = await pdfDoc.save();
      const base = (file?.name || "presentation").replace(/\.pptx$/i, "");
      setOutput(await makePdfDownload(bytes, `${base}.pdf`));
    } catch (e) {
      setError(e?.message || "Failed to compile slides to PDF.");
    } finally {
      setCompiling(false);
    }
  };

  return (
    <SplitStudio>
      <StudioPane
        title="Upload .pptx or Build Slides"
        meta={slides.length ? `${slides.length} slide(s)` : ""}
        bodyMode
        actions={
          <>
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => {
                setFile(null);
                setSlides([
                  { title: "Presentation Overview", body: "Built locally inside Toolkit\nPrivate browser-based Slide-to-PDF builder" },
                  { title: "Key Highlights", body: "Clean formatting & landscape framing\nZero server uploads" },
                ]);
                setOutput(null);
              }}
            >
              <Sparkles size={13} />
              <span>Sample</span>
            </button>
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => setSlides((prev) => [...prev, { title: `Slide ${prev.length + 1}`, body: "" }])}
            >
              <Plus size={13} />
              <span>Slide</span>
            </button>
            {(file || slides.length > 0) && (
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => { setFile(null); setSlides([]); setOutput(null); setError(""); }}
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            )}
          </>
        }
        footer={
          slides.length > 0 ? (
            <button type="button" onClick={compileSlides} className="ilc-btn ilc-btn-primary" disabled={compiling}>
              <Presentation size={15} />
              <span>{compiling ? "Compiling..." : "Export Slides as PDF"}</span>
            </button>
          ) : null
        }
      >
        {!file && slides.length === 0 ? (
          <UploadDropzone
            onFilesSelected={handlePptx}
            accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
            title="Drop a .pptx presentation to extract slide text"
            hint="Or click Sample / + Slide above to compose manually (charts/animations excluded)"
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem", maxHeight: "290px", overflowY: "auto" }}>
            {slides.map((s, idx) => (
              <div key={idx} style={{ padding: "0.7rem", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", backgroundColor: "var(--bg-surface)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                  <span style={{ fontWeight: 700, fontSize: "0.78rem" }}>Slide {idx + 1}</span>
                  <button type="button" className="ilc-icon-btn ilc-btn-danger-ghost" style={{ width: 26, height: 26 }} onClick={() => setSlides(slides.filter((_, i) => i !== idx))} aria-label="Remove slide">
                    <Trash2 size={12} />
                  </button>
                </div>
                <input
                  type="text"
                  value={s.title}
                  onChange={(e) => {
                    const next = [...slides];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setSlides(next);
                  }}
                  placeholder="Slide title"
                  className="ilc-input"
                  style={{ width: "100%", padding: "0.4rem 0.55rem", marginBottom: "0.4rem", fontSize: "0.84rem" }}
                />
                <textarea
                  value={s.body}
                  onChange={(e) => {
                    const next = [...slides];
                    next[idx] = { ...next[idx], body: e.target.value };
                    setSlides(next);
                  }}
                  placeholder="Slide lines..."
                  className="ilc-textarea"
                  style={{ width: "100%", height: "64px", padding: "0.4rem 0.55rem", fontSize: "0.82rem" }}
                />
              </div>
            ))}
          </div>
        )}
        {error && (
          <div style={{ padding: "0.65rem", borderRadius: "var(--radius-sm)", backgroundColor: "var(--error-light)", color: "var(--error)", fontSize: "0.82rem" }}>
            {error}
          </div>
        )}
      </StudioPane>

      <PdfOutputPane
        title="Presentation PDF Preview"
        output={output}
        loading={compiling}
        emptyTitle="Presentation PDF appears here"
        emptyHint="Upload .pptx or author slides on the left and export landscape PDF pages."
      />
    </SplitStudio>
  );
}

// 25. Text to PDF
export function TextToPdf() {
  const [text, setText] = useState("");
  const [fontSize, setFontSize] = useState(11);
  const [compiling, setCompiling] = useState(false);
  const [output, setOutput] = useState(null);
  const [error, setError] = useState("");

  const compile = async () => {
    if (!text.trim()) return;
    setCompiling(true);
    setError("");
    try {
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const pageW = 595;
      const pageH = 842;
      const margin = 48;
      const maxWidth = pageW - margin * 2;
      const lineHeight = fontSize + 6;
      let page = pdfDoc.addPage([pageW, pageH]);
      let y = pageH - margin;

      for (const rawLine of text.split(/\r?\n/)) {
        for (const wl of wrapTextLines(rawLine, font, fontSize, maxWidth)) {
          if (y < margin + lineHeight) {
            page = pdfDoc.addPage([pageW, pageH]);
            y = pageH - margin;
          }
          page.drawText(wl, { x: margin, y, size: fontSize, font, color: rgb(0.12, 0.12, 0.14) });
          y -= lineHeight;
        }
      }
      const bytes = await pdfDoc.save();
      setOutput(await makePdfDownload(bytes, "text_document.pdf"));
    } catch (e) {
      setError(e?.message || "Failed to compile text into PDF.");
    } finally {
      setCompiling(false);
    }
  };

  return (
    <SplitStudio>
      <StudioPane
        title="Upload Text or Type Manually"
        meta={text ? `${text.length.toLocaleString()} chars` : ""}
        bodyMode
        actions={
          <>
            <button
              type="button"
              className="ilc-btn ilc-btn-secondary ilc-btn-sm"
              onClick={() => {
                setText("Toolkit Text to PDF\n\nEverything compiles cleanly into wrapped A4 pages inside your browser with zero uploads.");
                setOutput(null);
              }}
            >
              <Sparkles size={13} />
              <span>Sample</span>
            </button>
            {text && (
              <button
                type="button"
                className="ilc-btn ilc-btn-secondary ilc-btn-sm"
                onClick={() => { setText(""); setOutput(null); setError(""); }}
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
            )}
          </>
        }
        footer={
          <div style={{ display: "flex", gap: "0.65rem", alignItems: "flex-end", flexWrap: "wrap" }}>
            <select
              value={fontSize}
              onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
              className="ilc-select"
              style={{ height: "38px", padding: "0 0.6rem", fontSize: "0.84rem" }}
              aria-label="Font size"
            >
              <option value="10">10 pt</option>
              <option value="11">11 pt</option>
              <option value="12">12 pt</option>
              <option value="14">14 pt</option>
            </select>
            <button type="button" onClick={compile} className="ilc-btn ilc-btn-primary" disabled={compiling || !text.trim()}>
              <FileText size={15} />
              <span>{compiling ? "Compiling..." : "Compile & Preview PDF"}</span>
            </button>
          </div>
        }
      >
        {!text && (
          <UploadDropzone
            onFilesSelected={async (f) => {
              setError("");
              setOutput(null);
              setText(await f.text());
            }}
            accept=".txt,.md,.log,text/plain"
            title="Drop a .txt or .md file"
            hint="Or enter plain text manually below"
          />
        )}
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setOutput(null);
          }}
          placeholder="Type or paste plain text here..."
          className="ilc-textarea"
          style={{ width: "100%", flex: 1, minHeight: text ? "210px" : "95px", padding: "0.65rem", fontSize: "0.88rem" }}
        />
        {error && (
          <div style={{ padding: "0.65rem", borderRadius: "var(--radius-sm)", backgroundColor: "var(--error-light)", color: "var(--error)", fontSize: "0.82rem" }}>
            {error}
          </div>
        )}
      </StudioPane>

      <PdfOutputPane
        title="Text PDF Preview"
        output={output}
        loading={compiling}
        emptyTitle="Compiled PDF appears here"
        emptyHint="Upload a text file or type on the left and click Compile & Preview PDF."
      />
    </SplitStudio>
  );
}
