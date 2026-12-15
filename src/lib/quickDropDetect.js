import { tools } from "../data/tools";

const bySlug = (slugs) =>
  slugs.map((s) => tools.find((t) => t.slug === s)).filter(Boolean);

/**
 * Inspect an uploaded/dropped File (MIME type + extension) and return
 * an honest client-side detection summary + matching tools.
 */
export function detectFileInput(file) {
  if (!file) return null;
  const name = file.name || "Untitled file";
  const ext = name.includes(".") ? name.split(".").pop().toLowerCase() : "";
  const mime = (file.type || "").toLowerCase();

  if (mime === "image/svg+xml" || ext === "svg") {
    return {
      kind: "svg",
      badge: "SVG Vector",
      summary: `${name} (${formatBytes(file.size)}) — Scalable Vector Graphic detected`,
      toolSlugs: ["svg-optimizer", "svg-to-png", "svg-compressor", "vector-viewer"],
      suggestedTools: bySlug(["svg-optimizer", "svg-to-png", "svg-compressor", "vector-viewer"]),
    };
  }

  if (mime === "image/jpeg" || ext === "jpg" || ext === "jpeg") {
    return {
      kind: "image",
      badge: "JPEG Image",
      summary: `${name} (${formatBytes(file.size)}) — JPG raster image ready for browser editing`,
      suggestedTools: bySlug([
        "jpg-to-png",
        "image-converter",
        "image-compressor",
        "jpg-to-pdf",
        "image-resizer",
        "crop-image",
        "rotate-image",
        "watermark-image",
        "image-to-base64",
      ]),
    };
  }

  if (mime === "image/png" || ext === "png") {
    return {
      kind: "image",
      badge: "PNG Image",
      summary: `${name} (${formatBytes(file.size)}) — PNG image detected`,
      suggestedTools: bySlug([
        "png-to-jpg",
        "image-converter",
        "png-to-svg",
        "image-compressor",
        "jpg-to-pdf",
        "favicon-generator",
        "image-color-picker",
        "image-resizer",
        "crop-image",
        "background-remover",
        "qr-scanner",
        "barcode-reader",
        "image-to-base64",
      ]),
    };
  }

  if (mime === "image/webp" || ext === "webp") {
    return {
      kind: "image",
      badge: "WEBP Image",
      summary: `${name} (${formatBytes(file.size)}) — WEBP image detected`,
      suggestedTools: bySlug([
        "webp-to-png",
        "image-converter",
        "image-compressor",
        "image-resizer",
        "crop-image",
        "background-remover",
        "image-to-base64",
      ]),
    };
  }

  if (mime.startsWith("image/")) {
    return {
      kind: "image",
      badge: ext ? ext.toUpperCase() : "Image",
      summary: `${name} (${formatBytes(file.size)}) — Raster image detected`,
      suggestedTools: bySlug([
        "image-converter",
        "jpg-to-png",
        "png-to-jpg",
        "image-compressor",
        "image-resizer",
        "crop-image",
        "background-remover",
        "image-to-base64",
      ]),
    };
  }

  if (mime === "application/pdf" || ext === "pdf") {
    return {
      kind: "pdf",
      badge: "PDF Document",
      summary: `${name} (${formatBytes(file.size)}) — PDF file detected`,
      suggestedTools: bySlug([
        "merge-pdf",
        "split-pdf",
        "compress-pdf",
        "pdf-to-jpg",
        "organize-pdf",
        "pdf-to-word",
        "rotate-pdf",
        "add-page-numbers",
        "watermark-pdf",
        "pdf-unlock",
        "pdf-protect",
      ]),
    };
  }

  if (
    ext === "docx" ||
    mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return {
      kind: "docx",
      badge: "Word (.docx)",
      summary: `${name} (${formatBytes(file.size)}) — Word document ready to convert to PDF`,
      suggestedTools: bySlug(["word-to-pdf"]),
    };
  }

  if (
    ext === "xlsx" ||
    ext === "csv" ||
    mime === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    mime === "text/csv"
  ) {
    return {
      kind: "xlsx",
      badge: ext === "csv" ? "CSV Sheet" : "Excel (.xlsx)",
      summary: `${name} (${formatBytes(file.size)}) — Spreadsheet ready to convert to PDF`,
      suggestedTools: bySlug(ext === "csv" || mime === "text/csv" ? ["csv-to-json", "excel-to-pdf"] : ["excel-to-pdf"]),
    };
  }

  if (
    ext === "pptx" ||
    mime === "application/vnd.openxmlformats-officedocument.presentationml.presentation"
  ) {
    return {
      kind: "pptx",
      badge: "PowerPoint (.pptx)",
      summary: `${name} (${formatBytes(file.size)}) — Presentation slides ready for PPT to PDF`,
      suggestedTools: bySlug(["ppt-to-pdf"]),
    };
  }

  if (ext === "json" || mime === "application/json") {
    return {
      kind: "json",
      badge: "JSON File",
      summary: `${name} (${formatBytes(file.size)}) — JSON data file detected`,
      suggestedTools: bySlug(["json-formatter", "json-validator", "json-to-csv", "base64-encoder"]),
    };
  }

  if (ext === "xml" || mime.includes("xml")) {
    return {
      kind: "xml",
      badge: "XML File",
      summary: `${name} (${formatBytes(file.size)}) — XML markup file detected`,
      suggestedTools: bySlug(["xml-formatter", "html-minifier"]),
    };
  }

  if (ext === "html" || ext === "htm" || ext === "css" || ext === "js") {
    const map = {
      html: ["html-minifier", "code-beautifier"],
      htm: ["html-minifier", "code-beautifier"],
      css: ["css-minifier", "code-beautifier"],
      js: ["js-minifier", "code-beautifier"],
    };
    return {
      kind: "code",
      badge: `${ext.toUpperCase()} Source`,
      summary: `${name} (${formatBytes(file.size)}) — Web source file detected`,
      suggestedTools: bySlug(map[ext]),
    };
  }

  if (ext === "md" || ext === "markdown") {
    return {
      kind: "markdown",
      badge: "Markdown",
      summary: `${name} (${formatBytes(file.size)}) — Markdown file detected`,
      suggestedTools: bySlug(["markdown-previewer", "word-counter", "text-to-pdf"]),
    };
  }

  if (ext === "txt" || mime.startsWith("text/")) {
    return {
      kind: "text",
      badge: "Plain Text",
      summary: `${name} (${formatBytes(file.size)}) — Text file detected`,
      suggestedTools: bySlug([
        "text-to-pdf",
        "word-counter",
        "remove-duplicate-lines",
        "case-converter",
        "text-sorter",
      ]),
    };
  }

  return {
    kind: "unknown",
    badge: ext ? `.${ext.toUpperCase()} File` : "File Detected",
    summary: `${name} (${formatBytes(file.size)}) — Not a specialized format match; browse all tools below or encode via Base64.`,
    suggestedTools: [],
  };
}

