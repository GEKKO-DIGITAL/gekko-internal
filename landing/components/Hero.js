import { site } from "@/content/site";
import HeroShowcase from "./hero/HeroShowcase";

export default function Hero() {
  const { hero, surfacesStrip } = site;

  return (
    <section className="hero" id="top">
      <div className="hero-rings" aria-hidden="true" />
      <div className="container hero-inner">
        <h1 className="hero-title">
          {hero.titleStart}{" "}
          <em>
            {hero.titleAccent}{" "}
            <span className="hero-brand">
              <b>{hero.titleBrand[0]}</b>
              {hero.titleBrand[1]}
            </span>{" "}
            {hero.titleEnd}
          </em>
        </h1>

        <p className="hero-sub">{hero.subtitle}</p>

        <div className="hero-actions">
          <a href="#contact" className="btn btn-primary">
            {hero.primaryCta}
            <span aria-hidden="true">→</span>
          </a>
          <a href="#capabilities" className="btn btn-ghost">
            {hero.secondaryCta}
          </a>
        </div>

        <HeroShowcase />
      </div>

      <div className="container">
        <div className="stack">
          <span className="stack-label">{surfacesStrip.label}</span>
          <ul className="stack-list">
            {surfacesStrip.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
