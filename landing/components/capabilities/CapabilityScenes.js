import Icon from "../hero/icons";

/** Where each system tile sits (centre y) in the integrations demo. */
const API_SYSTEM_ROWS = [84, 164, 244, 324];
const API_SYSTEM_ICONS = ["user", "chart", "card", "database"];
const API_HUB = [300, 204];

/**
 * Internal systems: a role-based ops board where an order moves through approval.
 * @param {{ data: object }} props
 */
export function OpsScene({ data }) {
  return (
    <div className="cx-frame">
      <div className="cx-frame-bar">
        <strong>{data.app}</strong>
        <span className="cx-chip">
          <Icon name="user" size={12} />
          {data.role}
        </span>
        <span className="cx-chip cx-chip-dim">
          <Icon name="file" size={12} />
          {data.audit}
        </span>
      </div>

      <div className="cx-board">
        {data.cols.map((col, i) => (
          <div className="cx-col" key={col}>
            <div className="cx-col-head">{col}</div>
            {i === 0 ? <div className="cx-card cx-card-ghost" /> : null}
            {i === 0 ? <div className="cx-card">{data.newCard}</div> : null}
            {i === 1 ? <div className="cx-card">{data.reviewCard}</div> : null}
            {i === 2 ? <div className="cx-card">{data.doneCard}</div> : null}
          </div>
        ))}

        <div className="cx-card cx-card-live cx-move">
          <i className="pulse" />
          {data.moving}
        </div>
      </div>

      <div className="cx-toast">
        <Icon name="check" size={13} strokeWidth={2.6} />
        {data.toast}
      </div>
    </div>
  );
}

/**
 * AI and automation: a document flows through extraction and a human check.
 * @param {{ data: object }} props
 */
