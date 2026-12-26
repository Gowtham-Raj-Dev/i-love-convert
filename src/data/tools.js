export const categories = [
  {
    id: "image-tools",
    name: "Image Tools",
    desc: "Compress, resize, crop, and convert images instantly in your browser.",
    icon: "Image",
    seoTitle: "Free Image Tools Online - Compress, Resize & Convert - CodeLove Toolkit",
    seoDesc: "Access free online image tools: JPG to PNG, image compressor, resizer, crop, rotate, watermark, background remover, and image to Base64 encoder.",
    keywords: "image tools, compress image, resize image, convert jpg, png to webp, background remover"
  },
  {
    id: "vector-tools",
    name: "Vector Tools",
    desc: "Optimize, view, and convert SVG and vector formats client-side.",
    icon: "Sparkles",
    seoTitle: "Vector & SVG Tools - Optimize, View & Convert - CodeLove Toolkit",
    seoDesc: "Free online vector utilities. Optimize SVGs, convert SVG to PNG, PNG to SVG trace, and view vector files securely without uploading to servers.",
    keywords: "svg optimizer, svg to png, png to svg, vector viewer, compress svg"
  },
  {
    id: "document-tools",
    name: "Document Tools",
    desc: "Manage, convert, and secure PDF, Word, Excel, and other document formats.",
    icon: "FileText",
    seoTitle: "Document & PDF Tools - Convert, Merge & Protect - CodeLove Toolkit",
    seoDesc: "Fast online PDF and document tools. Merge, split, compress, lock and unlock PDFs. Convert Word, Excel, PowerPoint, and Text to PDF directly.",
    keywords: "pdf merger, split pdf, compress pdf, word to pdf, excel to pdf, encrypt pdf"
  },
  {
    id: "developer-tools",
    name: "Developer Tools",
    desc: "Format, minify, validate, and convert code, JSON, SQL, base64, and regex.",
    icon: "Code",
    seoTitle: "Developer Utilities & Code Formatters - CodeLove Toolkit",
    seoDesc: "Essential tools for developers: JSON validators, minifiers (HTML, CSS, JS), base64/URL encoders, JWT decoders, SQL formatters, and markdown previewers.",
    keywords: "json validator, html minifier, css minifier, jwt decoder, regex tester, sql formatter"
  },
  {
    id: "text-tools",
    name: "Text Tools",
    desc: "Analyse, clean, sort, and format text files, words, and characters.",
    icon: "AlignLeft",
    seoTitle: "Text Processing Tools - Counter, Cleaner & Sorter - CodeLove Toolkit",
    seoDesc: "Free text manipulation tools. Word and character counters, duplicate line removers, case converters, and alphabetical text sorters.",
    keywords: "word counter, remove duplicate lines, case converter, text sorter, character count"
  },
  {
    id: "color-tools",
    name: "Color Tools",
    desc: "Pick, generate, and convert colors, gradients, and palettes.",
    icon: "Palette",
    seoTitle: "Color Palette & Gradient Generators - CodeLove Toolkit",
    seoDesc: "Create beautiful color schemes. HEX to RGB converters, visual color pickers, CSS gradient generators, and color palette generators.",
    keywords: "hex to rgb, color picker, gradient generator, palette generator, color converter"
  },
  {
    id: "web-tools",
    name: "Web Tools",
    desc: "Generate and scan QR codes and barcodes for websites and products.",
    icon: "Globe",
    seoTitle: "Web QR & Barcode Generator & Scanner - CodeLove Toolkit",
    seoDesc: "Generate QR codes and barcodes. Scan QR codes or read barcodes instantly from images using client-side scanning algorithms.",
    keywords: "qr generator, qr scanner, barcode generator, read barcode online, scan qr code"
  }
];

