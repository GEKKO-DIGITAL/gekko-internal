import Icon from "../hero/icons";

/** Left edge (design px) of each step in the workflow map. */
const MAP_NODE_X = [22, 130, 238, 346, 454];

/**
 * Phase 1: an observed paper workflow is mapped and its leaks are flagged.
 * @param {{ data: object }} props
 */
export function MapScene({ data }) {
  return (
    <>
      <div className="pj-a pj-observer" style={{ "--d": 0 }}>
        <i className="pulse" />
        <Icon name="user" size={13} />
        {data.observer}
      </div>

      {data.flow.map((label, i) => (
        <div
          className="pj-a pj-node"
          key={label}
          style={{ "--d": 0.4 + i * 0.4, "--x": `${MAP_NODE_X[i]}px` }}
        >
          <Icon name={data.flowIcons[i]} size={17} />
          <span>{label}</span>
        </div>
      ))}

      {MAP_NODE_X.slice(0, -1).map((x, i) => (
        <span
          className="pj-link"
          key={x}
          style={{ "--d": 0.7 + i * 0.4, "--x": `${x + 84}px` }}
        />
      ))}

      {data.leaks.map((leak, i) => (
        <div
          className="pj-a pj-leak"
          key={leak.text}
          style={{
            "--d": 2.5 + i * 0.5,
            "--x": `${MAP_NODE_X[leak.at] - 8}px`,
          }}
        >
          <i />
          {leak.text}
        </div>
      ))}

      <div className="pj-a pj-blueprint" style={{ "--d": 4.3 }}>
        <div className="pj-blueprint-main">
          <span className="mono-tag">{data.blueprint}</span>
          <ul>
            {data.findings.map((line, i) => (
              <li className="pj-a" key={line} style={{ "--d": 4.7 + i * 0.4 }}>
                <Icon name="check" size={12} strokeWidth={2.5} />
                {line}
              </li>
            ))}
          </ul>
        </div>
        <div className="pj-stat">
          <strong>{data.statValue}</strong>
          <span>{data.statLabel}</span>
        </div>
      </div>

      <span className="pj-a pj-ready" style={{ "--d": 6.2 }}>
        <Icon name="check" size={12} strokeWidth={2.6} />
        {data.ready}
      </span>
    </>
  );
}

/**
 * Phase 2: a wireframe becomes a clickable prototype after operator feedback.
 * @param {{ data: object }} props
 */
export function PrototypeScene({ data }) {
  return (
    <>
      <div className="pj-proto">
        <div className="pj-wire">
          <span className="pj-wire-head" />
          {data.rows.map((row, i) => (
            <div className="pj-wire-row" key={row.id} style={{ "--i": i }}>
              <span className="pj-wire-label">{data.wireLabels[i]}</span>
              <span className="pj-wire-line" />
              <span className="pj-wire-line pj-wire-line-short" />
            </div>
          ))}
          <div className="pj-wire-btn" />
        </div>

        <div className="pj-hifi">
          <div className="pj-hifi-head">
            <strong>{data.title}</strong>
            <span className="cx-chip">
              <Icon name="truck" size={12} />
              {data.rows.length}
            </span>
          </div>
          {data.rows.map((row, i) => (
            <div className="pj-hifi-row" key={row.id} style={{ "--i": i }}>
              <span className="pj-hifi-id">{row.id}</span>
              <span className="pj-hifi-dest">{row.dest}</span>
              <span className="pj-hifi-status">{row.status}</span>
            </div>
          ))}
          <div className="pj-hifi-btn">
            <Icon name="scan" size={14} />
            {data.button}
          </div>
        </div>

        <span className="pj-ripple" />
        <svg
          className="pj-cursor"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M5 3l14 8-6 1.8L10.5 19z"
            fill="currentColor"
            stroke="var(--surface)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="pj-feedback">
        <span className="mono-tag pj-a" style={{ "--d": 0 }}>
          {data.feedbackTitle}
        </span>
        <div className="pj-a pj-bubble" style={{ "--d": 1.2 }}>
          <span className="pj-bubble-who">
            <Icon name="user" size={11} />
            {data.askRole}
          </span>
          {data.asks}
        </div>
        <div className="pj-a pj-bubble pj-bubble-reply" style={{ "--d": 3.6 }}>
          <Icon name="check" size={12} strokeWidth={2.5} />
          {data.reply}
        </div>
      </div>

      <span className="pj-a pj-ready pj-ready-proto" style={{ "--d": 5.2 }}>
        <Icon name="check" size={12} strokeWidth={2.6} />
        {data.scope}
      </span>
    </>
  );
}

