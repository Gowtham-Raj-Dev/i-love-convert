/* Keyword pages: one real job each, running on one of the existing tools (`tool` = its slug).
   Rendered by src/app/[use]/page.js at /<slug>/. */
export const usePages = [
  {
    slug: "compress-image-to-100kb",
    tool: "image-compressor",
    name: "Compress image to 100KB",
    title: "Compress Image to 100KB Free Online | CodeLove",
    desc: "Compress an image to 100KB, 50KB or less for online forms. Move the quality slider and watch the file size change. Free, private, no upload.",
    h1: "Compress an Image to 100KB",
    steps: [
      "Add your JPG, PNG, or WebP photo.",
      "Move the Quality slider down until the size shown is under 100 KB.",
      "Check that the photo still looks clear, then download it.",
    ],
    sections: [
      {
        h2: "If the slider is not enough",
        p: "A phone photo can be 4000 pixels wide, which is far more than a form needs. Open the Image Resizer first, set the width to about 1000 pixels, then come back and compress it. A smaller picture at good quality looks better than a huge one at very low quality.",
      },
      {
        h2: "Getting to 50KB or 20KB",
        p: "For a 50 KB photo, try a width of 600 to 800 pixels. For a 20 KB signature or a small ID photo, try 300 to 400 pixels. Many exam and job forms also give the exact width and height they want, so set that size first and compress last.",
      },
      {
        h2: "Choose JPEG for forms",
        p: "Most application forms accept only JPG or JPEG files. Keep Output Codec on JPEG for them. WebP files are smaller, but many form websites refuse them.",
      },
    ],
    faqs: [
      { q: "Can I type in the exact size?", a: "No. You move the quality slider and the new file size is shown right away, so you can stop as soon as it is under your limit." },
      { q: "Why did my PNG become a JPG?", a: "JPG makes much smaller photo files. Transparent parts of a PNG turn white when it is saved as a JPG." },
      { q: "Is it safe for ID photos and signatures?", a: "The image is compressed inside your browser and is not uploaded to a server." },
    ],
  },
  {
    slug: "webp-to-jpg",
    tool: "image-converter",
    name: "WebP to JPG",
    title: "WebP to JPG Converter – Free, No Upload | CodeLove",
    desc: "Convert WebP to JPG in your browser. Add one image or many, set the quality and download them one by one or as a ZIP. Free, with no upload.",
    h1: "WebP to JPG Converter",
    steps: [
      "Add one or more WebP images.",
      "Under 'Convert to' choose JPG and set the quality.",
      "Click Convert, then download each image or the full ZIP.",
    ],
    sections: [
      {
        h2: "Why pictures save as WebP",
        p: "Many websites show pictures as WebP because the files are small and load fast. When you save one, you get the same WebP file. Some older programs, printers, and upload forms cannot open it, and a JPG solves that.",
      },
      {
        h2: "What happens to transparent areas",
        p: "JPG cannot store transparency. Choose a color under 'Background for transparent areas' before you convert. If you need to keep the transparent background, save as PNG instead.",
      },
      {
        h2: "Which quality to use",
        p: "Around 90% is a good choice for photos. Going to 100% makes a much bigger file and cannot bring back detail the WebP already lost.",
      },
    ],
    faqs: [
      { q: "Can I convert many WebP files at once?", a: "Yes. Add them all together. They are converted with the same settings and you can download one ZIP." },
      { q: "Do animated WebP files work?", a: "The JPG will show a single still picture, because JPG does not support animation." },
      { q: "Are my pictures uploaded?", a: "No. They are converted inside your browser." },
    ],
  },
  {
    slug: "avif-to-jpg",
    tool: "image-converter",
    name: "AVIF to JPG",
    title: "AVIF to JPG Converter – Free, No Upload | CodeLove",
    desc: "Convert AVIF to JPG or PNG in your browser when an app cannot open the file. Batch convert, set the quality and download a ZIP. Free, no upload.",
    h1: "AVIF to JPG Converter",
    steps: [
      "Add your AVIF files.",
      "Under 'Convert to' choose JPG, or PNG to keep transparency.",
      "Click Convert and download the new images.",
    ],
    sections: [
      {
        h2: "What is an AVIF file?",
        p: "AVIF is a newer image format that keeps good quality at a very small size. New browsers can show it, but many photo editors, office programs, and upload forms still cannot. Converting it to JPG gives you a file that opens almost everywhere.",
      },
      {
        h2: "Your JPG will be bigger",
        p: "This is normal. AVIF packs the same picture into fewer bytes than JPG can. If the JPG is too large, lower the quality to about 80% or set a maximum width.",
      },
      {
        h2: "If a file does not open",
        p: "The converter uses your browser to read the picture. Update Chrome, Edge, Firefox, or Safari to a recent version and try again. If it still fails, the file may be damaged or may be another format with the wrong name.",
      },
    ],
    faqs: [
      { q: "Can I turn a JPG into AVIF here?", a: "Only if your browser can save AVIF. When it can, an AVIF option shows up in the list. When it cannot, use WebP." },
      { q: "Do I lose quality?", a: "A little, because JPG compresses the picture again. Choose PNG if you want no further loss." },
      { q: "Are my images uploaded?", a: "No. The files are read and converted on your own device." },
    ],
  },
  {
    slug: "png-to-pdf",
    tool: "jpg-to-pdf",
    name: "PNG to PDF",
    title: "PNG to PDF Converter – Combine Images Free | CodeLove",
    desc: "Convert PNG to PDF and join many images into one file. Pick A4, Letter or image size, set the margin and page order. Free, private, no upload.",
    h1: "PNG to PDF Converter",
    steps: [
      "Add your PNG images. JPG and WebP files work too.",
      "Put them in order with the up and down buttons, then pick the page size, orientation, and margin.",
      "Click 'Create PDF' and download the file.",
    ],
    sections: [
      {
        h2: "Good for screenshots and scans",
        p: "Chat screenshots, receipts, handwritten notes, and scanned pages are easier to send as one PDF than as ten separate pictures. Each image becomes one page, in the order you choose.",
      },
      {
        h2: "A4, Letter, or image size?",
        p: "Choose A4 or Letter if someone will print the PDF. Choose 'Image size' for screens. Each page is then exactly as big as its picture, with no white space around it when the margin is set to None.",
      },
      {
        h2: "Keep the PDF small",
        p: "PNG photos are heavy, and they make a heavy PDF. If you need a small file for email, convert the photos to JPG first and use those. Screenshots with text can stay as PNG, so the letters remain sharp.",
      },
    ],
    faqs: [
      { q: "How many images can I add?", a: "There is no fixed limit. Very large sets depend on the memory of your phone or computer." },
      { q: "Can I search the text in the PDF?", a: "No. The pages are pictures, so the text in them cannot be selected or searched." },
      { q: "Are my images uploaded?", a: "No. The PDF is made in your browser." },
    ],
  },
  {
    slug: "pdf-to-png",
    tool: "pdf-to-jpg",
    name: "PDF to PNG",
    title: "PDF to PNG Converter – High Quality, Free | CodeLove",
    desc: "Convert PDF pages to PNG images with sharp text. Choose the pages and the quality, then download one image or a ZIP. Free, private, no upload.",
    h1: "PDF to PNG Converter",
    steps: [
      "Add your PDF.",
      "Set Image format to PNG and pick the image quality. Type page numbers if you do not need every page.",
      "Click 'Convert pages' and download the images.",
    ],
    sections: [
      {
        h2: "When PNG is better than JPG",
        p: "PNG keeps thin lines and small letters clean, so it suits text pages, charts, forms, and drawings. JPG can leave blurry marks around letters. For pages that are mostly photos, JPG gives a much smaller file.",
      },
      {
        h2: "Which quality should you choose?",
        p: "Normal is enough for reading on a screen. Use High for slides and documents you will zoom into. Very high is for printing, and it makes large files. An A4 page at Very high is about 1785 × 2526 pixels.",
      },
      {
        h2: "Convert only the pages you need",
        p: "Type something like 1-3, 5 in the Pages box to convert pages 1, 2, 3, and 5. This saves time with long reports.",
      },
    ],
    faqs: [
      { q: "Will the PNG have a transparent background?", a: "Expect a normal white page, the same way it looks in a PDF reader." },
      { q: "Can I convert a password-protected PDF?", a: "Unlock it first with the PDF Unlock tool. You need to know its password." },
      { q: "Is my PDF uploaded?", a: "No. The pages are drawn as images inside your browser." },
    ],
  },
  {
    slug: "delete-pdf-pages",
    tool: "organize-pdf",
    name: "Delete PDF pages",
    title: "Delete Pages from PDF Free Online | CodeLove",
    desc: "Delete pages from a PDF in your browser. See every page, remove blank or extra ones and save a new PDF at the same quality. Free, no upload.",
    h1: "Delete Pages from a PDF",
    steps: [
      "Add your PDF to see a small picture of every page.",
      "Click the delete button on each page you want to remove.",
      "Click 'Save PDF' to download the new file.",
    ],
    sections: [
      {
        h2: "Common reasons to remove pages",
        p: "Scanners often add blank pages, downloaded statements have pages of terms, and reports have parts you do not want to share. Removing them makes the file shorter and easier to read.",
      },
      {
        h2: "Your original stays the same",
        p: "The tool saves a new PDF and does not touch the file you started with. Keep the original until you have checked the new one from start to end.",
      },
      {
        h2: "Fix the order at the same time",
        p: "You can also move pages left or right and rotate a page that was scanned sideways before you save. If you want to take a few pages out into a new file instead, use Split PDF.",
      },
    ],
    faqs: [
      { q: "Does deleting pages lower the quality?", a: "No. The pages you keep are copied as they are, so text and pictures stay the same." },
      { q: "Can I remove pages on my phone?", a: "Yes. It works in the browser on Android and iPhone. Very long PDFs are easier on a computer." },
      { q: "Is my document uploaded?", a: "No. The PDF is opened and saved inside your browser." },
    ],
  },
  {
    slug: "remove-white-background",
    tool: "background-remover",
    name: "Remove white background",
    title: "Remove White Background from Image Free | CodeLove",
    desc: "Remove the white background from a logo, signature or product photo and save a transparent PNG. Fix edges by hand. Free, private, no upload.",
    h1: "Remove a White Background from an Image",
    steps: [
      "Add your logo, signature, or product picture. The background is cleared automatically.",
      "Adjust 'Auto Edge Sensitivity' if some white is left or too much is gone.",
      "Fix small spots with Manual Fill, Manual Clear, or Tap Clear, then download the PNG.",
    ],
    sections: [
      {
        h2: "Works best on plain backgrounds",
        p: "This tool looks for the background color, so it is good for logos, signatures, stamps, drawings, and products photographed on white. For hair, fur, or a busy room behind a person, an AI background remover will do a better job.",
      },
      {
        h2: "Clear the white inside letters",
        p: "The inside of letters such as O, A, and B is closed off from the outer background, so it can stay white. Choose Tap Clear and tap inside each one to clear it.",
      },
      {
        h2: "Make a transparent signature",
        p: "Sign on plain white paper with a dark pen, take a photo in good light, and crop it close. Remove the background here and place the PNG on a letter or PDF. Shadows on the paper are the usual reason for grey marks, so avoid them.",
      },
    ],
    faqs: [
      { q: "Why is there a white line around my logo?", a: "The edge pixels are a mix of white and the logo color. Raise the sensitivity a little, or clean the edge with Manual Clear." },
      { q: "Why does it look white again after saving?", a: "JPG files cannot be transparent. Keep the file as a PNG, and check it on a colored page." },
      { q: "Is my image uploaded?", a: "No. The background is removed inside your browser." },
    ],
  },
  {
    slug: "png-to-ico",
    tool: "favicon-generator",
    name: "PNG to ICO",
    title: "PNG to ICO Converter – Free Favicon Maker | CodeLove",
    desc: "Convert PNG to ICO for a website favicon. Get favicon.ico with 16, 32 and 48 px inside, plus app icons and the HTML code. Free, no upload.",
    h1: "PNG to ICO Converter",
    steps: [
      "Choose 'From image' and add your PNG logo.",
      "Set the background, padding, and corners, and check the small previews.",
      "Download the .ico file, or the ZIP with every icon size and the HTML code.",
    ],
    sections: [
      {
        h2: "What is inside the ICO file",
        p: "One .ico file can hold several sizes. This one holds 16, 32, and 48 pixels, so browsers and Windows can pick the size they need. It does not include a 256 pixel version, which some Windows desktop programs ask for.",
      },
      {
        h2: "Add the icon to your website",
        p: "Upload favicon.ico to the main folder of your website, next to the home page. Then paste the HTML code from the ZIP into the head part of your page. Browsers remember old icons, so open a private window to check the new one.",
      },
      {
        h2: "Make it clear at 16 pixels",
        p: "A full logo with a name becomes unreadable at this size. Use only the symbol or the first letter, with strong contrast and little empty space around it.",
      },
    ],
    faqs: [
      { q: "Does my PNG have to be square?", a: "A square picture works best. Crop a wide logo to its symbol first." },
      { q: "Does the icon stay transparent?", a: "Yes. Tick 'Transparent' next to the background color before you download." },
      { q: "Can I use a JPG or SVG?", a: "Yes. The tool opens normal image files and SVG logos too." },
    ],
  },
  {
    slug: "whatsapp-qr-code-generator",
    tool: "qr-code-generator",
    name: "WhatsApp QR code",
    title: "WhatsApp QR Code Generator – Free | CodeLove",
    desc: "Make a free WhatsApp QR code that opens a chat with your number. Add a ready message, pick colors and download PNG or SVG. It never expires.",
    h1: "WhatsApp QR Code Generator",
    steps: [
      "Type https://wa.me/ and then your number with the country code, for example https://wa.me/919876543210.",
      "Choose the size and colors. Keep the code dark on a light background.",
      "Scan it with your own phone to test it, then download the PNG or SVG.",
    ],
    sections: [
      {
        h2: "Write the number the right way",
        p: "Use the country code followed by the number, with no plus sign, no spaces, and no zero in front. An Indian number starts with 91. When someone scans the code, a chat with that number opens, and they do not have to save it first.",
      },
      {
        h2: "Add a ready message",
        p: "Put ?text= at the end of the link and write %20 in place of each space. For example, https://wa.me/919876543210?text=I%20want%20to%20order opens the chat with 'I want to order' already typed. The customer only has to press send.",
      },
      {
        h2: "Print it for your shop",
        p: "Use the SVG file for posters, menus, and visiting cards, because it stays sharp at any size. Print the code at least 2 cm wide on a card, and larger on a wall. Pick High (H) error correction if it may get scratched.",
      },
    ],
    faqs: [
      { q: "Does the QR code expire?", a: "No. Your link is stored in the code itself, so it works as long as your WhatsApp number does." },
      { q: "Can I change the number later?", a: "No. The number is part of the picture. Make a new code if your number changes." },
      { q: "Is this made by WhatsApp?", a: "No. It is a normal QR code with WhatsApp's own wa.me link inside. CodeLove is not connected to WhatsApp." },
    ],
  },
];
