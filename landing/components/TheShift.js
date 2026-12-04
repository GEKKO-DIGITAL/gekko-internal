import { site } from "@/content/site";
import Accent from "./shared/Accent";
import ShiftStory from "./shift/ShiftStory";

export default function TheShift() {
  const { shift } = site;

  return (
    <section className="section section-alt" id="transform">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">{shift.eyebrow}</p>
          <h2 className="section-title">
            <Accent text={shift.title} />
          </h2>
          <p className="section-sub">{shift.subtitle}</p>
        </div>

        <ShiftStory />
      </div>
    </section>
  );
}