/**
 * Phase 3: working increments go live week after week, with tests on every release.
 * @param {{ data: object }} props
 */
export function BuildScene({ data }) {
  return (
    <>
      <div className="pj-weeks">
        {data.weeks.map((week, i) => (
          <span className="pj-week" key={week} style={{ "--d": 0.5 + i * 1.5 }}>
            {week}
          </span>
        ))}
      </div>

      <div className="pj-a pj-modules" style={{ "--d": 0.2 }}>
        <div className="pj-modules-head">
          <strong>{data.modulesTitle}</strong>
        </div>
        <ul>
          {data.modules.map((module, i) => (
            <li key={module.name}>
              <span className="pj-module-icon">
                <Icon name={module.icon} size={15} />
              </span>
              <span className="pj-module-name">{module.name}</span>
              <span className="pj-status" style={{ "--d": 1 + i * 1.5 }}>
                <span className="pj-status-q">{data.queued}</span>
                <span className="pj-status-l">
                  <i className="pulse" />
                  {data.live}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pj-a pj-pipe" style={{ "--d": 0.5 }}>
        <div className="pj-pipe-head">
          <span>
            <Icon name="terminal" size={13} />
            {data.pipeline}
          </span>
          <span className="cx-chip">
            <Icon name="sync" size={11} />
            {data.demoNote}
          </span>
        </div>
        <ul>
          {data.lines.map((line, i) => (
            <li className="pj-a" key={line} style={{ "--d": 3.2 + i * 0.9 }}>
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
 * Phase 4: launch with onboarding and monitoring, then a backlog of what comes next.
 * @param {{ data: object }} props
 */
export function RolloutScene({ data }) {
  return (
    <>
      <div className="pj-a pj-launch" style={{ "--d": 0 }}>
        <span className="pj-launch-app">
          <Icon name="layout" size={15} />
          {data.app}
        </span>
        <span className="pj-launch-state">
          <span className="pj-launch-off">v1.0</span>
          <span className="pj-launch-on" style={{ "--d": 1.4 }}>
            <i className="pulse" />
            {data.liveLabel}
          </span>
        </span>
        <span className="pj-switch" style={{ "--d": 1.2 }}>
          <i />
        </span>
      </div>

      <div className="pj-a pj-card pj-checklist" style={{ "--d": 0.5 }}>
        <span className="mono-tag">{data.checklistTitle}</span>
        <ul>
          {data.checklist.map((item, i) => (
            <li key={item} style={{ "--d": 1.8 + i * 0.6 }}>
              <span className="pj-box">
                <Icon name="check" size={11} strokeWidth={3} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="pj-a pj-card pj-monitor" style={{ "--d": 0.7 }}>
        <span className="mono-tag">{data.monitorTitle}</span>
        <svg viewBox="0 0 220 80" className="pj-chart" aria-hidden="true">
          <path className="pj-chart-grid" d="M0 20H220M0 40H220M0 60H220" />
          <path
            className="pj-chart-line"
            pathLength="1"
            d="M0 58 L22 52 L44 56 L66 44 L88 48 L110 34 L132 38 L154 26 L176 30 L198 18 L220 20"
          />
        </svg>
        <div className="pj-a pj-monitor-stat" style={{ "--d": 3 }}>
          <strong>{data.statValue}</strong>
          <span>{data.statLabel}</span>
        </div>
      </div>

      <div className="pj-next">
        <span className="mono-tag pj-a" style={{ "--d": 4.6 }}>
          {data.nextTitle}
        </span>
        <div>
          {data.next.map((item, i) => (
            <span
              className="pj-a cx-chip"
              key={item}
              style={{ "--d": 4.9 + i * 0.35 }}
            >
              <Icon name="bolt" size={11} />
              {item}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
