"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import LogoMark from "./LogoMark";

/**
 * Brand lockup: icon + wordmark ("Qbit" bold, "Kernels" regular). On the home
 * page it scrolls back to the top; on other pages it links home.
 * @param {{ play?: boolean }} props `play` runs the mark's short replay animation.
 */
export default function Logo({ play = false }) {
  const onHome = usePathname() === "/";
  const content = (
    <>
      <LogoMark variant="compact" play={play} />
      <span className="qk-word" aria-hidden="true">
        <b>Qbit</b>
        <span>Kernels</span>
      </span>
    </>
  );
  const label = `${site.name} home`;

  return onHome ? (
    <a href="#top" className="logo qk-lockup" aria-label={label}>
      {content}
    </a>
  ) : (
    <Link href="/" className="logo qk-lockup" aria-label={label}>
      {content}
    </Link>
  );
}
