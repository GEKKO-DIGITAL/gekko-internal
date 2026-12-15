import { site } from "../content/site";
import { portfolio } from "../content/portfolio";

// Served at /sitemap.xml: the home page, every inner page, and every case study.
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
    ...portfolio.projects.map((project) => ({
      url: `${site.url}/work/${project.slug}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    })),
  ];
}
