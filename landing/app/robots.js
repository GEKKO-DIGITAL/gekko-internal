import { site } from "../content/site";

// Served at /robots.txt. Only the production site may be crawled. Vercel
// preview deployments (the dev branch, pull requests) tell crawlers to stay out,
// so test copies never compete with the real site in search results.
export default function robots() {
  const vercelEnv = process.env.VERCEL_ENV;
  if (vercelEnv && vercelEnv !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