export function AiScene({ data }) {
  return (
    <>
      <span className="cx-flow-line" />
      <div className="cx-packet">
        <Icon name="file" size={12} />
        {data.packet}
      </div>

      {data.nodes.map((label, i) => (
        <div
          className="cx-node"
          key={label}
          style={{ "--i": i, "--nx": `${70 + i * 140}px` }}
        >
          <Icon name={["file", "cpu", "user", "check"][i]} size={18} />
          <span>{label}</span>
        </div>
      ))}

      <span className="cx-human">
        <Icon name="user" size={12} />
        {data.tag}
      </span>

      <div className="cx-log">
        <div className="cx-log-head">
          <Icon name="terminal" size={13} />
          {data.logTitle}
        </div>
        <ul>
          {data.log.map((line, i) => (
            <li key={line} style={{ "--i": i }}>
              <Icon name="check" size={11} strokeWidth={2.4} />
              {line}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

/**
 * Apps: the same order shown at once on browser, desktop and mobile.
 * @param {{ data: object }} props
 */
export function AppsScene({ data }) {
  return (
    <>
      {data.frames.map((label, i) => (
        <div
          className={`cx-device cx-device-${i}`}
          key={label}
          style={{ "--i": i }}
        >
          <span className="cx-device-label">{label}</span>
          <div className="cx-device-body">
            <span className="cx-device-bar" />
            <span className="cx-line" />
            <span className="cx-line cx-line-short" />
            <div className="cx-row-hl">
              <Icon name="check" size={12} strokeWidth={2.6} />
              <span>{data.row}</span>
            </div>
            <span className="cx-line" />
            <span className="cx-line cx-line-short" />
            <span className="cx-line" />
          </div>
        </div>
      ))}

      <span className="cx-sync-line">
        <i className="cx-sync-dot" />
      </span>
      <div className="cx-sync-title">{data.caption}</div>
      <div className="cx-sync-note">
        <i className="pulse" />
        {data.sync}
      </div>
    </>
  );
}

/**
 * Integrations: four separate systems feed one API layer and one dashboard.
 * @param {{ data: object }} props
 */
export function ApiScene({ data }) {
  return (
    <>
      <svg className="cx-wires" viewBox="0 0 560 440" fill="none">
        {API_SYSTEM_ROWS.map((y) => (
          <line key={y} x1="154" y1={y} x2={API_HUB[0]} y2={API_HUB[1]} />
        ))}
        <line x1={API_HUB[0]} y1={API_HUB[1]} x2="420" y2={API_HUB[1]} />
      </svg>

      {API_SYSTEM_ROWS.map((y, i) => (
        <span
          className="cx-bit"
          key={`in-${y}`}
          style={{
            "--path": `path("M154 ${y} L${API_HUB[0]} ${API_HUB[1]}")`,
            "--d": `${i * 0.5}s`,
          }}
        />
      ))}
      {[0, 1, 2].map((i) => (
        <span
          className="cx-bit cx-bit-out"
          key={`out-${i}`}
          style={{
            "--path": `path("M${API_HUB[0]} ${API_HUB[1]} L420 ${API_HUB[1]}")`,
            "--d": `${0.9 + i * 0.6}s`,
          }}
        />
      ))}

      {data.systems.map((label, i) => (
        <div
          className="cx-system"
          key={label}
          style={{ top: `${API_SYSTEM_ROWS[i] - 24}px` }}
        >
          <Icon name={API_SYSTEM_ICONS[i]} size={16} />
          {label}
        </div>
      ))}

      <div className="cx-api-hub">
        <Icon name="sync" size={20} />
        <span>{data.hub}</span>
      </div>

      <div className="cx-dash">
        <Icon name="layout" size={20} />
        <span>{data.out}</span>
      </div>

      <div className="cx-metric">
        <span className="mono-tag">{data.metric}</span>
        <strong>{data.metricValue}</strong>
      </div>
    </>
  );
}

/**
 * Cloud and DevOps: a delivery pipeline, auto-scaling instances and uptime.
 * @param {{ data: object }} props
 */
export function CloudScene({ data }) {
  return (
    <>
      <span className="cx-stage-line" />
      {data.stages.map((label, i) => (
        <div
          className="cx-stage"
          key={label}
          style={{ "--i": i, "--sx": `${30 + i * 130}px` }}
        >
          <Icon name="check" size={13} strokeWidth={2.6} />
          {label}
        </div>
      ))}

      <div className="cx-panel cx-panel-scale">
        <span className="mono-tag">{data.scaleTitle}</span>
        <strong>{data.scaleValue}</strong>
        <div className="cx-bars">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} style={{ "--i": i }} />
          ))}
        </div>
      </div>

      <div className="cx-panel cx-panel-up">
        <span className="mono-tag">{data.uptimeTitle}</span>
        <strong>{data.uptimeValue}</strong>
        <div className="cx-ticks">
          {Array.from({ length: 30 }, (_, i) => (
            <span key={i} className={i === 17 ? "is-dim" : undefined} />
          ))}
        </div>
      </div>

      <div className="cx-backup">
        <Icon name="lock" size={13} />
        {data.backup}
        <Icon name="check" size={13} strokeWidth={2.6} />
      </div>
    </>
  );
}

/**
 * Hardware and IoT: scanner to edge gateway to cloud, with live telemetry.
 * @param {{ data: object }} props
 */
export function IotScene({ data }) {
  return (
    <>
      <svg className="cx-wires" viewBox="0 0 560 440" fill="none">
        <line x1="150" y1="98" x2="220" y2="98" />
        <line x1="340" y1="98" x2="410" y2="98" />
      </svg>
      {[0, 1].map((i) => (
        <span
          className="cx-bit"
          key={`a-${i}`}
          style={{
            "--path": 'path("M150 98 L220 98")',
            "--d": `${i * 0.7}s`,
            "--t": "1.4s",
          }}
        />
      ))}
      {[0, 1].map((i) => (
        <span
          className="cx-bit"
          key={`b-${i}`}
          style={{
            "--path": 'path("M340 98 L410 98")',
            "--d": `${0.3 + i * 0.7}s`,
            "--t": "1.4s",
          }}
        />
      ))}

      <div className="cx-iot cx-iot-device">
        <span className="cx-scanbeam" />
        <Icon name="scan" size={22} />
        <span>{data.device}</span>
      </div>
      <div className="cx-iot cx-iot-gateway">
        <Icon name="cpu" size={22} />
        <span>{data.gateway}</span>
      </div>
      <div className="cx-iot cx-iot-cloud">
        <Icon name="cloud" size={22} />
        <span>{data.cloud}</span>
      </div>

      <span className="cx-buffer">
        <i className="pulse" />
        {data.buffer}
      </span>

      <div className="cx-chart">
        <div className="cx-chart-head">
          <span className="mono-tag">{data.chartTitle}</span>
          <strong>{data.value}</strong>
        </div>
        <svg viewBox="0 0 460 120" fill="none" preserveAspectRatio="none">
          <line className="cx-threshold" x1="0" y1="22" x2="460" y2="22" />
          <path
            className="cx-trace"
            pathLength="1"
            d="M0 84 C30 70 50 92 90 78 S150 58 190 72 S250 40 290 34 S350 74 390 64 S440 62 460 56"
          />
        </svg>
        <span className="cx-threshold-label mono-tag">{data.threshold}</span>
      </div>
    </>
  );
}
