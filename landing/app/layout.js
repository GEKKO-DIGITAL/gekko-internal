import {
  Geist_Mono,
  Instrument_Serif,
  Manrope,
  Space_Grotesk,
} from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./hero-showcase.css";
import "./shift-story.css";
import "./capabilities.css";
import "./process.css";
import "./standards.css";
import "./contact.css";
import "./pages.css";
import "./work.css";
import "./brand.css";
import "./scene-colour.css";
import "./responsive.css";
import { Analytics } from "@vercel/analytics/next";
import { site } from "@/content/site";
import Intro from "@/components/Intro";
import SmoothScroll from "@/components/SmoothScroll";

// Type system
// - Manrope: body and interface text (clean, friendly, very readable)
// - Space Grotesk: display (headlines, numbers, the brand wordmark)
// - Instrument Serif (italic): editorial accent on key phrases
// - Geist Mono: labels, code-like details, technical metadata
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-brand",
  display: "swap",
});

// The social preview image comes from app/opengraph-image.js, and Next.js adds
// it to both the Open Graph and X (Twitter) tags.
//
// Site ownership codes for Google Search Console and Bing Webmaster Tools are
// read from the GOOGLE_SITE_VERIFICATION and BING_SITE_VERIFICATION
// environment variables at build time. Without them the tags are left out.
const bingVerification = process.env.BING_SITE_VERIFICATION;

export const metadata = {
  metadataBase: new URL(site.url),
  // Inner pages set a short title; the site name is added after it.
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  creator: site.name,
  publisher: site.name,
  category: "technology",
  alternates: { canonical: "/" },
  // Let Google show long text snippets and the large preview image.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    ...(bingVerification
      ? { other: { "msvalidate.01": bingVerification } }
      : {}),
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: site.title,
    description: site.shareDescription,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.shareDescription,
  },
};

// Draw under the notch on phones; the page pads itself with safe-area insets.
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

// Runs before first paint so a returning visitor never sees a theme flash.
// Dark is the default; a saved "light" choice overrides it.
// It also decides whether the welcome sequence plays: on every load of the home page, except
// for visitors who prefer reduced motion. A timeout clears it if anything stalls.
const themeScript = `
(function () {
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem("qk-theme");
    root.dataset.theme = saved === "light" ? "light" : "dark";
  } catch (e) {
    root.dataset.theme = "dark";
  }
  // The welcome sequence plays on the home page only.
  var play = location.pathname === "/";
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) play = false;
  } catch (e) {}
  root.dataset.intro = play ? "play" : "done";
  if (play) {
    // The hero sits under the welcome overlay, so it skips its own fade-in and
    // paints at once (it counts as the page's first large paint that way).
    root.dataset.introLoad = "";
    setTimeout(function () {
      if (root.dataset.intro === "play") root.dataset.intro = "done";
    }, 9000);
  }
})();
`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${manrope.variable} ${geistMono.variable} ${spaceGrotesk.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Intro />
        <SmoothScroll />
        {children}
        {/* Vercel Web Analytics: cookieless visitor and page-view counts. */}
        <Analytics />
      </body>
    </html>
  );
}
