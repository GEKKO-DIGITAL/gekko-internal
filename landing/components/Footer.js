import Link from "next/link";
import { site } from "@/content/site";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import Icon from "./hero/icons";
import SocialIcon from "./shared/SocialIcon";

export default function Footer() {
  const year = new Date().getFullYear();
  const { footer } = site;

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <Logo />
            <p className="footer-tagline">{site.tagline}</p>
            <a className="footer-mail" href={`mailto:${site.email}`}>
              <Icon name="mail" size={15} />
              {site.email}
            </a>
          </div>

          <nav className="footer-col" aria-label="Footer">
            <span className="footer-title">{footer.navTitle}</span>
            <Link href="/">Home</Link>
            {[...site.nav, site.contactLink].map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>

          <nav className="footer-col" aria-label={footer.profilesTitle}>
            <span className="footer-title">{footer.profilesTitle}</span>
            {site.profiles.map((profile) => (
              <a
                key={profile.href}
                href={profile.href}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-profile"
              >
                <SocialIcon name={profile.icon} size={15} />
                {profile.label}
                <span className="sr-only"> ({footer.newTabHint})</span>
              </a>
            ))}
          </nav>

          <div className="footer-col">
            <span className="footer-title">{footer.contactTitle}</span>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <span className="footer-plain">
              <Icon name="pin" size={14} />
              {site.location}
            </span>
            <span className="footer-theme">
              {footer.themeLabel}
              <ThemeToggle />
            </span>
          </div>
        </div>

        <p className="footer-wordmark" aria-hidden="true">
          {Array.from(footer.wordmark).map((letter, i) => (
            <span key={i} style={{ "--i": i }}>
              {letter}
            </span>
          ))}
        </p>

        <div className="footer-bottom">
          <span>
            © {year} {site.name}
          </span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
