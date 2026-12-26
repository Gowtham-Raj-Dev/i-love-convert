/* Makes a PDF smaller in the browser: the pictures inside it are scaled down and saved again as JPEG,
   text and lines are left alone. Pictures this can't redraw with the right colors (CMYK, masks, indexed,
   fax scans...) are kept exactly as they are. */
import { PDFArray, PDFDocument, PDFName, PDFNumber, PDFRawStream, decodePDFRawStream } from "pdf-lib";

export const PDF_LEVELS = {
  low: { label: "Low", maxSide: 2400, quality: 0.82, hint: "Best quality. For printing." },
  medium: { label: "Medium", maxSide: 1754, quality: 0.68, hint: "Good for email and reading on a screen." },
  high: { label: "High", maxSide: 1100, quality: 0.5, hint: "Smallest file. Pictures look softer." },
};

const MAX_PIXELS = 80_000_000;
const n = (s) => PDFName.of(s);

/** 3 for RGB, 1 for gray, 0 for color spaces we leave alone. */
function channels(cs, ctx) {
  if (cs instanceof PDFName) return { DeviceRGB: 3, DeviceGray: 1 }[cs.decodeText()] || 0;
  if (!(cs instanceof PDFArray) || !(cs.lookup(0) instanceof PDFName)) return 0;
  const kind = cs.lookup(0).decodeText();
  if (kind === "CalRGB") return 3;
  if (kind === "CalGray") return 1;
  if (kind !== "ICCBased") return 0;
  const count = ctx.lookup(cs.get(1))?.dict?.lookup(n("N"));
  const c = count instanceof PDFNumber ? count.asNumber() : 0;
  return c === 1 || c === 3 ? c : 0;
}

/** Color components of a JPEG, plus its bytes without EXIF: PDF readers ignore photo rotation, browsers don't. */
function readJpeg(bytes) {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  const parts = [bytes.subarray(0, 2)];
  let i = 2;
  let comps = 0;
  while (i + 4 <= bytes.length && bytes[i] === 0xff) {
    const marker = bytes[i + 1];
    if (marker === 0xff) {
      i += 1;
      continue;
    }
    if (marker === 0xda) break;
    const end = i + 2 + ((bytes[i + 2] << 8) | bytes[i + 3]);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) comps = bytes[i + 9];
    if (marker !== 0xe1) parts.push(bytes.subarray(i, end));
    i = end;
  }
  parts.push(bytes.subarray(i));
  return { comps, blob: new Blob(parts, { type: "image/jpeg" }) };
}

