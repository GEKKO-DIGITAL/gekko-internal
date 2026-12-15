import { notFound } from "next/navigation";
import { portfolio, getProjectBySlug } from "@/content/portfolio";
import { site } from "@/content/site";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StructuredData from "@/components/StructuredData";
import CaseStudyView from "@/components/work/CaseStudyView";

export function generateStaticParams() {
  return portfolio.projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  const title = `${project.shortName} Case Study`;
  const description = project.tagline;
  const path = `/work/${project.slug}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      siteName: site.name,
      title: `${title} | ${site.name}`,
      description,
      locale: "en_US",
      images: [
        {
          url: project.coverImage,
          width: project.coverWidth,
          height: project.coverHeight,
          alt: project.coverAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${site.name}`,
      description,
      images: [project.coverImage],
    },
  };
}

export default async function CaseStudyPage({ params }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  return (
    <>
      <StructuredData
        caseStudy={{
          slug: project.slug,
          name: project.name,
          shortName: project.shortName,
          description: project.tagline,
          image: project.coverImage,
        }}
      />
      <Navbar />
      <CaseStudyView project={project} />
      <Footer />
    </>
  );
}
