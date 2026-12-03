import { site } from "@/content/site";

// Structured data (JSON-LD) for search engines and AI assistants. It describes
// who the company is and what it offers, using the same text the page shows.
// Check it with https://validator.schema.org and Google's Rich Results Test.
export default function StructuredData() {
  const orgId = `${site.url}/#organization`;
  const siteId = `${site.url}/#website`;

  const services = site.capabilities.items.map((item) => ({
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      name: item.title,
      description: item.text,
      provider: { "@id": orgId },
      areaServed: "Worldwide",
    },
  }));

  const technologies = [
    ...new Set(
      site.capabilities.spectrum.layers.flatMap((layer) => layer.tools),
    ),
  ];

  const graph = [
    {
      "@type": "Organization",
      "@id": orgId,
      name: site.name,
      alternateName: site.alternateNames,
      url: site.url,
      logo: `${site.url}/icon.svg`,
      image: `${site.url}/opengraph-image`,
      description: site.description,
      slogan: site.tagline,
      email: site.email,
      parentOrganization: {
        "@type": "Organization",
        name: site.parentCompany,
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: site.address.locality,
        addressCountry: site.address.country,
      },
      areaServed: "Worldwide",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "sales",
        email: site.email,
        availableLanguage: "English",
      },
      knowsAbout: [...site.surfacesStrip.items, ...technologies],
      ...(site.profiles.length > 0
        ? { sameAs: site.profiles.map((profile) => profile.href) }
        : {}),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Software engineering services",
        itemListElement: services,
      },
    },
    {
      "@type": "WebSite",
      "@id": siteId,
      name: site.name,
      alternateName: site.alternateNames,
      url: site.url,
      description: site.description,
      inLanguage: "en",
      publisher: { "@id": orgId },
    },
    {
      "@type": "WebPage",
      "@id": `${site.url}/#webpage`,
      url: site.url,
      name: site.title,
      description: site.description,
      inLanguage: "en",
      isPartOf: { "@id": siteId },
      about: { "@id": orgId },
    },
  ];

  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  }).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
