import { site } from "../content/site";

// Served at /sitemap.xml: the home page and every inner page.
export default function sitemap() {
  const lastModified = new Date();
  return [
    { url: site.url, lastModified, changeFrequency: "monthly", priority: 1 },
    ...Object.values(site.pages).map((page) => ({
      url: `${site.url}${page.path}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    })),
  ];
}
