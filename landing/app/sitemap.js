import { site } from "../content/site";

// Served at /sitemap.xml. The site is a single page.
export default function sitemap() {
  return [
    {
      url: site.url,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
