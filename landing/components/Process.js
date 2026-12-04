import { site } from "@/content/site";
import Accent from "./shared/Accent";
import ProcessJourney from "./process/ProcessJourney";

export default function Process() {
  const { process } = site;

  return (
    <section className="section section-alt" id="process">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">{process.eyebrow}</p>
          <h2 className="section-title">
            <Accent text={process.title} />
          </h2>
          <p className="section-sub">{process.subtitle}</p>
        </div>

        <ProcessJourney />
      </div>
    </section>
  );
}
