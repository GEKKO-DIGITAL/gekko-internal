import Link from "next/link";
import { site } from "@/content/site";
import Navbar from "./Navbar";
import Footer from "./Footer";
import StructuredData from "./StructuredData";
import Accent from "./shared/Accent";

/**
 * Frame for an inner page: navbar, a header with breadcrumbs, the main
 * heading and a short introduction, then the page's sections and the footer.
 * @param {{ page: keyof typeof site.pages, children: React.ReactNode }} props
 */
export default function PageShell({ page: key, children }) {
  const page = site.pages[key];

  return (
    <>
      <StructuredData page={key} />
      <Navbar />
      <main>
        <header className="page-head" id="top">
          <div className="container">
            <nav className="crumbs" aria-label="Breadcrumb">
              <ol>
                <li>
                  <Link href="/">Home</Link>
                </li>
                <li aria-current="page">{page.crumb}</li>
              </ol>
            </nav>
            <h1 className="page-title">
              <Accent text={page.heading} />
            </h1>
            <p className="page-intro">{page.intro}</p>

            {page.facts ? (
              <dl className="page-facts">
                {page.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>
                      {fact.href ? (
                        <a href={fact.href}>{fact.value}</a>
                      ) : (
                        fact.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </header>

        {children}
      </main>
      <Footer />
    </>
  );
}
