import { site } from "@/content/site";
import Accent from "./shared/Accent";
import Icon from "./hero/icons";
import StandardsExplorer from "./standards/StandardsExplorer";

export default function Why() {
  const { why } = site;

  return (
    <section className="section" id="standards">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">{why.eyebrow}</p>
          <h2 className="section-title">
            <Accent text={why.title} />
          </h2>
          <p className="section-sub">{why.subtitle}</p>
        </div>

        <div className="sd-principles">
          {why.pillars.map((item) => (
            <article className="sd-principle" key={item.title}>
              <span className="sd-principle-icon">
                <Icon name={item.icon} size={18} />
              </span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>

        <StandardsExplorer />
      </div>
    </section>
  );
}
