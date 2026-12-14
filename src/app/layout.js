import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CommandPalette from "../components/CommandPalette";
import RouteScrollReset from "../components/RouteScrollReset";
import { SITE } from "../lib/site";
import { ROBOTS, orgPersonJsonLd } from "../lib/seo";
import { THEME_SCRIPT } from "../hooks/useTheme";
import { ADMAVEN_SCRIPT } from "../lib/admaven";

// Google Analytics 4 property for toolkit.codelove.in
const GA_ID = "G-DDM0V8K3K2";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "CodeLove Toolkit — Browser-Based Utility Studio (54 Free Tools)",
    template: "%s",
  },
  description: SITE.description,
  keywords: [
    "codelove toolkit",
    "toolkit codelove",
    "online file converter",
    "image compressor",
    "merge pdf",
    "split pdf",
    "word to pdf",
    "excel to pdf",
    "json formatter",
    "qr code generator",
    "qr scanner",
    "browser utility tools",
  ],
  authors: [{ name: SITE.creatorName, url: SITE.creatorUrl }],
  creator: SITE.creatorName,
  publisher: SITE.orgName,
  robots: ROBOTS,
  alternates: {
    canonical: `${SITE.url}/`,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: `${SITE.url}/`,
    siteName: SITE.name,
    title: "CodeLove Toolkit — Everything You Need to Convert, Create & Optimize",
    description: SITE.description,
    images: [
      {
        url: SITE.ogImage,
        width: 1200,
        height: 630,
        alt: "CodeLove Toolkit — Swiss-editorial browser utility studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CodeLove Toolkit — 54 Free Browser-Based Tools",
    description: SITE.description,
    images: [SITE.ogImage],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="sitemap" type="application/xml" href="/sitemap.xml" />
        <meta name="google-adsense-account" content="ca-pub-1282068947061740" />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1282068947061740"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgPersonJsonLd()) }}
        />
        <script async src={SITE.adminTracker} />
        {/* Google Analytics 4: this site's own property */}
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`,
          }}
        />
        {/* AdMaven Pop + Floater: switch on or off in src/lib/admaven.js */}
        {ADMAVEN_SCRIPT ? <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: ADMAVEN_SCRIPT }} /> : null}
      </head>
      <body>
        <RouteScrollReset />
        <Navbar />
        <main className="ilc-main">{children}</main>
        <Footer />
        <CommandPalette />
      </body>
    </html>
  );
}
