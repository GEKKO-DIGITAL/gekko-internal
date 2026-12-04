import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "../content/site";

// The picture shown when the site link is shared (Slack, LinkedIn, X,
// WhatsApp). Built once at build time. Next.js also uses it for the X card.
// It uses the font bundled with next/og (Geist, regular weight only).
export const alt = `${site.name}: turn analog workflows into automated systems`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TEAL = "#3FD6C2";
const AMBER = "#F0A93B";
const INK = "#F0EEE8";

export default async function Image() {
  const icon = await readFile(join(process.cwd(), "app/icon.svg"), "utf8");
  const iconSrc = `data:image/svg+xml;base64,${Buffer.from(icon).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background:
            "radial-gradient(circle at 85% 15%, rgba(63,214,194,0.22), transparent 45%), #050607",
          color: INK,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={iconSrc} width={72} height={72} />
          <div style={{ display: "flex", fontSize: 40, letterSpacing: -1 }}>
            <span>Qbit</span>
            <span>Kernels</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 76, letterSpacing: -2 }}>
            Stop doing it by hand.
          </div>
          <div
            style={{
              fontSize: 76,
              letterSpacing: -2,
              color: TEAL,
            }}
          >
            Let software do it.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 26,
            color: "rgba(240,238,232,0.72)",
          }}
        >
          <span>Web · Mobile · AI · Cloud · Connected devices</span>
          <span style={{ color: AMBER }}>qbitkernels.com</span>
        </div>
      </div>
    ),
    size,
  );
}
