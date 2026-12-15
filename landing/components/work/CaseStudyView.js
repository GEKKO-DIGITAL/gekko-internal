import { Fragment } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
} from "@phosphor-icons/react/dist/ssr";
import { techIcons } from "@/content/tech-icons";
import Accent from "@/components/shared/Accent";
import Icon from "@/components/hero/icons";
import DirectorReviewsSlider from "./DirectorReviewsSlider";
import ExpandableImage from "./ExpandableImage";
import MetricsBand from "./MetricsBand";
import ProjectGallery from "./ProjectGallery";

/**
 * Full dedicated software engineering case study view.
 *
 * @param {{ project: object }} props
 */
export default function CaseStudyView({ project }) {
  const {
    challengeSummary,
    outcomeSummary,
    directorReviews,
    platformOverview,
    challengesSection,
    solutionSection,
    keyFeaturesSection,
    outcomesSection,
    gallerySection,
    techStackSection,
  } = project;

  return (
    <main className="cs-page">
      {/* ── Top Banner (matches Services / Process .page-head) ── */}
      <header className="page-head" id="top">
        <div className="container">
          <div className="cs-top-bar">
            <nav className="crumbs" aria-label="Breadcrumb">
              <ol>
                <li>
                  <Link href="/">Home</Link>
                </li>
                <li>
                  <Link href="/work">Work</Link>
                </li>
                <li aria-current="page">{project.shortName}</li>
              </ol>
            </nav>

            <Link href="/work" className="cs-back-link">
              <ArrowLeft size={14} weight="bold" aria-hidden="true" />
              All work
            </Link>
          </div>

          <h1 className="page-title">
            <Accent text={project.bannerHeading ?? project.name} />
          </h1>
          <p className="page-intro">{project.tagline}</p>
        </div>
      </header>

      <div className="container cs-stack cs-body">
        {/* ── Project Overview: Browser + Overlapping Bottom-Right Phone Banner, then Challenge & Outcome + Borderless Live View & Scope ── */}
        <section
          className="cs-hero-section"
          aria-labelledby="project-overview-heading"
        >
          <div className="cs-overview-head">
            <h2 className="cs-overview-title" id="project-overview-heading">
              Project <em>Overview</em>
            </h2>
          </div>

          {/* Browser Window + Bottom-Right Phone Showcase */}
          <div
            className="cs-browser-showcase"
            aria-label={`Desktop and mobile preview of the ${project.shortName}`}
          >
            <div className="cs-browser-window">
              <div className="cs-browser-chrome" aria-hidden="true">
                <div className="cs-browser-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="cs-browser-url">
                  {project.liveUrl
                    .replace(/^https?:\/\//, "")
                    .replace(/\/$/, "")}
                </span>
              </div>
              <div className="cs-browser-body">
                <img
                  src={project.coverImage}
                  alt={project.coverAlt}
                  width={project.coverWidth}
                  height={project.coverHeight}
                  className="cs-browser-img"
                  fetchPriority="high"
                />
              </div>
            </div>

            <figure className="cs-showcase-phone">
              <div className="cs-phone-frame">
                <span className="cs-phone-island" aria-hidden="true" />
                <div className="cs-phone-screen">
                  <img
                    src={project.mobileImage ?? project.coverImage}
                    alt={project.mobileAlt ?? project.coverAlt}
                    decoding="async"
                  />
                </div>
              </div>
            </figure>
          </div>

          {/* Below Banner: Challenge & Outcome on left, Borderless Live View & Project Scope on right */}
          <div className="cs-overview-bottom">
            <div
              className="cs-summary-stack"
              aria-label="Challenge and outcome summary"
            >
              <article className="cs-summary-card">
                <p className="eyebrow">{challengeSummary.eyebrow}</p>
                <h3 className="cs-card-heading">{challengeSummary.title}</h3>
                <p className="cs-card-body">{challengeSummary.body}</p>
              </article>

              <article className="cs-summary-card">
                <p className="eyebrow">{outcomeSummary.eyebrow}</p>
                <h3 className="cs-card-heading">{outcomeSummary.title}</h3>
                <p className="cs-card-body">{outcomeSummary.body}</p>
              </article>
            </div>

            <aside
              className="cs-side-meta"
              aria-label="Live view and project scope"
            >
              <div className="cs-side-group">
                <p className="cs-side-label">Live View</p>
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cs-visit-link"
                >
                  <span>Visit Website</span>
                  <span className="cs-visit-circle" aria-hidden="true">
                    <ArrowRight size={13} weight="bold" />
                  </span>
                </a>
              </div>

              <div className="cs-side-group">
                <p className="cs-side-label">Project Scope</p>
                <ul className="cs-scope-tags" aria-label="Project scope">
                  {project.scope.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </section>

        {/* ── Headline numbers, counting up on first view ── */}
        <MetricsBand metrics={project.metrics} />

        {/* ── Card 3: Reviews from the Two Joint Directors (animated & mouse-slidable) ── */}
        <DirectorReviewsSlider items={directorReviews.items} />

        {/* ── Card 4: Platform Overview (concise full-width paragraph, no images) ── */}
        <section
          className="cs-card cs-overview-card"
          id="platform-overview"
          aria-labelledby="platform-overview-heading"
        >
          <h2 className="eyebrow" id="platform-overview-heading">
            {platformOverview.eyebrow}
          </h2>

          <div className="cs-narrative-body">
            {platformOverview.paragraphs.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}
          </div>
        </section>

        {/* ── 1. The Challenges ── */}
        <section
          className="cs-card"
          id="challenges"
          aria-labelledby="challenges-heading"
        >
          <div className="cs-section-head">
            <p className="eyebrow">{challengesSection.eyebrow}</p>
            <h2 className="cs-section-title" id="challenges-heading">
              <Accent text={challengesSection.title} />
            </h2>
            <p className="cs-section-sub">{challengesSection.subtitle}</p>
          </div>

          <div className="cs-pillars-grid">
            {challengesSection.pillars.map((pillar) => (
              <article className="cs-pillar-card" key={pillar.num}>
                <div className="cs-detail-top">
                  <span className="cs-detail-icon">
                    <Icon name={pillar.icon} size={18} />
                  </span>
                  <span className="cs-detail-num">{pillar.num}</span>
                </div>
                <h3>{pillar.heading}</h3>
                <p>{pillar.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ── 2. Our Solution (visual diagram + card-by-card solutions) ── */}
        <section
          className="cs-card"
          id="solution"
          aria-labelledby="solution-heading"
        >
          <div className="cs-section-head">
            <p className="eyebrow">{solutionSection.eyebrow}</p>
            <h2 className="cs-section-title" id="solution-heading">
              <Accent text={solutionSection.title} />
            </h2>
            <p className="cs-section-sub">{solutionSection.subtitle}</p>
          </div>

          {/* Visual 3-Tier Solution Diagram */}
          <div
            className="cs-solution-diagram"
            aria-label="High-level solution architecture flow"
          >
            {solutionSection.diagram.map((tier, idx) => (
              <Fragment key={tier.step}>
                <div className="cs-diagram-stage">
                  <div className="cs-diagram-head">
                    <span className="cs-detail-icon">
                      <Icon name={tier.icon} size={17} />
                    </span>
                    <div>
                      <span className="cs-diagram-step">{tier.step}</span>
                      <h3>{tier.stage}</h3>
                    </div>
                  </div>
                  <ul className="cs-diagram-nodes">
                    {tier.nodes.map((node) => (
                      <li key={node}>{node}</li>
                    ))}
                  </ul>
                </div>

                {idx < solutionSection.diagram.length - 1 ? (
                  <span className="cs-diagram-arrow" aria-hidden="true">
                    <ArrowRight size={16} weight="bold" />
                  </span>
                ) : null}
              </Fragment>
            ))}
          </div>

          {/* Card-by-Card Solutions Provided */}
          <div className="cs-solutions-grid">
            {solutionSection.solutions.map((item) => (
              <article className="cs-solution-card" key={item.num}>
                <div className="cs-detail-top">
                  <span className="cs-detail-icon">
                    <Icon name={item.icon} size={18} />
                  </span>
                  <span className="cs-detail-num">{item.num}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ── 3. Key Features ── */}
        <section
          className="cs-card"
          id="key-features"
          aria-labelledby="key-features-heading"
        >
          <div className="cs-section-head">
            <p className="eyebrow">{keyFeaturesSection.eyebrow}</p>
            <h2 className="cs-section-title" id="key-features-heading">
              <Accent text={keyFeaturesSection.title} />
            </h2>
            <p className="cs-section-sub">{keyFeaturesSection.subtitle}</p>
          </div>

          <div className="cs-features-list">
            {keyFeaturesSection.items.map((feature, idx) => (
              <article
                className={`cs-feature-row${idx % 2 === 1 ? " is-reversed" : ""}`}
                key={feature.num}
              >
                <div className="cs-feature-media">
                  <ExpandableImage
                    src={feature.image}
                    alt={feature.alt}
                    title={feature.title}
                    caption={feature.privacyNote ?? feature.description}
                    tag={`Feature ${feature.num}`}
                  />
                  {feature.privacyNote ? (
                    <p className="cs-feature-note">{feature.privacyNote}</p>
                  ) : null}
                </div>

                <div className="cs-feature-copy">
                  <span className="cs-process-num">{feature.num}</span>
                  <h3>{feature.title}</h3>
                  <p className="cs-feature-desc">{feature.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── 4. Project Outcomes ── */}
        <section
          className="cs-card"
          id="outcomes"
          aria-labelledby="outcomes-heading"
        >
          <div className="cs-section-head">
            <p className="eyebrow">{outcomesSection.eyebrow}</p>
            <h2 className="cs-section-title" id="outcomes-heading">
              <Accent text={outcomesSection.title} />
            </h2>
            <p className="cs-section-sub">{outcomesSection.subtitle}</p>
          </div>

          <div className="cs-outcomes-grid">
            {outcomesSection.blocks.map((block, idx) => (
              <article className="cs-outcome-box" key={block.heading}>
                <span
                  className={`cs-pair-label${idx === 1 ? " cs-pair-label-sol" : ""}`}
                >
                  {block.label}
                </span>
                <h3>{block.heading}</h3>
                <p>{block.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ── 5. Project Gallery ── */}
        <section
          className="cs-card"
          id="gallery"
          aria-labelledby="gallery-heading"
        >
          <div className="cs-section-head">
            <p className="eyebrow">{gallerySection.eyebrow}</p>
            <h2 className="cs-section-title" id="gallery-heading">
              <Accent text={gallerySection.title} />
            </h2>
            <p className="cs-section-sub">{gallerySection.subtitle}</p>
          </div>

          <ProjectGallery gallery={gallerySection} />
        </section>

        {/* ── 6. Technology Stack ── */}
        <section
          className="cs-card"
          id="tech-stack"
          aria-labelledby="tech-stack-heading"
        >
          <div className="cs-section-head">
            <p className="eyebrow">{techStackSection.eyebrow}</p>
            <h2 className="cs-section-title" id="tech-stack-heading">
              <Accent text={techStackSection.title} />
            </h2>
            <p className="cs-section-sub">{techStackSection.subtitle}</p>
          </div>

          <ul className="cs-tech-grid">
            {techStackSection.items.map((tech) => {
              const iconPath = tech.iconKey ? techIcons[tech.iconKey] : null;
              return (
                <li className="cs-tech-pill" key={tech.name}>
                  {iconPath ? (
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d={iconPath} />
                    </svg>
                  ) : (
                    <span className="cs-tech-dot" aria-hidden="true" />
                  )}
                  <div>
                    <strong>{tech.name}</strong>
                    <span>{tech.role}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ── Bottom Return Nav & Contextual CTA Card ── */}
        <section className="cs-card cs-cta-card">
          <div className="cs-cta-copy">
            <p className="eyebrow">Have a similar system to build?</p>
            <h2 className="cs-section-title">
              <Accent text="Let's map *your workflow* next." />
            </h2>
            <p className="cs-section-sub">
              Whether it is a multi-role portal, an institutional CMS, or
              replacing spreadsheets with automated software, we reply within 24
              hours with a free 30-minute workflow teardown.
            </p>
          </div>
          <div className="cs-cta-actions">
            <Link href="/contact" className="btn btn-primary">
              Start a workflow brief
              <ArrowRight size={15} weight="bold" aria-hidden="true" />
            </Link>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
            >
              Visit the live {project.shortName}
              <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
            </a>
            <Link href="/work" className="cs-back-link">
              <ArrowLeft size={14} weight="bold" aria-hidden="true" />
              Back to portfolio
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
