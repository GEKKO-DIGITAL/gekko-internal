import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { portfolio } from "@/content/portfolio";
import Accent from "./shared/Accent";

/**
 * Minimal portfolio showcase section used on `/` (#work) and `/work`.
 * Each card strictly displays the banner image, project name, and short description,
 * with subtle hover interactions and an automatic single-feature / multi-grid layout.
 * @param {{ showHeader?: boolean }} [props]
 */
export default function Work({ showHeader = true } = {}) {
  const { projects } = portfolio;

  return (
    <section className="section" id="work">
      <div className="container">
        {showHeader ? (
          <div className="section-head">
            <p className="eyebrow">{portfolio.eyebrow}</p>
            <h2 className="section-title">
              <Accent text={portfolio.title} />
            </h2>
            <p className="section-sub">{portfolio.subtitle}</p>
          </div>
        ) : null}

        <div
          className="work-list"
          data-count={projects.length === 1 ? "single" : "many"}
        >
          {projects.map((project, index) => (
            <Link
              href={`/work/${project.slug}`}
              className="work-card"
              key={project.slug}
            >
              <div className="work-card-banner">
                <img
                  src={project.coverImage}
                  alt={project.coverAlt}
                  width={project.coverWidth}
                  height={project.coverHeight}
                  loading="lazy"
                  decoding="async"
                />
                <span className="work-card-hover-pill" aria-hidden="true">
                  View case study
                  <ArrowUpRight size={13} weight="bold" />
                </span>
              </div>

              <div className="work-card-body">
                <div className="work-card-meta">
                  <span className="work-card-num">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="work-card-arrow" aria-hidden="true">
                    <ArrowUpRight size={18} weight="bold" />
                  </span>
                </div>

                <h3 className="work-card-title">{project.name}</h3>
                <p className="work-card-lead">{project.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
