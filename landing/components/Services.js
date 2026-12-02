import { site } from "@/content/site";
import Accent from "./shared/Accent";
import CapabilityExplorer from "./capabilities/CapabilityExplorer";

export default function Services() {
  const { capabilities } = site;

  return (
    <section className="section" id="capabilities">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">{capabilities.eyebrow}</p>
          <h2 className="section-title">
            <Accent text={capabilities.title} />
          </h2>
          <p className="section-sub">{capabilities.subtitle}</p>
        </div>

        <CapabilityExplorer />
      </div>
    </section>
  );
}