/**
 * Inspect pasted or typed text/URL/code/color and return accurate tool suggestions
 * without claiming detection on ambiguous input.
 */
export function detectTextInput(raw) {
  const value = (raw || "").trim();
  if (!value) return null;

  // Color formats: HEX (#fff or #ffffff) or rgb(r, g, b)
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) {
    return {
      kind: "color",
      badge: "HEX Color",
      previewColor: value,
      summary: `Valid HEX color code ${value.toUpperCase()} detected.`,
      suggestedTools: bySlug(["hex-to-rgb", "color-picker", "palette-generator", "gradient-generator"]),
    };
  }

  if (/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*[\d.]+)?\s*\)$/i.test(value)) {
    return {
      kind: "color",
      badge: "RGB Color",
      previewColor: value,
      summary: `Valid RGB color expression detected.`,
      suggestedTools: bySlug(["rgb-to-hex", "color-picker", "palette-generator"]),
    };
  }

  // URL
  if (/^https?:\/\/\S+$/i.test(value)) {
    const hasEncoded = /%[0-9a-f]{2}/i.test(value);
    return {
      kind: "url",
      badge: hasEncoded ? "Encoded URL" : "Web URL",
      summary: `Valid HTTP/HTTPS link detected (${value.length} chars).`,
      suggestedTools: bySlug(
        hasEncoded
          ? ["url-decoder", "url-encoder", "qr-code-generator", "base64-encoder"]
          : ["qr-code-generator", "url-encoder", "url-decoder", "base64-encoder"]
      ),
    };
  }

  // Valid JSON
  if ((value.startsWith("{") && value.endsWith("}")) || (value.startsWith("[") && value.endsWith("]"))) {
    try {
      JSON.parse(value);
      return {
        kind: "json",
        badge: "Valid JSON",
        summary: `Parsed valid JSON payload (${value.length} chars).`,
        suggestedTools: bySlug(["json-formatter", "json-validator", "json-to-csv", "base64-encoder"]),
      };
    } catch {
      return {
        kind: "json-invalid",
        badge: "JSON-like Syntax",
        summary: `Looks like JSON but has a syntax issue — inspect and repair in JSON Validator or Formatter.`,
        suggestedTools: bySlug(["json-validator", "json-formatter"]),
      };
    }
  }

  // JWT (header.payload.signature)
  if (/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value)) {
    return {
      kind: "jwt",
      badge: "JWT Token",
      summary: `3-part JSON Web Token pattern detected.`,
      suggestedTools: bySlug(["jwt-decoder", "base64-decoder"]),
    };
  }

  // SVG markup
  if (/<svg[\s>]/i.test(value)) {
    return {
      kind: "svg",
      badge: "SVG Markup",
      summary: `Inline <svg> vector markup detected.`,
      suggestedTools: bySlug(["svg-optimizer", "svg-to-png", "svg-compressor", "vector-viewer"]),
    };
  }

  // HTML / XML markup
  if (/^\s*<(!DOCTYPE|html|div|section|head|body|xml|\?xml)/i.test(value)) {
    const isXml = /^\s*<\?xml/i.test(value);
    return {
      kind: "markup",
      badge: isXml ? "XML Document" : "HTML Markup",
      summary: `${isXml ? "XML" : "HTML"} code detected (${value.length} chars).`,
      suggestedTools: bySlug(
        isXml
          ? ["xml-formatter", "html-minifier"]
          : ["html-minifier", "code-beautifier", "xml-formatter"]
      ),
    };
  }

  // SQL query
  if (/^\s*(SELECT|INSERT\s+INTO|UPDATE|DELETE\s+FROM|CREATE\s+TABLE)\b/i.test(value)) {
    return {
      kind: "sql",
      badge: "SQL Query",
      summary: `SQL statement detected.`,
      suggestedTools: bySlug(["sql-formatter"]),
    };
  }

  // Strict Base64 check (only when single token >= 16 chars & valid padding)
  if (
    value.length >= 16 &&
    value.length % 4 === 0 &&
    /^[A-Za-z0-9+/]+={0,2}$/.test(value)
  ) {
    return {
      kind: "base64",
      badge: "Base64 String",
      summary: `Base64-formatted string (${value.length} chars) detected.`,
      suggestedTools: bySlug(["base64-decoder", "base64-encoder"]),
    };
  }

  // General text / multiline list / markdown
  const lines = value.split(/\r?\n/);
  const words = value.trim().split(/\s+/).length;
  const hasMarkdown = /(^|\n)#{1,3}\s|\*\*[^*]+\*\*|```/.test(value);

  return {
    kind: "text",
    badge: hasMarkdown ? "Markdown / Text" : "Plain Text",
    summary: `${words} word${words === 1 ? "" : "s"} across ${lines.length} line${lines.length === 1 ? "" : "s"} (${value.length} chars).`,
    suggestedTools: bySlug(
      hasMarkdown
        ? ["markdown-previewer", "word-counter", "text-to-pdf", "case-converter"]
        : [
            "word-counter",
            "case-converter",
            "remove-duplicate-lines",
            "text-sorter",
            "text-to-pdf",
            "base64-encoder",
          ]
    ),
  };
}

export function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, idx)).toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}