export const tools = [
  // IMAGE TOOLS
  {
    slug: "jpg-to-png",
    category: "image-tools",
    name: "JPG to PNG",
    title: "Free JPG to PNG Converter Online - Fast & Lightweight",
    desc: "Convert JPG images to PNG instantly using our free online converter tool. Fast, secure, lightweight, and mobile friendly.",
    h1: "JPG to PNG Converter",
    keywords: "jpg to png, image converter, free png converter, convert jpg online, lightweight image tool",
    faqs: [
      { q: "How to convert JPG to PNG?", a: "Simply upload your JPG file, and our tool will automatically convert and provide a high-quality PNG download link instantly." },
      { q: "Is this JPG to PNG tool free?", a: "Yes, Toolkit provides this tool 100% free with no limits, no registration required." },
      { q: "Are uploaded images secure?", a: "Absolutely! All processing is done client-side in your browser. Your images are never sent to any server." }
    ],
    steps: [
      "Select or drag-and-drop a JPG image.",
      "Wait for the image to load in the preview area.",
      "Click the 'Convert & Download' button to save it as PNG."
    ]
  },
  {
    slug: "png-to-jpg",
    category: "image-tools",
    name: "PNG to JPG",
    title: "Convert PNG to JPG Online Free - CodeLove Toolkit",
    desc: "Convert PNG files to JPG formats with adjustable quality compression. Fast, safe, and works directly in your browser.",
    h1: "PNG to JPG Converter",
    keywords: "png to jpg, convert png online, png converter, free jpg converter, client-side converter",
    faqs: [
      { q: "Can I adjust the quality of the output JPG?", a: "Yes, our tool provides a quality slider so you can balance file size and image clarity before downloading." },
      { q: "Why convert PNG to JPG?", a: "JPG files are usually much smaller in size, making them ideal for web pages, emails, and storage saving." },
      { q: "Is my privacy protected?", a: "Yes, files are processed on your device, ensuring maximum privacy." }
    ],
    steps: [
      "Upload your PNG file.",
      "Use the quality slider to set the output compression rate.",
      "Click 'Convert to JPG' and save the image."
    ]
  },
  {
    slug: "webp-to-png",
    category: "image-tools",
    name: "WEBP to PNG",
    title: "WEBP to PNG Converter - Free & Secure - CodeLove Toolkit",
    desc: "Convert modern WEBP images back to standard PNG format easily in seconds. 100% client-side, zero image uploads.",
    h1: "WEBP to PNG Converter",
    keywords: "webp to png, convert webp, codelove toolkit webp converter, webp image to png, static convert webp",
    faqs: [
      { q: "What is WEBP?", a: "WEBP is a modern image format by Google offering superior compression, but it isn't supported by some older software." },
      { q: "Does converting WEBP to PNG reduce quality?", a: "No, PNG is a lossless format, so the original pixels are preserved exactly as they are in the source WEBP." }
    ],
    steps: [
      "Select a WEBP file.",
      "Click 'Convert to PNG' to render the image.",
      "Download the lossless PNG file."
    ]
  },
  {
    slug: "image-compressor",
    category: "image-tools",
    name: "Image Compressor",
    title: "Compress Image Online Without Quality Loss - CodeLove Toolkit",
    desc: "Reduce image file sizes instantly. Compress JPG, PNG, or WEBP images with real-time file size comparison.",
    h1: "Online Image Compressor",
    keywords: "image compressor, compress image, reduce photo size, online photo shrinker, optimize image size",
    faqs: [
      { q: "How much file size can I save?", a: "Typically, you can reduce file sizes by 50% to 80% with little to no visible difference in quality." },
      { q: "Is there a limit on file size?", a: "Since compression is done directly in your browser using canvas, you can compress very large files without upload limits!" }
    ],
    steps: [
      "Upload any JPG, PNG, or WEBP image.",
      "Adjust the target quality level.",
      "Compare the original and compressed size in real-time, then download."
    ]
  },
  {
    slug: "image-resizer",
    category: "image-tools",
    name: "Image Resizer",
    title: "Resize Image Online - Width, Height & Aspect Ratio",
    desc: "Resize images to custom width and height. Lock aspect ratio or crop to match exact pixel dimensions.",
    h1: "Image Resizer Tool",
    keywords: "image resizer, resize image online, change image dimensions, scale photo, custom width height",
    faqs: [
      { q: "What is locking the aspect ratio?", a: "Locking the aspect ratio prevents your image from stretching or looking distorted by automatically calculating width/height ratios." }
    ],
    steps: [
      "Upload your image.",
      "Enter new pixel dimensions (width/height) or scale percentage.",
      "Decide if you want to keep the aspect ratio.",
      "Click 'Resize & Download' to save the output."
    ]
  },
  {
    slug: "crop-image",
    category: "image-tools",
    name: "Crop Image",
    title: "Crop Image Online - Free Image Cropping Tool",
    desc: "Crop images visually using an interactive cropping box. Select pre-defined ratios like 16:9, 4:3, 1:1, or crop freely.",
    h1: "Crop Image Tool",
    keywords: "crop image, crop photo online, crop tool, image trimmer, photo cropper, square crop",
    faqs: [
      { q: "Does cropping reduce image resolution?", a: "Cropping trims off the edges, so the output image will have the dimensions of your selected crop box." }
    ],
    steps: [
      "Upload an image to crop.",
      "Adjust the crop area handles to select the desired portion.",
      "Select a preset aspect ratio if needed.",
      "Click 'Crop & Download' to crop and export your file."
    ]
  },
  {
    slug: "rotate-image",
    category: "image-tools",
    name: "Rotate Image",
    title: "Rotate Image Online Free - Rotate & Flip Images",
    desc: "Rotate images 90 degrees clockwise, counter-clockwise, 180 degrees, or flip them horizontally and vertically.",
    h1: "Rotate & Flip Image",
    keywords: "rotate image, flip image, mirror photo, flip vertical, rotate photo 90 degrees",
    faqs: [
      { q: "Does rotating an image affect its quality?", a: "No, rotating or flipping is done losslessly on the canvas, keeping the details of your image intact." }
    ],
    steps: [
      "Select an image.",
      "Use the buttons to rotate (CW, CCW) or flip (Horizontal, Vertical).",
      "Click 'Save Image' to download the rotated image."
    ]
  },
  {
    slug: "watermark-image",
    category: "image-tools",
    name: "Watermark Image",
    title: "Add Watermark to Image Online - Protect Your Photos",
    desc: "Add custom text or image watermarks to your pictures. Customize opacity, size, position, and font style.",
    h1: "Add Watermark to Image",
    keywords: "watermark image, add watermark, logo watermark, protect images online, text watermark",
    faqs: [
      { q: "Can I use an image logo as a watermark?", a: "Yes, you can choose to overlay either custom text or upload a transparent PNG logo file as the watermark." }
    ],
    steps: [
      "Upload the base image.",
      "Choose 'Text' or 'Image' watermark type.",
      "Customize position, opacity, scale, and styling.",
      "Download the protected watermarked image."
    ]
  },
  {
    slug: "background-remover",
    category: "image-tools",
    name: "Background Remover",
    title: "Remove Image Background Online - Simple Color Keying",
    desc: "Erase solid color backgrounds or use chroma-keying to remove backgrounds from logos and icons client-side.",
    h1: "Background Remover (Color Keyer)",
    keywords: "remove background, transparent background, background eraser, chroma key tool, remove white background",
    faqs: [
      { q: "How does this background remover work?", a: "It uses an intelligent color-matching algorithm. Click on any color in your image, adjust the similarity threshold, and the tool will erase that color to make it transparent." },
      { q: "Is this suitable for complex portrait photos?", a: "This lightweight client-side tool is ideal for logos, graphics, signature captures, and solid backgrounds. For complex photographic hairs, specialized AI is recommended." }
    ],
    steps: [
      "Upload an image with a solid color background.",
      "Click on the color preview or directly on the image to select the color to erase.",
      "Adjust the tolerance slider to increase/decrease sensitivity.",
      "Click 'Erase & Download' to export the transparent PNG."
    ]
  },
  {
    slug: "image-to-base64",
    category: "image-tools",
    name: "Image to Base64",
    title: "Convert Image to Base64 Online - CodeLove Toolkit",
    desc: "Convert image files directly into Base64 URI strings. Perfect for embedding images in HTML, CSS, or JSON documents.",
    h1: "Image to Base64 Converter",
    keywords: "image to base64, base64 encoder, image stringify, data uri generator, inline image css",
    faqs: [
      { q: "What is Base64 image encoding?", a: "Base64 is a text representation of your binary image, allowing you to inline images inside HTML `<img>` tags or CSS background properties." }
    ],
    steps: [
      "Select an image file.",
      "The tool immediately encodes it.",
      "Copy the raw Base64 string or the fully formatted HTML/CSS code snippet."
    ]
  },
  {
    slug: "image-converter",
    category: "image-tools",
    name: "Image Converter",
    isNew: true,
    title: "Image Converter Online - JPG, PNG, WebP & AVIF Batch Converter",
    desc: "Convert many images at once to JPG, PNG, or WebP. Opens AVIF, GIF, BMP, and SVG too. Set quality, resize, and download as a ZIP.",
    h1: "Image Converter (JPG, PNG, WebP, AVIF)",
    keywords: "image converter, convert image to webp, png to webp, avif to jpg, webp to jpg, batch image converter, jpg to webp",
    faqs: [
      { q: "Which formats can I convert?", a: "You can open JPG, PNG, WebP, AVIF, GIF, BMP, and SVG files, and save them as JPG, PNG, or WebP. If your browser can encode AVIF, an AVIF option appears too." },
      { q: "Can I convert many images at once?", a: "Yes. Add as many images as you like. Every image is converted with the same settings and you can download them one by one or all together as a ZIP file." },
      { q: "Are my images uploaded?", a: "No. The conversion happens inside your browser using the canvas. Your images never leave your device." },
      { q: "Can I also make the images smaller?", a: "Yes. Set a maximum width to shrink large photos, and lower the quality slider to make files lighter." }
    ],
    steps: [
      "Add one or more images (JPG, PNG, WebP, AVIF, GIF, BMP, or SVG).",
      "Pick JPG, PNG, or WebP, then set quality and an optional maximum width.",
      "Download each image, or click 'Download all (ZIP)'."
    ]
  },
  {
    slug: "favicon-generator",
    category: "image-tools",
    name: "Favicon Generator",
    isNew: true,
    title: "Favicon Generator - Make favicon.ico & App Icons from Image or Text",
    desc: "Create favicon.ico, Apple touch icon, and Android icons from an image or a letter. Get the HTML code and a ZIP with every size.",
    h1: "Favicon Generator",
    keywords: "favicon generator, favicon.ico, create favicon, apple touch icon, png to ico, website icon maker, text favicon",
    faqs: [
      { q: "What files do I get?", a: "A ZIP with favicon.ico (16, 32, and 48 px inside), PNG icons in 16, 32, 48, 180, 192, and 512 px, a site.webmanifest file, and the HTML code to paste into your page." },
      { q: "What image works best?", a: "A square PNG or SVG with a simple shape. Small icons lose detail, so bold logos and single letters look best." },
      { q: "Can I make a favicon from text?", a: "Yes. Switch to Text mode, type one or two letters, and pick the colors, font, and corner style." }
    ],
    steps: [
      "Upload a logo image, or switch to Text mode and type a letter.",
      "Choose background color, padding, and corner rounding.",
      "Check the previews, then download the ZIP and paste the HTML code into your site."
    ]
  },

  // VECTOR TOOLS
  {
    slug: "svg-optimizer",
    category: "vector-tools",
    name: "SVG Optimizer",
    title: "SVG Optimizer Online - Clean & Minify SVG Files",
    desc: "Optimize SVG files by stripping unused tags, namespaces, editor metadata, and empty styles. Clean and shrink SVG files.",
    h1: "SVG Optimizer",
    keywords: "svg optimizer, clean svg, minify svg, shrink vector, svg cleaner",
    faqs: [
      { q: "Why optimize SVGs?", a: "Design programs like Illustrator or Figma include extra metadata, editor info, and bloated code. Optimizing reduces file sizes by up to 60% for faster web loading." }
    ],
    steps: [
      "Paste your SVG code or upload an SVG file.",
      "Toggle optimization rules (remove comments, minify paths).",
      "Copy the optimized code or download the minified SVG."
    ]
  },
  {
    slug: "svg-to-png",
    category: "vector-tools",
    name: "SVG to PNG",
    title: "SVG to PNG Converter - Free & High Resolution",
    desc: "Convert vector SVG files to raster PNG images at any custom resolution. Excellent for logos, icons, and diagrams.",
    h1: "SVG to PNG Converter",
    keywords: "svg to png, rasterize svg, convert svg online, export svg as png, high res svg converter",
    faqs: [
      { q: "Can I scale the PNG resolution?", a: "Yes, since SVG is a vector format, you can input any width or height to export a perfectly crisp high-resolution PNG." }
    ],
    steps: [
      "Upload your SVG file.",
      "Specify your desired output width or height.",
      "Download the rasterized transparent PNG."
    ]
  },
  {
    slug: "png-to-svg",
    category: "vector-tools",
    name: "PNG to SVG",
    title: "Convert PNG to SVG Online - Image Tracer",
    desc: "Trace raster PNG/JPG files and convert them into vector SVG paths. Create scalable vector graphics from bitmap images.",
    h1: "PNG to SVG Vector Tracer",
    keywords: "png to svg, image tracer, vectorizer, trace image online, png to vector, vectorizer tool",
    faqs: [
      { q: "How does the tracing work?", a: "It scans the pixel colors of your image and groups adjacent pixels into vector path tags. It works best for logos, flat icons, and high-contrast graphics." }
    ],
    steps: [
      "Upload a PNG, JPG, or GIF.",
      "Select color threshold and detail controls.",
      "Preview the traced paths and download the final SVG file."
    ]
  },
  {
    slug: "vector-viewer",
    category: "vector-tools",
    name: "Vector Viewer",
    title: "SVG Vector Viewer - Inspect & Preview Vector Code",
    desc: "View and inspect vector SVG graphics online. Zoom, pan, inspect elements, and examine XML source code side-by-side.",
    h1: "SVG Vector Viewer",
    keywords: "svg viewer, vector viewer, inspect svg, preview svg code, view vector graphic online",
    faqs: [
      { q: "Can I view the inner code structure?", a: "Yes, our SVG viewer shows the visual graphic on one side and a fully syntax-highlighted code tree on the other." }
    ],
    steps: [
      "Upload an SVG file or paste the code.",
      "Use the interactive canvas to zoom, scale, or inspect properties.",
      "Copy elements or edit XML properties in real-time."
    ]
  },
  {
    slug: "svg-compressor",
    category: "vector-tools",
    name: "SVG Compressor",
    title: "SVG Compressor - Compress Vector Graphic Files",
    desc: "Minify vector coordinates, round decimal numbers, and compress SVG files. Speed up your site by reducing SVG code sizes.",
    h1: "SVG Compressor",
    keywords: "svg compressor, minify svg, optimize vector size, compress svg online, svg code shrinker",
    faqs: [
      { q: "What is coordinate precision?", a: "Reducing precision rounds coordinates (e.g., 20.35467 to 20.3), which makes the SVG code shorter while keeping the visual shape identical." }
    ],
    steps: [
      "Select your SVG file.",
      "Choose precision level (decimal points).",
      "Click Compress and compare file size savings."
    ]
  },

  // DOCUMENT & PDF TOOLS
  {
    slug: "pdf-to-word",
    category: "document-tools",
    name: "PDF to Word",
    title: "Extract PDF Text to Word (.doc) Online Free - CodeLove Toolkit",
    desc: "Extract selectable text page-by-page from PDF documents and export editable Word-compatible files locally in your browser.",
    h1: "PDF to Word Text Extractor",
    keywords: "pdf to word, extract pdf text, pdf to doc online, client side pdf text extractor",
    faqs: [
      { q: "Are complex layouts, tables, or scanned images converted 1:1?", a: "No. Client-side PDF extraction reads selectable text streams page-by-page rather than rebuilding multi-column desktop layouts or OCRing scanned images." }
    ],
    steps: [
      "Upload or drop your PDF document.",
      "Click 'Extract PDF Text' to parse selectable text locally via pdf.js.",
      "Copy the extracted text or download the Word-compatible .doc file."
    ]
  },
  {
    slug: "word-to-pdf",
    category: "document-tools",
    name: "Word to PDF",
    title: "Client-Side Word to PDF Converter Free — No Upload, Private in Browser",
    desc: "Convert Word (.docx) to clean multi-page PDF privately inside your browser — zero server uploads, no watermark, and no login required.",
    h1: "Private Word (.docx) to PDF Converter (No Upload)",
    keywords: "word to pdf, convert docx to pdf, free word converter, docx to pdf browser",
    faqs: [
      { q: "How does .docx conversion work?", a: "It unzips your .docx document locally using JSZip, extracts paragraphs and headings from word/document.xml, and compiles wrapped multi-page PDF pages." }
    ],
    steps: [
      "Drop a .docx file or edit document text directly in the editor.",
      "Review the document title and extracted paragraphs.",
      "Click 'Convert & Generate PDF' to download."
    ]
  },
  {
    slug: "merge-pdf",
    category: "document-tools",
    name: "Merge PDF",
    title: "Merge PDF Files Online - Combine PDFs Free",
    desc: "Combine multiple PDF files into a single document. Re-order pages, arrange files, and merge them in seconds.",
    h1: "Merge PDF Documents",
    keywords: "merge pdf, combine pdfs, join pdf documents, pdf combiner online, merge multiple pdfs",
    faqs: [
      { q: "Is there a limit on how many PDFs I can merge?", a: "No, you can combine as many PDF files as your computer's memory supports." }
    ],
    steps: [
      "Upload two or more PDF files.",
      "Drag and drop files to sort their ordering.",
      "Click 'Merge PDFs' to download the combined document."
    ]
  },
  {
    slug: "split-pdf",
    category: "document-tools",
    name: "Split PDF",
    title: "Split PDF Online - Extract Pages from PDF",
    desc: "Divide a PDF file into individual pages, or extract specific page ranges into a brand new PDF file.",
    h1: "Split PDF File",
    keywords: "split pdf, extract pages from pdf, divide pdf, separate pdf pages, pdf page extractor",
    faqs: [
      { q: "Can I split custom ranges?", a: "Yes, you can input individual page numbers (e.g. 1, 3, 5) or page ranges (e.g. 2-6) to split the document." }
    ],
    steps: [
      "Select the PDF you want to split.",
      "Choose to extract all pages individually, or specify custom page ranges.",
      "Click 'Split PDF' to export the files."
    ]
  },
  {
    slug: "compress-pdf",
    category: "document-tools",
    name: "Compress PDF",
    title: "Compress PDF Online Free – No Upload | CodeLove",
    desc: "Compress a PDF in your browser. Pick Low, Medium or High to shrink the photos and scans inside it, while the text stays sharp. Free, no upload.",
    h1: "Compress PDF Online",
    keywords: "compress pdf, reduce pdf size, shrink pdf file, optimize pdf size, thin pdf document",
    faqs: [
      { q: "Will the text get blurry?", a: "Normal text and lines are not changed. In a scanned PDF each page is a picture, so its text gets softer at the High level. Use Low or Medium for scans." },
      { q: "How much smaller will my PDF be?", a: "It depends on the pictures inside. PDFs with phone photos or color scans shrink the most. PDFs with only text are already small and hardly change." },
      { q: "Why did my PDF not get smaller?", a: "Its pictures may already be small, or they may be in a format this tool leaves alone to keep the colors right, such as CMYK print images and black-and-white fax scans." },
      { q: "Is my PDF uploaded?", a: "No. The PDF is compressed inside your browser and never leaves your device." }
    ],
    steps: [
      "Add your PDF. It is compressed at the Medium level right away.",
      "Switch to Low for better pictures, or High for the smallest file, and compare the sizes.",
      "Download the compressed PDF."
    ]
  },
  {
    slug: "pdf-unlock",
    category: "document-tools",
    name: "PDF Unlock",
    title: "Unlock PDF Password Locally — No Upload, Free & Private in Browser",
    desc: "Remove password protection from your own PDFs locally in browser memory — your private documents never leave your device.",
    h1: "Private PDF Password Unlocker (Local in Browser)",
    keywords: "unlock pdf, remove pdf password, decrypted pdf, unlock secured pdf, open locked pdf",
    faqs: [
      { q: "Do I need to know the password?", a: "Yes. For security reasons, to decrypt the PDF and remove restrictions permanently, you must enter the original password." }
    ],
    steps: [
      "Select your locked PDF.",
      "Enter the file's correct opening password.",
      "Click 'Unlock' to download a version with all restrictions removed."
    ]
  },
  {
    slug: "pdf-protect",
    category: "document-tools",
    name: "PDF Protect",
    title: "Encrypt & Password Protect PDF Locally — No Upload, Free Online",
    desc: "Add 128-bit password encryption to confidential PDF files 100% locally in your browser without uploading files to external servers.",
    h1: "Private PDF Password Protector (No Upload)",
    keywords: "protect pdf, encrypt pdf, lock pdf with password, secure pdf file, restrict pdf permissions",
    faqs: [
      { q: "What level of encryption is used?", a: "The tool applies standard 128-bit RC4 PDF password encryption directly in browser memory." }
    ],
    steps: [
      "Upload the PDF you want to secure.",
      "Enter a strong open password.",
      "Click 'Encrypt & Protect PDF' to download your locked file."
    ]
  },
  {
    slug: "excel-to-pdf",
    category: "document-tools",
    name: "Excel to PDF",
    title: "Private Excel (.xlsx & CSV) to PDF Converter — No Upload, Free Online",
    desc: "Convert Excel workbooks (.xlsx) or CSV sheets to clean tabular PDF pages directly in your browser without uploading sensitive spreadsheets.",
    h1: "Private Excel & CSV to PDF Converter (No Upload)",
    keywords: "excel to pdf, convert xlsx to pdf, csv to pdf, spreadsheet to pdf, browser xlsx converter",
    faqs: [
      { q: "Does it support multi-sheet Excel workbooks?", a: "Yes. All worksheets parsed from your .xlsx workbook can be switched in preview and exported as separate sections in the generated PDF." }
    ],
    steps: [
      "Drop an .xlsx or .csv file (or edit the table directly).",
      "Switch sheets or adjust cells if needed.",
      "Click 'Export Table to PDF' and download."
    ]
  },
  {
    slug: "ppt-to-pdf",
    category: "document-tools",
    name: "PPT to PDF",
    title: "Slide-to-PDF Builder & PPTX Text Importer - CodeLove Toolkit",
    desc: "Import text from PowerPoint (.pptx) presentations or compose slide decks directly and export them as landscape PDF pages.",
    h1: "Slide-to-PDF Builder (.pptx Importer)",
    keywords: "ppt to pdf, convert pptx to pdf, slide to pdf builder, powerpoint text to pdf",
    faqs: [
      { q: "Does it render animations, SmartArt, and embedded charts 1:1?", a: "No. In-browser .pptx parsing imports slide headings and body text into editable landscape PDF slides rather than rendering complex PowerPoint vector/media effects." }
    ],
    steps: [
      "Optional: drop a .pptx file to import slide titles and body text, or write slides directly.",
      "Review or add slides in the builder.",
      "Click 'Export Slides as PDF' to download."
    ]
  },
  {
    slug: "text-to-pdf",
    category: "document-tools",
    name: "Text to PDF",
    title: "Convert Text to PDF Online - TXT to PDF Converter",
    desc: "Convert raw text (.txt) files or copy-pasted logs into clean, readable PDF documents with custom font sizes and margins.",
    h1: "Text to PDF Converter",
    keywords: "text to pdf, convert txt to pdf, notepad to pdf, save text as pdf, simple text pdf generator",
    faqs: [
      { q: "Can I adjust layout styling?", a: "Yes, you can customize the font family, font size, line spacing, and page margin margins before compilation." }
    ],
    steps: [
      "Paste text or upload a .txt file.",
      "Set page formatting (font size, margin).",
      "Click 'Generate PDF' to download the compiled PDF."
    ]
  },
  {
    slug: "jpg-to-pdf",
    category: "document-tools",
    name: "JPG to PDF",
    isNew: true,
    title: "JPG to PDF Converter - Combine Images into One PDF Free",
    desc: "Turn JPG, PNG, and WebP images into one PDF. Reorder pages, pick A4, Letter, or image size, and set margins. No upload.",
    h1: "JPG to PDF (Images to PDF)",
    keywords: "jpg to pdf, image to pdf, png to pdf, photos to pdf, combine images into pdf, convert pictures to pdf",
    faqs: [
      { q: "Can I put many images into one PDF?", a: "Yes. Add as many images as you need. Each image becomes one page, and you can move pages up or down before you save." },
      { q: "Which page sizes are supported?", a: "A4, US Letter, or 'Same as image', where every page takes the exact size of its picture. Portrait or landscape is picked automatically to fit each image." },
      { q: "Are my photos uploaded?", a: "No. The PDF is built inside your browser with pdf-lib. Your photos stay on your device." }
    ],
    steps: [
      "Add your JPG, PNG, or WebP images.",
      "Drag the order with the up and down buttons, then pick page size and margin.",
      "Click 'Create PDF' and download the file."
    ]
  },
  {
    slug: "pdf-to-jpg",
    category: "document-tools",
    name: "PDF to JPG",
    isNew: true,
    title: "PDF to JPG Converter - Save PDF Pages as Images Free",
    desc: "Convert every PDF page to a sharp JPG or PNG image. Choose quality and page range, then download one page or all as a ZIP.",
    h1: "PDF to JPG (PDF to Images)",
    keywords: "pdf to jpg, pdf to png, pdf to image, convert pdf pages to images, extract pdf pages as jpg",
    faqs: [
      { q: "How sharp are the images?", a: "Pick Normal (1.5x), High (2x), or Very high (3x). Higher settings give sharper images for printing but bigger files." },
      { q: "Can I convert only some pages?", a: "Yes. Type page numbers and ranges like 1-3, 5 to convert just those pages." },
      { q: "Is my PDF uploaded?", a: "No. Pages are drawn by pdf.js inside your browser, so the file never leaves your device." }
    ],
    steps: [
      "Add a PDF file.",
      "Choose JPG or PNG, image quality, and the pages you want.",
      "Click 'Convert pages', then download single images or the full ZIP."
    ]
  },
  {
    slug: "organize-pdf",
    category: "document-tools",
    name: "Organize PDF",
    isNew: true,
    title: "Organize PDF Pages - Reorder, Rotate & Delete Pages Online",
    desc: "See every page of your PDF, then move, rotate, or delete pages and save a clean new PDF. Free and private.",
    h1: "Organize PDF Pages",
    keywords: "organize pdf, reorder pdf pages, delete pdf pages, remove pages from pdf, rearrange pdf, sort pdf pages",
    faqs: [
      { q: "What can I change?", a: "You can move pages left or right, rotate single pages, and delete pages you do not need. Then save it as a new PDF." },
      { q: "Does it lower the quality?", a: "No. Pages are copied as they are with pdf-lib, so text and images keep their original quality." },
      { q: "Does it work with locked PDFs?", a: "Unlock the PDF first with our PDF Unlock tool, then open it here." }
    ],
    steps: [
      "Add a PDF to see a thumbnail of each page.",
      "Use the buttons on each page to move, rotate, or delete it.",
      "Click 'Save PDF' to download the new file."
    ]
  },
  {
    slug: "rotate-pdf",
    category: "document-tools",
    name: "Rotate PDF",
    isNew: true,
    title: "Rotate PDF Pages Online - Turn PDF 90 or 180 Degrees Free",
    desc: "Rotate all pages, odd or even pages, or chosen pages of a PDF by 90, 180, or 270 degrees and save it. No upload.",
    h1: "Rotate PDF",
    keywords: "rotate pdf, turn pdf pages, rotate pdf 90 degrees, fix upside down pdf, rotate pdf pages online",
    faqs: [
      { q: "Can I rotate only some pages?", a: "Yes. Choose all pages, odd pages, even pages, or type your own list like 1, 3-5." },
      { q: "Is the rotation permanent?", a: "Yes. The saved PDF opens with the new rotation in every PDF reader." }
    ],
    steps: [
      "Add a PDF.",
      "Pick the angle and which pages to turn.",
      "Click 'Rotate & save' to download."
    ]
  },
  {
    slug: "add-page-numbers",
    category: "document-tools",
    name: "Add Page Numbers",
    isNew: true,
    title: "Add Page Numbers to PDF Online Free - Custom Position & Style",
    desc: "Put page numbers on a PDF. Choose the position, style like 'Page 1 of 10', starting number, and font size.",
    h1: "Add Page Numbers to PDF",
    keywords: "add page numbers to pdf, number pdf pages, pdf page numbering, insert page numbers pdf",
    faqs: [
      { q: "Where can the numbers go?", a: "Top or bottom of the page, on the left, center, or right." },
      { q: "Can I skip the cover page?", a: "Yes. Turn on 'Skip first page' and numbering starts from the second page." },
      { q: "Which styles are available?", a: "Plain numbers (1), 'Page 1', 'Page 1 of 10', and '1 / 10'." }
    ],
    steps: [
      "Add a PDF.",
      "Pick position, style, start number, and size.",
      "Click 'Add numbers' and download the new PDF."
    ]
  },
  {
    slug: "watermark-pdf",
    category: "document-tools",
    name: "Watermark PDF",
    isNew: true,
    title: "Add Watermark to PDF Online - Text Stamp on Every Page Free",
    desc: "Stamp text like CONFIDENTIAL or DRAFT on every PDF page. Set size, color, opacity, angle, and tiling. Private, no upload.",
    h1: "Watermark PDF",
    keywords: "watermark pdf, add watermark to pdf, stamp pdf, confidential watermark, draft watermark pdf",
    faqs: [
      { q: "Can I change how the watermark looks?", a: "Yes. Pick the text, size, color, opacity, and angle, and choose one centered stamp or a tiled pattern over the page." },
      { q: "Is my PDF uploaded?", a: "No. The watermark is drawn into the PDF inside your browser." }
    ],
    steps: [
      "Add a PDF.",
      "Type your watermark text and set its style.",
      "Click 'Add watermark' and download."
    ]
  },

  // DEVELOPER TOOLS
  {
    slug: "json-formatter",
    category: "developer-tools",
    name: "JSON Formatter",
    title: "JSON Formatter & Beautifier Online - CodeLove Toolkit",
    desc: "Clean, indent, and format raw JSON strings. Beautify nested JSON code with customizable indent spacings.",
    h1: "JSON Formatter & Beautifier",
    keywords: "json formatter, beautify json, pretty print json, format json string, json syntax helper",
    faqs: [
      { q: "Does it validate my JSON?", a: "Yes, it formats valid JSON and alerts you of syntax errors (like missing commas or quotes) with detailed line numbers." }
    ],
    steps: [
      "Paste raw, minified, or unformatted JSON text.",
      "Select tab size (2 or 4 spaces).",
      "Click 'Format JSON' to clean it up, then copy or download."
    ]
  },
  {
    slug: "json-validator",
    category: "developer-tools",
    name: "JSON Validator",
    title: "JSON Validator Online - Check JSON Syntax Errors",
    desc: "Validate JSON code against strict specifications. Pinpoint syntax errors, missing characters, and unquoted keys instantly.",
    h1: "JSON Syntax Validator",
    keywords: "json validator, check json, validate json syntax, json linter, fix json errors",
    faqs: [
      { q: "What does it check?", a: "It checks for duplicate keys, missing braces, invalid quotes, trailing commas, and other syntax errors that break JSON files." }
    ],
    steps: [
      "Type or paste your JSON input.",
      "Click 'Validate JSON'.",
      "Check the success notification or read the syntax error diagnostics."
    ]
  },
  {
    slug: "html-minifier",
    category: "developer-tools",
    name: "HTML Minifier",
    title: "HTML Minifier Online - Compress HTML Code Size",
    desc: "Minify HTML pages by stripping comments, whitespaces, empty lines, and redundant attributes to accelerate site performance.",
    h1: "HTML Minifier",
    keywords: "html minifier, minify html, compress html code, shrink html page, web page speed optimizer",
    faqs: [
      { q: "Does it break inline Javascript or CSS?", a: "Our minifier respects script tags and style tags, stripping whitespace while preserving functional code structures." }
    ],
    steps: [
      "Enter your source HTML markup.",
      "Select options (remove comments, collapse whitespaces).",
      "Click 'Minify' and copy the optimized code."
    ]
  },
  {
    slug: "css-minifier",
    category: "developer-tools",
    name: "CSS Minifier",
    title: "CSS Minifier Online - Compress CSS Stylesheets",
    desc: "Compress CSS stylesheets. Remove comments, redundant rules, spaces, and duplicate declarations to make CSS files lighter.",
    h1: "CSS Minifier",
    keywords: "css minifier, compress css, shrink css file, minify stylesheets, site layout optimizer",
    faqs: [
      { q: "How much size is saved?", a: "Typically, CSS minification can reduce files by 20% to 50%, depending on the original formatting." }
    ],
    steps: [
      "Paste your CSS stylesheet code.",
      "Click 'Minify CSS'.",
      "Copy the compressed output code block."
    ]
  },
  {
    slug: "js-minifier",
    category: "developer-tools",
    name: "JS Minifier",
    title: "JS Minifier Online - Compress JavaScript Code",
    desc: "Minify JavaScript source files client-side. Eliminate comments, spaces, line breaks, and redundant syntax blocks.",
    h1: "JavaScript Minifier",
    keywords: "js minifier, javascript compressor, shrink js file, minify script, client-side code minification",
    faqs: [
      { q: "Is this safe for ES6 script files?", a: "Yes, our minification engine parses standard JS/ES6 code safely, stripping formatting and preserving core code." }
    ],
    steps: [
      "Paste your JavaScript source code.",
      "Click 'Minify JS' to compress the script.",
      "Copy the minified script instantly."
    ]
  },
  {
    slug: "base64-encoder",
    category: "developer-tools",
    name: "Base64 Encoder",
    title: "Base64 Encoder Online - Encode String to Base64",
    desc: "Encode strings, passwords, or plain text into standard Base64 format. Secure, client-side text encoder.",
    h1: "Base64 Encoder",
    keywords: "base64 encoder, text to base64, encode string, base64 text converter, plain text to base64",
    faqs: [
      { q: "Is encoding the same as encryption?", a: "No. Base64 is an encoding format for transport purposes, NOT encryption. Anyone can decode it easily." }
    ],
    steps: [
      "Type or paste your text input.",
      "Select character encoding (UTF-8 by default).",
      "Click 'Encode' and copy the output Base64 string."
    ]
  },
  {
    slug: "base64-decoder",
    category: "developer-tools",
    name: "Base64 Decoder",
    title: "Base64 Decoder Online - Decode Base64 to Text",
    desc: "Decode Base64 strings back into human-readable plain text instantly in your browser. Fast and secure.",
    h1: "Base64 Decoder",
    keywords: "base64 decoder, base64 to text, decode string online, string decoder, translate base64",
    faqs: [
      { q: "What happens if my Base64 string is invalid?", a: "The decoder will report a padding/syntax error, helping you locate missing characters." }
    ],
    steps: [
      "Paste your Base64 encoded string.",
      "Click 'Decode to Text'.",
      "Read or copy the decoded text output."
    ]
  },
  {
    slug: "url-encoder",
    category: "developer-tools",
    name: "URL Encoder",
    title: "URL Encoder Online - Encode URL Query Strings",
    desc: "Convert special characters inside URLs to their percent-encoded format to safely transmit parameters.",
    h1: "URL Encoder",
    keywords: "url encoder, percent encoding, url escape, encode url string, web address converter",
    faqs: [
      { q: "Why encode URLs?", a: "Web addresses can only contain standard ASCII characters. Special symbols like spaces, slashes, or query signs must be escaped." }
    ],
    steps: [
      "Paste the URL or string to encode.",
      "Click 'Encode URL'.",
      "Copy the escaped URL string."
    ]
  },
  {
    slug: "url-decoder",
    category: "developer-tools",
    name: "URL Decoder",
    title: "URL Decoder Online - Decode Percent-Encoded URLs",
    desc: "Unescape percent-encoded URLs back to plain web addresses. Decode query parameters and special URL characters.",
    h1: "URL Decoder",
    keywords: "url decoder, unescape url, decode query string, decode percent signs, url link unmask",
    faqs: [
      { q: "Can this decode UTF-8 characters?", a: "Yes, it fully supports standard UTF-8 URL parameters, restoring characters like emojis and non-English scripts." }
    ],
    steps: [
      "Paste your percent-encoded URL string.",
      "Click 'Decode URL'.",
      "Copy the unescaped clean URL link."
    ]
  },
  {
    slug: "jwt-decoder",
    category: "developer-tools",
    name: "JWT Decoder",
    title: "JWT Decoder Online - Decode JSON Web Tokens",
    desc: "Decode JSON Web Tokens (JWT) client-side. Inspect and display header parameters, claims payload, and signatures.",
    h1: "JWT Decoder & Inspector",
    keywords: "jwt decoder, decode json web token, inspect jwt token, read jwt payload, jwt token checker",
    faqs: [
      { q: "Is my JWT token uploaded to any server?", a: "Never. All JWT splitting and Base64Url decoding are done in your browser. Your authentication keys remain safe." }
    ],
    steps: [
      "Paste your JWT token string.",
      "The tool immediately splits the token parts.",
      "Inspect the decoded Header, Payload (claims), and Signature verification info."
    ]
  },
  {
    slug: "regex-tester",
    category: "developer-tools",
    name: "Regex Tester",
    title: "Regex Tester - Interactive Regular Expression Tester",
    desc: "Test regular expressions in real-time. Input match targets and verify group captures with flag modifiers.",
    h1: "Regular Expression Tester",
    keywords: "regex tester, test regex online, regex validator, javascript regex match, regex expressions",
    faqs: [
      { q: "Which regex dialect does this use?", a: "It uses JavaScript's native RegExp engine, supporting modern lookaheads, lookbehinds, and named capture groups." }
    ],
    steps: [
      "Enter your regular expression pattern (e.g. `[a-z]+`).",
      "Select flags (g, i, m, s, u, y).",
      "Enter a test string and watch matches highlight instantly."
    ]
  },
  {
    slug: "code-beautifier",
    category: "developer-tools",
    name: "Code Beautifier",
    title: "Code Beautifier - Format JS, CSS & HTML Code",
    desc: "Format and pretty-print web languages. Beautify HTML, CSS, and JS files with proper indentation.",
    h1: "Code Beautifier & Formatter",
    keywords: "code beautifier, format code, html beautifier, css formatter, pretty print code",
    faqs: [
      { q: "Can I choose indentation spacing?", a: "Yes, you can configure spaces or tabs, indentation depth, and brace styles." }
    ],
    steps: [
      "Select your code language (HTML, CSS, JS).",
      "Paste your code inside the editor area.",
      "Click 'Beautify' to format the code."
    ]
  },
  {
    slug: "xml-formatter",
    category: "developer-tools",
    name: "XML Formatter",
    title: "XML Formatter Online - Beautify XML Document Structure",
    desc: "Format XML files. Pretty print nested tags, clean namespaces, and check XML structure for tags nesting errors.",
    h1: "XML Formatter & Beautifier",
    keywords: "xml formatter, beautify xml, pretty print xml, check xml errors, xml tag cleaner",
    faqs: [
      { q: "Does it validate XML tags?", a: "Yes, it uses the browser's DOMParser to check for missing closing tags or mismatched markup." }
    ],
    steps: [
      "Paste raw XML text.",
      "Select indentation spacing.",
      "Click 'Format XML' to clean up tag indentation."
    ]
  },
  {
    slug: "sql-formatter",
    category: "developer-tools",
    name: "SQL Formatter",
    title: "SQL Formatter Online - Beautify Database Queries",
    desc: "Format SQL query statements. Capitalize SQL keywords (SELECT, INSERT, UPDATE, JOIN) and arrange statements.",
    h1: "SQL Query Formatter",
    keywords: "sql formatter, beautify sql query, format database script, select query cleaner, sql pretty printer",
    faqs: [
      { q: "What SQL dialects are supported?", a: "The formatter handles general ANSI SQL keywords, compatible with MySQL, PostgreSQL, MS SQL, and Oracle." }
    ],
    steps: [
      "Enter your raw database query.",
      "Click 'Format SQL'.",
      "Copy the beautifully structured query."
    ]
  },
  {
    slug: "markdown-previewer",
    category: "developer-tools",
    name: "Markdown Previewer",
    title: "Markdown Previewer Online - Live HTML Editor",
    desc: "Write Markdown code on one side and see the live-rendered HTML output instantly on the other side.",
    h1: "Markdown Live Previewer",
    keywords: "markdown previewer, live markdown editor, compile md to html, md preview online, read markdown files",
    faqs: [
      { q: "Does it support GitHub flavored markdown?", a: "Yes, it handles tables, check-lists, strikethroughs, and fenced code blocks." }
    ],
    steps: [
      "Write or paste markdown text in the editor panel.",
      "Look at the right panel to preview the formatted HTML output.",
      "Copy the parsed HTML code or save the Markdown."
    ]
  },
  {
    slug: "hash-generator",
    category: "developer-tools",
    name: "Hash Generator",
    isNew: true,
    title: "Hash Generator - MD5, SHA-1, SHA-256, SHA-512 for Text & Files",
    desc: "Make MD5, SHA-1, SHA-256, SHA-384, and SHA-512 hashes of any text or file. Check a file checksum in seconds.",
    h1: "Hash Generator (MD5, SHA-256, SHA-512)",
    keywords: "hash generator, md5 generator, sha256 generator, sha512 hash, file checksum, sha1 online",
    faqs: [
      { q: "Can I hash a file?", a: "Yes. Drop any file and its checksums are calculated locally. This is handy for checking that a download is not damaged." },
      { q: "Which one should I use?", a: "SHA-256 is the most common choice today. MD5 and SHA-1 are fine for quick file checks but are not safe for passwords or security." },
      { q: "Is my text sent anywhere?", a: "No. Hashes are made with the Web Crypto API in your browser." }
    ],
    steps: [
      "Type text, or switch to File and drop a file.",
      "All hashes appear at once.",
      "Copy the one you need, or paste a known hash to compare."
    ]
  },
  {
    slug: "uuid-generator",
    category: "developer-tools",
    name: "UUID Generator",
    isNew: true,
    title: "UUID Generator - Bulk Random UUID v4 / GUID Online",
    desc: "Create one or up to 1,000 random UUID v4 values. Upper case, no dashes, or braces. Copy or download as a text file.",
    h1: "UUID / GUID Generator",
    keywords: "uuid generator, guid generator, uuid v4, random uuid, bulk uuid, generate guid online",
    faqs: [
      { q: "Are these UUIDs random?", a: "Yes. They are version 4 UUIDs made with your browser's secure random generator (crypto.randomUUID)." },
      { q: "Is a GUID the same as a UUID?", a: "Yes. GUID is the name Microsoft uses. The format is the same." }
    ],
    steps: [
      "Choose how many UUIDs you need.",
      "Pick the format options.",
      "Copy them or download a .txt file."
    ]
  },
  {
    slug: "password-generator",
    category: "developer-tools",
    name: "Password Generator",
    isNew: true,
    title: "Strong Password Generator - Random Secure Passwords Online",
    desc: "Make strong random passwords. Set length and characters, skip look-alike letters, and see the strength. Nothing is saved.",
    h1: "Strong Password Generator",
    keywords: "password generator, strong password, random password generator, secure password, passphrase generator",
    faqs: [
      { q: "Are the passwords saved anywhere?", a: "No. Passwords are made in your browser with a secure random generator and are never sent or stored." },
      { q: "How long should a password be?", a: "Use at least 14 characters with letters, numbers, and symbols. Longer is always stronger." }
    ],
    steps: [
      "Set the length and the kinds of characters.",
      "Click 'New password' or make several at once.",
      "Copy the password and store it in your password manager."
    ]
  },
  {
    slug: "json-to-csv",
    category: "developer-tools",
    name: "JSON to CSV",
    isNew: true,
    title: "JSON to CSV Converter Online - Download as Excel-Ready CSV",
    desc: "Turn a JSON array into a CSV table. Nested fields are flattened into columns. Preview the table and download the CSV.",
    h1: "JSON to CSV Converter",
    keywords: "json to csv, convert json to csv, json to excel, json array to table, flatten json csv",
    faqs: [
      { q: "What JSON works?", a: "An array of objects works best, like [{\"name\":\"A\"},{\"name\":\"B\"}]. A single object becomes one row." },
      { q: "What happens to nested objects?", a: "They are flattened into columns with dotted names, like address.city." }
    ],
    steps: [
      "Paste JSON or upload a .json file.",
      "Pick the separator.",
      "Check the table preview, then copy or download the CSV."
    ]
  },
  {
    slug: "csv-to-json",
    category: "developer-tools",
    name: "CSV to JSON",
    isNew: true,
    title: "CSV to JSON Converter Online - Convert Spreadsheet Rows to JSON",
    desc: "Convert CSV or TSV data into clean JSON. The separator is found automatically, and numbers and true/false values are kept as types.",
    h1: "CSV to JSON Converter",
    keywords: "csv to json, convert csv to json, tsv to json, excel csv to json, spreadsheet to json",
    faqs: [
      { q: "Does it handle quotes and commas inside cells?", a: "Yes. Quoted cells with commas, quotes, or line breaks are read correctly." },
      { q: "Can I get an array of arrays?", a: "Yes. Turn off 'First row is header' to get plain rows." }
    ],
    steps: [
      "Paste CSV or upload a .csv file.",
      "Check the header and type options.",
      "Copy or download the JSON."
    ]
  },
  {
    slug: "timestamp-converter",
    category: "developer-tools",
    name: "Timestamp Converter",
    isNew: true,
    title: "Unix Timestamp Converter - Epoch to Date and Date to Timestamp",
    desc: "Convert Unix timestamps (seconds or milliseconds) to readable dates in your time zone and UTC, and turn any date back into a timestamp.",
    h1: "Unix Timestamp Converter",
    keywords: "unix timestamp converter, epoch converter, timestamp to date, date to timestamp, epoch time, milliseconds to date",
    faqs: [
      { q: "Seconds or milliseconds?", a: "Both work. The tool guesses from the number of digits: 10 digits are seconds and 13 digits are milliseconds." },
      { q: "Which time zone is used?", a: "You see the time in your own time zone, in UTC, and as an ISO 8601 string." }
    ],
    steps: [
      "Paste a timestamp to see the date, or pick a date and time.",
      "Read the result in local time, UTC, ISO, and relative time.",
      "Copy any value with one click."
    ]
  },

  // TEXT TOOLS
  {
    slug: "word-counter",
    category: "text-tools",
    name: "Word Counter",
    title: "Word Counter Online - Count Words, Sentences & Characters",
    desc: "Count words, letters, sentences, paragraphs, and reading times in real-time. Perfect for essays and articles.",
    h1: "Word & Character Counter",
    keywords: "word counter, count words, letter counter, sentence count, reading time calculator, text analyzer",
    faqs: [
      { q: "How is reading time calculated?", a: "It is based on an average reading speed of 200 words per minute (WPM)." }
    ],
    steps: [
      "Type or paste your content.",
      "The statistics (words, characters, reading time) update in real-time."
    ]
  },
  {
    slug: "character-counter",
    category: "text-tools",
    name: "Character Counter",
    title: "Character Counter - Letter & Spaces Counter Tool",
    desc: "Analyze character lengths with or without space counts. Helpful for social media, tweets, and metadata limits.",
    h1: "Character Counter Tool",
    keywords: "character counter, count characters, letters tracker, tweet count limit, text character limit",
    faqs: [
      { q: "What is the difference between with and without spaces?", a: "Counting with spaces includes all whitespace keys, while without spaces counts letters, numbers, and symbols only." }
    ],
    steps: [
      "Enter your text in the analyzer.",
      "Look at the statistics block for exact character calculations."
    ]
  },
  {
    slug: "remove-duplicate-lines",
    category: "text-tools",
    name: "Remove Duplicate Lines",
    title: "Remove Duplicate Lines Online - Text List Cleaner",
    desc: "Clean up lists, emails, or data tables by sorting them and stripping out duplicate rows instantly.",
    h1: "Remove Duplicate Lines",
    keywords: "remove duplicate lines, clean text list, duplicate line remover, unique lines filter, sort list online",
    faqs: [
      { q: "Is it case-sensitive?", a: "You can toggle case sensitivity and ignore blank lines before filtering duplicates." }
    ],
    steps: [
      "Paste your text list.",
      "Select options (case sensitivity, trim lines).",
      "Click 'Remove Duplicates' to clean the list."
    ]
  },
  {
    slug: "case-converter",
    category: "text-tools",
    name: "Case Converter",
    title: "Case Converter Online - Upper, Lower & Title Case",
    desc: "Change text cases instantly. Convert text to UPPERCASE, lowercase, Title Case, Sentence case, or camelCase.",
    h1: "Text Case Converter",
    keywords: "case converter, uppercase, lowercase, title case, sentence case, camelCase text converter",
    faqs: [
      { q: "What is Sentence Case?", a: "It capitalizes the first letter of each sentence and lowers everything else, mimicking standard paragraphs." }
    ],
    steps: [
      "Input your text block.",
      "Click on your desired case conversion button.",
      "Copy the transformed text."
    ]
  },
  {
    slug: "text-sorter",
    category: "text-tools",
    name: "Text Sorter",
    title: "Text Sorter Online - Sort Lines Alphabetically",
    desc: "Sort text lists alphabetically (A-Z or Z-A), numerically, by length, or randomly. Fast text organizer.",
    h1: "Online Text Sorter",
    keywords: "text sorter, sort lines, sort list alphabetically, alphabetical order tool, numerical list sort",
    faqs: [
      { q: "Can I reverse the sort order?", a: "Yes, you can toggle between ascending (A-Z) and descending (Z-A) sorting directions." }
    ],
    steps: [
      "Paste the lines of text you want to sort.",
      "Choose your sorting method (Alphabetical, Numerical, Length, Reverse).",
      "Click 'Sort Lines' to view the ordered result."
    ]
  },
  {
    slug: "text-diff",
    category: "text-tools",
    name: "Text Compare",
    isNew: true,
    title: "Text Compare - Diff Checker to Find Differences Between Two Texts",
    desc: "Paste two texts and see what was added, removed, or changed, line by line with word highlights. Works offline in your browser.",
    h1: "Text Compare (Diff Checker)",
    keywords: "text compare, diff checker, compare two texts, find differences, text difference, online diff",
    faqs: [
      { q: "How are differences shown?", a: "Removed lines are red, added lines are green, and changed words inside a line are highlighted." },
      { q: "Can I ignore case or spaces?", a: "Yes. Turn on 'Ignore case' or 'Ignore extra spaces' to hide small differences." }
    ],
    steps: [
      "Paste the original text on the left and the new text on the right.",
      "The differences appear right away below.",
      "Use the options to ignore case or spaces."
    ]
  },
  {
    slug: "lorem-ipsum-generator",
    category: "text-tools",
    name: "Lorem Ipsum Generator",
    isNew: true,
    title: "Lorem Ipsum Generator - Placeholder Paragraphs, Sentences & Words",
    desc: "Make placeholder text by paragraphs, sentences, or words. Copy plain text or HTML with paragraph tags.",
    h1: "Lorem Ipsum Generator",
    keywords: "lorem ipsum generator, placeholder text, dummy text generator, filler text, lorem ipsum html",
    faqs: [
      { q: "What is Lorem Ipsum?", a: "It is fake Latin-like text used by designers to fill a layout before the real words are ready." },
      { q: "Can I get HTML?", a: "Yes. Turn on 'Wrap in <p> tags' to copy ready-to-paste HTML." }
    ],
    steps: [
      "Pick paragraphs, sentences, or words and how many.",
      "Choose whether to start with 'Lorem ipsum dolor sit amet'.",
      "Copy the text."
    ]
  },

  // COLOR TOOLS
  {
    slug: "hex-to-rgb",
    category: "color-tools",
    name: "HEX to RGB",
    title: "HEX to RGB Converter - Color Code Converter",
    desc: "Convert HEX color codes to RGB or RGBA formats. Inspect CSS color functions with opacity controls.",
    h1: "HEX to RGB Color Converter",
    keywords: "hex to rgb, color converter, css hex to rgb, hex code translator, rgba converter",
    faqs: [
      { q: "What are HEX and RGB?", a: "HEX is a base-16 representation of color codes (e.g. #FF5733) used in web design, while RGB represents Red, Green, Blue levels (255, 87, 51)." }
    ],
    steps: [
      "Enter a 6-digit or 3-digit HEX code.",
      "Adjust the opacity slider for RGBA.",
      "Copy the converted RGB/RGBA style rules."
    ]
  },
  {
    slug: "rgb-to-hex",
    category: "color-tools",
    name: "RGB to HEX",
    title: "RGB to HEX Converter - Convert RGB Color to HEX",
    desc: "Convert RGB color values (Red, Green, Blue) into standard hexadecimal web colors. Clean and fast color tool.",
    h1: "RGB to HEX Color Converter",
    keywords: "rgb to hex, convert rgb, rgb web color, css color translator, rgb to hex string",
    faqs: [
      { q: "What range do RGB inputs require?", a: "Values must be integers between 0 and 255 for Red, Green, and Blue." }
    ],
    steps: [
      "Input the values for R, G, and B.",
      "The tool shows a color preview.",
      "Copy the generated HEX string."
    ]
  },
  {
    slug: "color-picker",
    category: "color-tools",
    name: "Color Picker",
    title: "Color Picker Online - Visual Color Selector",
    desc: "Select colors using a visual color spectrum. Inspect HEX, RGB, HSL, and CMYK outputs instantly.",
    h1: "Visual Color Picker",
    keywords: "color picker, select color, eyedropper tool, color wheel online, hex code picker",
    faqs: [
      { q: "Does it support HSL and CMYK?", a: "Yes, our picker outputs HSL and CMYK values alongside standard HEX and RGB formats." }
    ],
    steps: [
      "Use the color gradient map to select a hue.",
      "Adjust shade and brightness.",
      "Copy any of the color format values."
    ]
  },
  {
    slug: "gradient-generator",
    category: "color-tools",
    name: "Gradient Generator",
    title: "CSS Gradient Generator - Linear & Radial Gradients - CodeLove Toolkit",
    desc: "Create beautiful CSS gradients visually. Generate linear or radial gradient background styles with multiple color stops.",
    h1: "CSS Gradient Generator",
    keywords: "gradient generator, css gradient, linear gradient, radial gradient, gradient background maker",
    faqs: [
      { q: "Can I add multiple color stops?", a: "Yes, select custom color stops, switch between linear and radial modes, adjust angles, and copy the CSS rule." }
    ],
    steps: [
      "Choose linear or radial gradient style.",
      "Pick color stops and angle.",
      "Copy the generated background CSS rule."
    ]
  },
  {
    slug: "palette-generator",
    category: "color-tools",
    name: "Color Palette Generator",
    title: "Color Palette Generator - Design Color Schemes - CodeLove Toolkit",
    desc: "Generate professional color schemes. Extract complementary, triadic, monochromatic, or random palettes.",
    h1: "Color Palette Generator",
    keywords: "palette generator, color scheme generator, website color palette, matching colors creator",
    faqs: [
      { q: "What palette modes are supported?", a: "Monochromatic, Analogous, Complementary, Triadic, and Random. These ensure matching design tones." }
    ],
    steps: [
      "Select a base color or click 'Randomize'.",
      "Choose a palette generation mode.",
      "Click to copy individual HEX colors from the output scheme."
    ]
  },
  {
    slug: "image-color-picker",
    category: "color-tools",
    name: "Image Color Picker",
    isNew: true,
    title: "Image Color Picker - Get HEX Colors & Palette from Any Image",
    desc: "Upload a photo to pull out its main color palette, or click any spot to get the exact HEX and RGB color.",
    h1: "Image Color Picker & Palette Extractor",
    keywords: "image color picker, color from image, extract palette from image, get hex from image, photo color palette",
    faqs: [
      { q: "How is the palette made?", a: "The tool groups similar pixels and shows the colors that cover the most area, from most to least used." },
      { q: "Can I pick one exact color?", a: "Yes. Move over the image and click. The color under your pointer is shown with its HEX, RGB, and HSL values." }
    ],
    steps: [
      "Upload an image.",
      "See the main palette, or click the image to pick a color.",
      "Copy HEX codes or the CSS variables."
    ]
  },

  // WEB TOOLS
  {
    slug: "qr-code-generator",
    category: "web-tools",
    name: "QR Code Generator",
    title: "Free QR Code Generator Online - CodeLove Toolkit",
    desc: "Generate high-quality QR codes for URLs, text, Wi-Fi details, emails, or phone numbers. Customize color and size.",
    h1: "Online QR Code Generator",
    keywords: "qr code generator, make qr code, free qr generator, custom qr code, url to qr code",
    faqs: [
      { q: "Do these QR codes expire?", a: "No, they are static QR codes. The encoded data is written directly into the grid, so they will work forever." }
    ],
    steps: [
      "Select data type (URL, Text, Email).",
      "Enter your content details.",
      "Adjust dot color and background color, then download the QR image."
    ]
  },
  {
    slug: "qr-scanner",
    category: "web-tools",
    name: "QR Scanner",
    title: "QR Code Scanner Online - Scan from Camera or Images - CodeLove Toolkit",
    desc: "Decode QR codes locally using jsQR from uploaded screenshots or your device camera stream.",
    h1: "QR Code Scanner",
    keywords: "qr scanner, scan qr code, read qr online, camera qr scanner, upload qr image, jsqr",
    faqs: [
      { q: "Does the camera or image scanner send frames to a server?", a: "No. Images and video frames are decoded locally on-device with jsQR." }
    ],
    steps: [
      "Upload a QR code image or click 'Start Camera' and grant camera permission.",
      "Point at the QR code or wait a moment for frame decoding.",
      "Copy the decoded text or open detected URLs directly."
    ]
  },
  {
    slug: "barcode-generator",
    category: "web-tools",
    name: "Barcode Generator",
    title: "Barcode Generator Online - CODE128 Barcodes Free - CodeLove Toolkit",
    desc: "Generate scannable CODE128 product barcodes cleanly in your browser and export crisp PNG images.",
    h1: "Online Barcode Generator",
    keywords: "barcode generator, create barcode online, code128 generator, product label maker",
    faqs: [
      { q: "What format does it generate?", a: "Generates standard CODE128 alphanumeric barcodes onto an HTML5 Canvas with configurable height and bar width." }
    ],
    steps: [
      "Enter your alphanumeric barcode value.",
      "Adjust bar height and scale multiplier.",
      "Download the generated PNG barcode."
    ]
  },
  {
    slug: "barcode-reader",
    category: "web-tools",
    name: "Barcode Reader",
    title: "Barcode Reader Online - Decode Barcodes from Images - CodeLove Toolkit",
    desc: "Scan and decode 1D/2D product barcodes from images or camera streams using native BarcodeDetector and ZXing fallback.",
    h1: "Barcode Reader & Scanner",
    keywords: "barcode reader, scan barcode, read barcode from image, code128 scanner, zxing browser",
    faqs: [
      { q: "Which browsers and formats are supported?", a: "Uses the browser's native BarcodeDetector API when available and automatically falls back to ZXing MultiFormatReader in browsers like Firefox or Safari for CODE128, EAN-13, UPC-A, Code 39, ITF, and QR." }
    ],
    steps: [
      "Drop or select an image containing a clear barcode.",
      "The reader decodes it using BarcodeDetector or ZXing.",
      "Copy the decoded code and detected symbology."
    ]
  }
];
