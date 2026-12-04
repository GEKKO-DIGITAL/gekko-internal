import Icon from "../hero/icons";

/** Centers (design px, canvas 560 x 440) of the tool tiles once connected. */
const TOOL_AFTER = [
  [280, 70],
  [423, 174],
  [368, 341],
  [192, 341],
  [137, 174],
];

/** Centers of the tool tiles while scattered, plus their tilt in degrees. */
const TOOL_BEFORE = [
  [118, 96, -7],
  [418, 78, 5],
  [452, 262, -4],
  [108, 318, 6],
  [300, 386, -3],
];

const BUBBLES = [
  { x: 28, y: 36, r: -4 },
  { x: 262, y: 92, r: 3 },
  { x: 54, y: 198, r: 2 },
  { x: 276, y: 264, r: -3 },
];

const HUB = [280, 220];

/**
 * Chapter 1: a paper purchase order is scanned and becomes structured data.
 * @param {{ data: object }} props
 */
export function PaperScene({ data }) {
  return (
    <>
      <div className="sx-paper-wrap">
        <div className="sx-paper">
          <div className="sx-paper-head">
            <span>{data.title}</span>
            <span className="mono-tag">{data.ref}</span>
          </div>
          <ul className="sx-ink">
            {data.lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <span className="sx-paper-sign" />
        </div>
        <span className="sx-beam" />
      </div>

      <div className="sx-extract">
        <div className="sx-extract-head">
          <span className="sx-extract-title">
            <Icon name="cpu" size={13} />
            {data.cardTitle}
          </span>
          <span className="mono-tag">{data.confidence}</span>
        </div>
        <ul>
          {data.fields.map((field, i) => (
            <li key={field.k} style={{ "--i": i }}>
              <span className="sx-field-k">{field.k}</span>
              <span className="sx-field-v">{field.v}</span>
              <Icon name="check" size={12} strokeWidth={2.6} />
            </li>
          ))}
        </ul>
        <div className="sx-synced">
          <i className="pulse" />
          {data.synced}
        </div>
      </div>
    </>
  );
}

/**
 * Chapter 2: scattered chat messages become a routed approval pipeline.
 * @param {{ data: object }} props
 */
export function ChatScene({ data }) {
  return (
    <>
      {data.messages.map((text, i) => (
        <div
          className="sx-bubble"
          key={text}
          style={{
            "--x": `${BUBBLES[i].x}px`,
            "--y": `${BUBBLES[i].y}px`,
            "--r": `${BUBBLES[i].r}deg`,
            "--i": i,
          }}
        >
          <span className="sx-bubble-avatar" />
          {text}
        </div>
      ))}

      <div className="sx-pipe">
        <span className="sx-pipe-line" />
        {data.steps.map((label, i) => (
          <div className="sx-pipe-node" key={label} style={{ "--i": i }}>
            <span className="sx-pipe-dot">
              <Icon name="check" size={14} strokeWidth={2.6} />
            </span>
            <span className="sx-pipe-label">{label}</span>
          </div>
        ))}
      </div>

      <div className="sx-audit">
        <div className="sx-audit-head">
          <Icon name="file" size={13} />
          {data.auditTitle}
        </div>
        <ul>
          {data.audit.map((row, i) => (
            <li key={row} style={{ "--i": i }}>
              <i className="sx-audit-dot" />
              {row}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

/**
 * Chapter 3: five disconnected tools snap onto one unified hub.
 * @param {{ data: object }} props
 */
export function ToolsScene({ data }) {
  return (
    <>
      <svg className="sx-links" viewBox="0 0 560 440" fill="none">
        {TOOL_AFTER.map(([x, y], i) => (
          <line
            key={data.tools[i]}
            x1={HUB[0]}
            y1={HUB[1]}
            x2={x}
            y2={y}
            pathLength="1"
            style={{ "--i": i }}
          />
        ))}
      </svg>

      <div className="sx-hub">
        <Icon name="sync" size={22} />
        <span>{data.hub}</span>
      </div>

      {data.tools.map((label, i) => (
        <div
          className="sx-tool"
          key={label}
          style={{
            "--bx": `${TOOL_BEFORE[i][0]}px`,
            "--by": `${TOOL_BEFORE[i][1]}px`,
            "--br": `${TOOL_BEFORE[i][2]}deg`,
            "--ax": `${TOOL_AFTER[i][0]}px`,
            "--ay": `${TOOL_AFTER[i][1]}px`,
            "--i": i,
          }}
        >
          {label}
        </div>
      ))}

      <div className="sx-live">
        <i className="pulse" />
        {data.live}
      </div>
    </>
  );
}

/**
 * Chapter 4: a wall of hires collapses to the same small team at 10x volume.
 * @param {{ data: object }} props
 */
export function ScaleScene({ data }) {
  return (
    <>
      <div className="sx-vol">
        <span className="mono-tag">{data.title}</span>
        <strong>{data.volume}</strong>
      </div>
      <span className="sx-mult">
        <Icon name="bolt" size={13} />
        {data.multiplier}
      </span>

      <ul className="sx-people">
        {Array.from({ length: 40 }, (_, i) => (
          <li
            key={i}
            className={i < 4 ? "is-core" : undefined}
            style={{ "--i": i }}
          >
            <Icon name="user" size={13} />
          </li>
        ))}
      </ul>

      <div className="sx-load">
        <div className="sx-load-head">
          <span className="mono-tag">{data.loadLabel}</span>
          <strong>{data.loadValue}</strong>
        </div>
        <span className="sx-load-track">
          <span className="sx-load-fill" />
        </span>
      </div>

      <div className="sx-readout">
        <div className="sx-readout-a">
          <span className="mono-tag">{data.manualLabel}</span>
          <strong>{data.manualValue}</strong>
        </div>
        <div className="sx-readout-b">
          <span className="mono-tag">{data.autoLabel}</span>
          <strong>{data.autoValue}</strong>
        </div>
      </div>
    </>
  );
}
