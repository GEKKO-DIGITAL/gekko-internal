// The QbitKernels mark doubles as the letter "Q": a ring holding a 3 x 3 grid of
// qubit-like dots and a teal core, with an amber tail crossing the ring. Two dot sets are drawn so the same mark
// can be shown at large size ("full") and small size ("compact", heavier dots).

/** [x, y, order, distance from centre] for the seven outer dots. */
const DOTS = [
  [76, 76, 0, 2],
  [100, 76, 1, 1],
  [124, 76, 2, 2],
  [76, 100, 1, 1],
  [124, 100, 3, 1],
  [76, 124, 2, 2],
  [100, 124, 3, 1],
  // No dot in the bottom-right corner: the Q's tail sits there.
];

const SIZES = {
  full: { corner: 4.5, edge: 7, core: 11.5 },
  compact: { corner: 6, edge: 8.5, core: 13 },
};

function Dots({ set }) {
  const size = SIZES[set];
  return (
    <g className={`qk-dots qk-dots-${set}`}>
      {DOTS.map(([x, y, order, k]) => (
        <circle
          key={`${x}-${y}`}
          className="qk-dot"
          cx={x}
          cy={y}
          r={k === 2 ? size.corner : size.edge}
          style={{ "--o": order, "--k": k }}
        />
      ))}
      <circle
        className="qk-core"
        cx="100"
        cy="100"
        r={size.core}
        style={{ "--o": 5, "--k": 0 }}
      />
    </g>
  );
}

/**
 * Brand mark. Ring and dots follow the current text colour.
 * @param {{ variant?: "full" | "compact" | "morph", play?: boolean, className?: string }} props
 * `morph` starts as the full mark and can switch to the compact one (see brand.css).
 */
export default function LogoMark({
  variant = "compact",
  play = false,
  className = "",
}) {
  return (
    <svg
      className={`qk-mark ${className}`.trim()}
      data-variant={variant}
      data-play={play ? "true" : "false"}
      viewBox="20 20 168 168"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle
        className="qk-ring"
        cx="100"
        cy="100"
        r="72"
        pathLength="1"
        transform="rotate(-90 100 100)"
      />
      <Dots set="full" />
      <Dots set="compact" />
      <circle className="qk-pulse" cx="100" cy="100" r="12" />
      <path className="qk-handle" d="M134 134 L178 178" pathLength="1" />
    </svg>
  );
}
