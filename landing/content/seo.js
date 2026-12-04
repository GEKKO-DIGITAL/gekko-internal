import { site } from "./site";

// Same picture and text as app/opengraph-image.js.
const previewImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${site.name}: turn analog workflows into automated systems`,
};

/**
 * Metadata for one of the pages in `site.pages`: its own title, snippet,
 * canonical link and link preview text. A page's own Open Graph block replaces
 * the layout's, so the preview image from app/opengraph-image.js is named here.
 * @param {keyof typeof site.pages} key
 */
export function pageMetadata(key) {
  const page = site.pages[key];
  const fullTitle = `${page.title} | ${site.name}`;

  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: {
      type: "website",
      url: page.path,
      siteName: site.name,
      title: fullTitle,
      description: page.description,
      locale: "en_US",
      images: [previewImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: page.description,
      images: [previewImage.url],
    },
  };
}
