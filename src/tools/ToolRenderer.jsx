"use client";

import dynamic from "next/dynamic";

const ToolLoading = () => (
  <div className="tk-tool-loading" role="status">
    <span className="tk-spinner" aria-hidden="true" />
    Loading the tool...
  </div>
);

const lazy = (loader, exportName) =>
  dynamic(() => loader().then((m) => m[exportName]), {
    ssr: false,
    loading: ToolLoading,
  });

const loadImageTools = () => import("./ImageTools");
const loadVectorTools = () => import("./VectorTools");
const loadDocumentTools = () => import("./DocumentTools");
const loadDeveloperTools = () => import("./DeveloperTools");
const loadTextTools = () => import("./TextTools");
const loadColorTools = () => import("./ColorTools");
const loadWebTools = () => import("./WebTools");
const loadImageExtras = () => import("./ImageExtraTools");
const loadPdfExtras = () => import("./PdfExtraTools");
const loadUtilityExtras = () => import("./UtilityExtraTools");

const componentsMap = {
  // Image Tools (10)
  "jpg-to-png": lazy(loadImageTools, "JpgToPng"),
  "png-to-jpg": lazy(loadImageTools, "PngToJpg"),
  "webp-to-png": lazy(loadImageTools, "WebpToPng"),
  "image-compressor": lazy(loadImageTools, "ImageCompressor"),
  "image-resizer": lazy(loadImageTools, "ImageResizer"),
  "crop-image": lazy(loadImageTools, "CropImage"),
  "rotate-image": lazy(loadImageTools, "RotateImage"),
  "watermark-image": lazy(loadImageTools, "WatermarkImage"),
  "background-remover": lazy(loadImageTools, "BackgroundRemover"),
  "image-to-base64": lazy(loadImageTools, "ImageToBase64"),

  // Vector Tools (5)
  "svg-optimizer": lazy(loadVectorTools, "SvgOptimizer"),
  "svg-to-png": lazy(loadVectorTools, "SvgToPng"),
  "png-to-svg": lazy(loadVectorTools, "PngToSvg"),
  "vector-viewer": lazy(loadVectorTools, "VectorViewer"),
  "svg-compressor": lazy(loadVectorTools, "SVGCompressor"),

  // Document Tools (10)
  "pdf-to-word": lazy(loadDocumentTools, "PdfToWord"),
  "word-to-pdf": lazy(loadDocumentTools, "WordToPdf"),
  "merge-pdf": lazy(loadDocumentTools, "MergePdf"),
  "split-pdf": lazy(loadDocumentTools, "SplitPdf"),
  "compress-pdf": lazy(loadDocumentTools, "CompressPdf"),
  "pdf-unlock": lazy(loadDocumentTools, "PdfUnlock"),
  "pdf-protect": lazy(loadDocumentTools, "PdfProtect"),
  "excel-to-pdf": lazy(loadDocumentTools, "ExcelToPdf"),
  "ppt-to-pdf": lazy(loadDocumentTools, "PptToPdf"),
  "text-to-pdf": lazy(loadDocumentTools, "TextToPdf"),

  // Developer Tools (15)
  "json-formatter": lazy(loadDeveloperTools, "JsonFormatter"),
  "json-validator": lazy(loadDeveloperTools, "JsonValidator"),
  "html-minifier": lazy(loadDeveloperTools, "HtmlMinifier"),
  "css-minifier": lazy(loadDeveloperTools, "CssMinifier"),
  "js-minifier": lazy(loadDeveloperTools, "JsMinifier"),
  "base64-encoder": lazy(loadDeveloperTools, "Base64Encoder"),
  "base64-decoder": lazy(loadDeveloperTools, "Base64Decoder"),
  "url-encoder": lazy(loadDeveloperTools, "UrlEncoder"),
  "url-decoder": lazy(loadDeveloperTools, "UrlDecoder"),
  "jwt-decoder": lazy(loadDeveloperTools, "JwtDecoder"),
  "regex-tester": lazy(loadDeveloperTools, "RegexTester"),
  "code-beautifier": lazy(loadDeveloperTools, "CodeBeautifier"),
  "xml-formatter": lazy(loadDeveloperTools, "XmlFormatter"),
  "sql-formatter": lazy(loadDeveloperTools, "SqlFormatter"),
  "markdown-previewer": lazy(loadDeveloperTools, "MarkdownPreviewer"),

  // Text Tools (5)
  "word-counter": lazy(loadTextTools, "WordCounter"),
  "character-counter": lazy(loadTextTools, "CharacterCounter"),
  "remove-duplicate-lines": lazy(loadTextTools, "RemoveDuplicateLines"),
  "case-converter": lazy(loadTextTools, "CaseConverter"),
  "text-sorter": lazy(loadTextTools, "TextSorter"),

  // Color Tools (5)
  "hex-to-rgb": lazy(loadColorTools, "HexToRgb"),
  "rgb-to-hex": lazy(loadColorTools, "RgbToHex"),
  "color-picker": lazy(loadColorTools, "ColorPicker"),
  "gradient-generator": lazy(loadColorTools, "GradientGenerator"),
  "palette-generator": lazy(loadColorTools, "PaletteGenerator"),

  // Web Tools (4)
  "qr-code-generator": lazy(loadWebTools, "QrCodeGenerator"),
  "qr-scanner": lazy(loadWebTools, "QrScanner"),
  "barcode-generator": lazy(loadWebTools, "BarcodeGenerator"),
  "barcode-reader": lazy(loadWebTools, "BarcodeReader"),

  // Newer tools
  "image-converter": lazy(loadImageExtras, "ImageConverter"),
  "favicon-generator": lazy(loadImageExtras, "FaviconGenerator"),
  "image-color-picker": lazy(loadImageExtras, "ImageColorPicker"),
  "jpg-to-pdf": lazy(loadPdfExtras, "JpgToPdf"),
  "pdf-to-jpg": lazy(loadPdfExtras, "PdfToJpg"),
  "organize-pdf": lazy(loadPdfExtras, "OrganizePdf"),
  "rotate-pdf": lazy(loadPdfExtras, "RotatePdf"),
  "add-page-numbers": lazy(loadPdfExtras, "AddPageNumbers"),
  "watermark-pdf": lazy(loadPdfExtras, "WatermarkPdf"),
  "hash-generator": lazy(loadUtilityExtras, "HashGenerator"),
  "uuid-generator": lazy(loadUtilityExtras, "UuidGenerator"),
  "password-generator": lazy(loadUtilityExtras, "PasswordGenerator"),
  "json-to-csv": lazy(loadUtilityExtras, "JsonToCsv"),
  "csv-to-json": lazy(loadUtilityExtras, "CsvToJson"),
  "timestamp-converter": lazy(loadUtilityExtras, "TimestampConverter"),
  "text-diff": lazy(loadUtilityExtras, "TextDiff"),
  "lorem-ipsum-generator": lazy(loadUtilityExtras, "LoremIpsumGenerator"),
};

export default function ToolRenderer({ slug }) {
  const Component = componentsMap[slug];

  if (!Component) {
    return (
      <div className="ilc-empty-state">
        <h3>Tool Not Found</h3>
        <p>The requested tool &ldquo;{slug}&rdquo; is not available.</p>
      </div>
    );
  }

  return <Component />;
}
