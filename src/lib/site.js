export const SITE = {
  name: "CodeLove Toolkit",
  shortName: "Toolkit",
  tagline: "Everything you need to convert, create & optimize.",
  description:
    "70+ free browser-based tools for PDFs, images, vectors, developer code, text, colors, and QR/barcodes. Fast, free, private, and processed locally on your device.",
  url: "https://toolkit.codelove.in",
  domain: "toolkit.codelove.in",
  ogImage: "https://toolkit.codelove.in/og.png",
  email: "gowtham@codelove.in",
  creatorName: "Gowtham",
  creatorUrl: "https://gowtham.codelove.in",
  orgName: "CodeLove",
  orgUrl: "https://codelove.in",
  indexNowKey: "2c7c5ee4ac3ac04bee95a85d3a1eb7e2",
  adminTracker: "https://admin.codelove.in/t.js",
};

export const CATEGORY_STYLE = {
  "image-tools": {
    short: "Image",
    color: "#2563EB",
    tint: "rgba(37, 99, 235, 0.10)",
    darkColor: "#60A5FA",
    darkTint: "rgba(96, 165, 250, 0.15)",
  },
  "vector-tools": {
    short: "Vector",
    color: "#0891B2",
    tint: "rgba(8, 145, 178, 0.10)",
    darkColor: "#22D3EE",
    darkTint: "rgba(34, 211, 238, 0.14)",
  },
  "document-tools": {
    short: "PDF",
    color: "#E11D48",
    tint: "rgba(225, 29, 72, 0.09)",
    darkColor: "#FB7185",
    darkTint: "rgba(251, 113, 133, 0.15)",
  },
  "developer-tools": {
    short: "Developer",
    color: "#7C3AED",
    tint: "rgba(124, 58, 237, 0.10)",
    darkColor: "#A78BFA",
    darkTint: "rgba(167, 139, 250, 0.15)",
  },
  "text-tools": {
    short: "Text",
    color: "#D97706",
    tint: "rgba(217, 119, 6, 0.10)",
    darkColor: "#FBBF24",
    darkTint: "rgba(251, 191, 36, 0.14)",
  },
  "color-tools": {
    short: "Color",
    color: "#DB2777",
    tint: "rgba(219, 39, 119, 0.09)",
    darkColor: "#F472B6",
    darkTint: "rgba(244, 114, 182, 0.15)",
  },
  "web-tools": {
    short: "QR & Web",
    color: "#0D9488",
    tint: "rgba(13, 148, 136, 0.10)",
    darkColor: "#2DD4BF",
    darkTint: "rgba(45, 212, 191, 0.14)",
  },
};

/** Inline CSS variables so a component can switch category colors in light/dark mode. */
export function catVars(categoryId) {
  const m = CATEGORY_STYLE[categoryId] || CATEGORY_STYLE["document-tools"];
  return {
    "--cat-color": m.color,
    "--cat-tint": m.tint,
    "--cat-dark-color": m.darkColor || m.color,
    "--cat-dark-tint": m.darkTint || m.tint,
  };
}

/** Header menu groups (each opens a dropdown listing its tools). */
export const NAV_GROUPS = [
  {
    id: "pdf",
    label: "PDF Tools",
    blurb: "Merge, split, convert, number, and protect PDF files.",
    sections: ["document-tools"],
    href: "/category/document-tools/",
  },
  {
    id: "image",
    label: "Image Tools",
    blurb: "Compress, convert, resize, and edit photos and SVGs.",
    sections: ["image-tools", "vector-tools"],
    href: "/category/image-tools/",
  },
  {
    id: "dev",
    label: "Developer",
    blurb: "Format, convert, encode, and check code and data.",
    sections: ["developer-tools"],
    href: "/category/developer-tools/",
  },
  {
    id: "more",
    label: "More Tools",
    blurb: "Text, color, and QR code tools for everyday work.",
    sections: ["text-tools", "color-tools", "web-tools"],
    href: "/tools/",
  },
];

export const POPULAR_TOOL_SLUGS = [
  "image-compressor",
  "merge-pdf",
  "pdf-to-jpg",
  "jpg-to-pdf",
  "image-converter",
  "background-remover",
  "pdf-to-word",
  "qr-code-generator",
];

/** Quick links shown under the home search box. */
export const QUICK_PICK_SLUGS = [
  "image-compressor",
  "merge-pdf",
  "pdf-to-jpg",
  "jpg-to-pdf",
  "image-converter",
  "json-formatter",
];

export const CODELOVE_NETWORK = [
  { name: "CodeLove Home", url: "https://codelove.in", tag: "All Tools" },
  { name: "VOLTARC Arcade", url: "https://voltarc.codelove.in", tag: "3,000+ Games" },
  { name: "Satisfying Video Maker", url: "https://satisfying-video-maker.codelove.in", tag: "Video" },
  { name: "Free 3D Models", url: "https://models.codelove.in", tag: "GLB / GLTF" },
  { name: "HDRI Studio", url: "https://hdri.codelove.in", tag: "CC0 Skies" },
  { name: "PBR Textures", url: "https://pbr-textures.codelove.in", tag: "Materials" },
  { name: "VectorIcons", url: "https://icons.codelove.in", tag: "SVG & UI" },
  { name: "Free 3D Games", url: "https://games.codelove.in", tag: "3D WebGL" },
  { name: "JavaPlay", url: "https://javaplay.codelove.in", tag: "J2ME" },
  { name: "Webly", url: "https://webly.codelove.in", tag: "Website Tools" },
  { name: "Minisites", url: "https://minisites.codelove.in", tag: "Small Website" },
  { name: "Noise Remover", url: "https://noiseremover.codelove.in", tag: "Audio Tools" },
  { name: "Audio to Text", url: "https://audiototext.codelove.in", tag: "Audio Tools" },
  { name: "Audio Translator", url: "https://audiotranslator.codelove.in", tag: "Audio Tools" },
  { name: "Insta Downloader", url: "https://downloader.codelove.in", tag: "Media" },
  { name: "Link in Bio", url: "https://linkinbio.codelove.in", tag: "Creators" },
  { name: "Video to GIF", url: "https://videotogif.codelove.in", tag: "GIF" },
  { name: "Video to Images", url: "https://videotoimages.codelove.in", tag: "Frames" },
  { name: "Video Cut", url: "https://videocut.codelove.in", tag: "Trim" },
  { name: "AI Video Maker", url: "https://videomaker.codelove.in", tag: "AI" },
  { name: "UTubeFlow", url: "https://utubeflow.codelove.in", tag: "YouTube" },
  { name: "CodeLove Apps", url: "https://apps.codelove.in", tag: "Android" },
  { name: "Gowtham Portfolio", url: "https://gowtham.codelove.in", tag: "Creator" },
];
