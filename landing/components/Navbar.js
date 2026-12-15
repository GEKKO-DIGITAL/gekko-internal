"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  EnvelopeSimple,
  List,
  X,
} from "@phosphor-icons/react/dist/ssr";
import { site } from "@/content/site";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import SocialIcon from "./shared/SocialIcon";
import { scrollToElement } from "./SmoothScroll";

// The navbar mark replays its animation this often, and for this long.
const REPLAY_EVERY_MS = 9000;
const REPLAY_FOR_MS = 1600;

// A section counts as "current" once its top passes this share of the viewport.
const ACTIVE_LINE = 0.38;

const pad = (n) => String(n + 1).padStart(2, "0");

const { contactLink } = site;

/**
 * Floating glass navbar: brand lockup, numbered section links with a sliding
 * highlight that follows the current section, a scroll-progress line, and a
 * full-width drawer on phones.
 */
export default function Navbar() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [play, setPlay] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [hoverId, setHoverId] = useState(null);
  const [pill, setPill] = useState({ x: 0, w: 0 });

  const progressRef = useRef(null);
  const linksRef = useRef(null);
  const linkRefs = useRef({});

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return undefined;

    let stop;
    const tick = () => {
      // Not while the tab is hidden, and not while the intro is still running.
      if (document.hidden || document.documentElement.dataset.intro === "play")
        return;
      setPlay(true);
      stop = setTimeout(() => setPlay(false), REPLAY_FOR_MS);
    };
    const id = setInterval(tick, REPLAY_EVERY_MS);
    return () => {
      clearInterval(id);
      clearTimeout(stop);
    };
  }, []);

  // Scroll state: glass strength, progress line, and the current section.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 12);

      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressRef.current?.style.setProperty("--p", progress.toFixed(4));

      // Off the home page the current item is simply the page you are on (including sub-pages like /work/mrsl).
      if (!onHome) {
        const page = site.nav.find(
          (item) =>
            pathname === item.href || pathname.startsWith(`${item.href}/`),
        );
        const current = page ? page.href : null;
        setActiveId((prev) => (prev === current ? prev : current));
        return;
      }

      let current = null;
      for (const item of site.nav) {
        const el = document.querySelector(item.section);
        if (
          el &&
          el.getBoundingClientRect().top <= window.innerHeight * ACTIVE_LINE
        ) {
          current = item.href;
        }
      }
      // Past the last section (contact + footer) nothing in the menu is current.
      const contact = document.querySelector(contactLink.section);
      if (
        contact &&
        contact.getBoundingClientRect().top <= window.innerHeight * ACTIVE_LINE
      ) {
        current = null;
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [onHome, pathname]);

  // Menu items are real pages. On the home page a plain click scrolls to the
  // matching section instead; new-tab clicks still open the page.
  const goTo = useCallback(
    (event, item) => {
      setMenuOpen(false);
      if (!onHome || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const el = document.querySelector(item.section);
      if (!el) return;
      event.preventDefault();
      scrollToElement(el);
      history.replaceState(null, "", item.section);
    },
    [onHome],
  );

  // Slide the highlight under the hovered link, or else the current one.
  const targetId = hoverId ?? activeId;
  const measure = useCallback(() => {
    const el = targetId ? linkRefs.current[targetId] : null;
    if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
  }, [targetId]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  // Escape closes the phone menu.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="nav" data-scrolled={scrolled ? "true" : "false"}>
      <div className="container nav-shell">
        <div className="nav-inner">
          <Logo play={play} />

          <nav
            className="nav-links"
            aria-label="Primary"
            ref={linksRef}
            onPointerLeave={() => setHoverId(null)}
          >
            <span
              className="nav-pill"
              aria-hidden="true"
              data-on={targetId ? "true" : "false"}
              data-hover={hoverId && hoverId !== activeId ? "true" : "false"}
              style={{ "--px": `${pill.x}px`, "--pw": `${pill.w}px` }}
            />
            {site.nav.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(event) => goTo(event, item)}
                ref={(el) => {
                  linkRefs.current[item.href] = el;
                }}
                data-active={activeId === item.href ? "true" : "false"}
                aria-current={
                  activeId === item.href
                    ? onHome
                      ? "location"
                      : "page"
                    : undefined
                }
                onPointerEnter={() => setHoverId(item.href)}
                onFocus={() => setHoverId(item.href)}
                onBlur={() => setHoverId(null)}
              >
                <span className="nav-num">{pad(index)}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="nav-actions">
            <ThemeToggle />
            <Link
              href={contactLink.href}
              onClick={(event) => goTo(event, contactLink)}
              className="btn btn-primary btn-sm nav-cta nav-cta-desktop"
            >
              Automate a workflow
              <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="menu-toggle"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? (
                <X size={19} weight="bold" aria-hidden="true" />
              ) : (
                <List size={19} weight="bold" aria-hidden="true" />
              )}
            </button>
          </div>

          <span className="nav-progress" ref={progressRef} aria-hidden="true" />
        </div>

        {menuOpen && (
          <div className="mobile-drawer">
            <div className="mobile-drawer-inner">
              {site.nav.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  data-active={activeId === item.href ? "true" : "false"}
                  aria-current={
                    activeId === item.href
                      ? onHome
                        ? "location"
                        : "page"
                      : undefined
                  }
                  style={{ "--i": index }}
                  onClick={(event) => goTo(event, item)}
                >
                  <span className="nav-num">{pad(index)}</span>
                  <span className="drawer-label">{item.label}</span>
                  <ArrowRight size={16} weight="bold" aria-hidden="true" />
                </Link>
              ))}
              <Link
                href={contactLink.href}
                className="btn btn-primary drawer-cta"
                style={{ "--i": site.nav.length }}
                onClick={(event) => goTo(event, contactLink)}
              >
                Automate a workflow
                <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
              </Link>
              <a
                href={`mailto:${site.email}`}
                className="drawer-mail"
                style={{ "--i": site.nav.length + 1 }}
              >
                <EnvelopeSimple size={15} weight="duotone" aria-hidden="true" />
                {site.email}
              </a>
              <div
                className="drawer-social"
                style={{ "--i": site.nav.length + 2 }}
              >
                {site.profiles.map((profile) => (
                  <a
                    key={profile.href}
                    href={profile.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${profile.label} (${site.footer.newTabHint})`}
                  >
                    <SocialIcon name={profile.icon} size={18} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