/** Undoes the PNG row filters that many PDF writers use inside Flate data. */
function undoPredictor(data, rowBytes, bpp, height) {
  const out = new Uint8Array(rowBytes * height);
  for (let y = 0; y < height; y++) {
    const type = data[y * (rowBytes + 1)];
    const src = y * (rowBytes + 1) + 1;
    const dst = y * rowBytes;
    for (let x = 0; x < rowBytes; x++) {
      const a = x >= bpp ? out[dst + x - bpp] : 0;
      const b = y ? out[dst + x - rowBytes] : 0;
      let add = 0;
      if (type === 1) add = a;
      else if (type === 2) add = b;
      else if (type === 3) add = (a + b) >> 1;
      else if (type === 4) {
        const c = x >= bpp && y ? out[dst + x - rowBytes - bpp] : 0;
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      out[dst + x] = data[src + x] + add;
    }
  }
  return out;
}

async function decodeImage(stream, ctx) {
  const { dict } = stream;
  const get = (k) => dict.lookup(n(k));
  const num = (d, k, fallback) => {
    const v = d.lookup(n(k));
    return v instanceof PDFNumber ? v.asNumber() : fallback;
  };
  // Color-key masks and custom value ranges depend on the exact pixel values.
  if (String(get("ImageMask")) === "true" || get("Decode") || get("Mask") instanceof PDFArray) return null;
  if (get("SMask")?.dict?.has(n("Matte"))) return null;

  const width = num(dict, "Width", 0);
  const height = num(dict, "Height", 0);
  if (!width || !height || width * height > MAX_PIXELS || num(dict, "BitsPerComponent", 0) !== 8) return null;
  const ch = channels(get("ColorSpace"), ctx);
  if (!ch) return null;

  let filter = get("Filter");
  let parms = get("DecodeParms");
  if (filter instanceof PDFArray) {
    if (filter.size() !== 1) return null;
    filter = filter.lookup(0);
  }
  if (parms instanceof PDFArray) parms = parms.size() ? parms.lookup(0) : undefined;
  if (!parms?.lookup) parms = undefined;
  const name = filter instanceof PDFName ? filter.decodeText() : "";

  if (name === "DCTDecode") {
    const jpg = readJpeg(stream.contents);
    if (!jpg || jpg.comps !== ch || parms?.has(n("ColorTransform"))) return null;
    const source = await createImageBitmap(jpg.blob, { colorSpaceConversion: "none" });
    return { source, width: source.width, height: source.height, ch };
  }
  if (name !== "FlateDecode") return null;

  const predictor = parms ? num(parms, "Predictor", 1) : 1;
  const rowBytes = width * ch;
  let raw = decodePDFRawStream(stream).decode();
  if (predictor >= 10) {
    if (num(parms, "Colors", 1) !== ch || num(parms, "Columns", 1) !== width || num(parms, "BitsPerComponent", 8) !== 8) return null;
    if (raw.length < (rowBytes + 1) * height) return null;
    raw = undoPredictor(raw, rowBytes, ch, height);
  } else if (predictor !== 1) return null;
  if (raw.length < rowBytes * height) return null;

  const px = new Uint8ClampedArray(width * height * 4);
  for (let i = 0, s = 0; i < px.length; i += 4, s += ch) {
    px[i] = raw[s];
    px[i + 1] = ch === 3 ? raw[s + 1] : raw[s];
    px[i + 2] = ch === 3 ? raw[s + 2] : raw[s];
    px[i + 3] = 255;
  }
  const source = await createImageBitmap(new ImageData(px, width, height), { colorSpaceConversion: "none" });
  return { source, width, height, ch };
}

async function shrinkImage(stream, ctx, { maxSide, quality }) {
  const img = await decodeImage(stream, ctx);
  if (!img) return null;
  const canvas = document.createElement("canvas");
  try {
    const k = Math.min(1, maxSide / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * k));
    canvas.height = Math.max(1, Math.round(img.height * k));
    const c = canvas.getContext("2d");
    c.imageSmoothingQuality = "high";
    c.drawImage(img.source, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((done) => canvas.toBlob(done, "image/jpeg", quality));
    // A tiny saving is not worth compressing the picture a second time.
    if (!blob || blob.size > stream.contents.length * 0.9) return null;

    const dict = stream.dict.clone(ctx);
    dict.delete(n("DecodeParms"));
    dict.set(n("Filter"), n("DCTDecode"));
    dict.set(n("Width"), PDFNumber.of(canvas.width));
    dict.set(n("Height"), PDFNumber.of(canvas.height));
    dict.set(n("Length"), PDFNumber.of(blob.size));
    if (img.ch === 1) dict.set(n("ColorSpace"), n("DeviceRGB")); // the canvas always writes color JPEGs
    return PDFRawStream.of(dict, new Uint8Array(await blob.arrayBuffer()));
  } finally {
    img.source.close();
    canvas.width = 0; // frees the memory at once, which matters on phones
  }
}

/** Returns { bytes, images, shrunk, smaller }. When nothing could be saved, bytes is the original file. */
export async function compressPdf(original, level = "medium", onProgress = () => {}) {
  const doc = await PDFDocument.load(original, { updateMetadata: false });
  const ctx = doc.context;
  const images = ctx
    .enumerateIndirectObjects()
    .filter(([, o]) => o instanceof PDFRawStream && o.dict.lookup(n("Subtype")) === n("Image"));

  let shrunk = 0;
  for (let i = 0; i < images.length; i++) {
    onProgress(i, images.length);
    const [ref, stream] = images[i];
    try {
      const next = await shrinkImage(stream, ctx, PDF_LEVELS[level]);
      if (next) {
        ctx.assign(ref, next);
        shrunk++;
      }
    } catch {
      // A picture the browser can't read stays as it is.
    }
  }
  onProgress(images.length, images.length);

  const bytes = await doc.save({ useObjectStreams: true });
  const smaller = bytes.length < original.byteLength;
  return { bytes: smaller ? bytes : new Uint8Array(original), images: images.length, shrunk: smaller ? shrunk : 0, smaller };
}
