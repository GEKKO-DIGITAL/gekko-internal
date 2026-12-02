import { site } from "@/content/site";
import LogoMark from "./LogoMark";

/**
 * Brand lockup: icon + wordmark ("Qbit" bold, "Kernels" regular).
 * @param {{ play?: boolean }} props `play` runs the mark's short replay animation.
 */
export default function Logo({ play = false }) {
  return (
    <a href="#top" className="logo qk-lockup" aria-label={`${site.name} home`}>
      <LogoMark variant="compact" play={play} />
      <span className="qk-word" aria-hidden="true">
        <b>Qbit</b>
        <span>Kernels</span>
      </span>
    </a>
  );
}
