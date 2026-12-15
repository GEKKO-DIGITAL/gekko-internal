import { site } from "@/content/site";

// Structured data (JSON-LD) for search engines and AI assistants. It describes
// who the company is, what it offers and where the page sits in the site,
// using the same text the pages show.
// Check it with https://validator.schema.org and Google's Rich Results Test.
//
// Pass `page` (a key of site.pages) on inner pages, `caseStudy` on /work/[slug], or neither on home.
export default function StructuredData({ page: pageKey, caseStudy } = {}) {
  const orgId = `${site.url}/#organization`;
  const siteId = `${site.url}/#website`;
  const page = pageKey ? site.pages[pageKey] : null;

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
        url: `${site.url}${site.contactLink.href}`,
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
  ];

  if (caseStudy) {
    const workUrl = `${site.url}/work`;
    const url = `${workUrl}/${caseStudy.slug}`;
    graph.push(
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${caseStudy.shortName} Case Study | ${site.name}`,
        description: caseStudy.description,
        primaryImageOfPage: `${site.url}${caseStudy.image}`,
        inLanguage: "en",
        isPartOf: { "@id": siteId },
        about: { "@id": orgId },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: site.url },
          { "@type": "ListItem", position: 2, name: "Work", item: workUrl },
          {
            "@type": "ListItem",
            position: 3,
            name: caseStudy.shortName,
            item: url,
          },
        ],
      },
    );
  } else if (page) {
    const url = `${site.url}${page.path}`;
    graph.push(
      {
        "@type": page.type,
        "@id": `${url}#webpage`,
        url,
        name: `${page.title} | ${site.name}`,
        description: page.description,
        inLanguage: "en",
        isPartOf: { "@id": siteId },
        about: { "@id": orgId },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: site.url },
          { "@type": "ListItem", position: 2, name: page.crumb, item: url },
        ],
      },
    );
  } else {
    graph.push({
      "@type": "WebPage",
      "@id": `${site.url}/#webpage`,
      url: site.url,
      name: site.title,
      description: site.description,
      inLanguage: "en",
      isPartOf: { "@id": siteId },
      about: { "@id": orgId },
    });
  }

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
