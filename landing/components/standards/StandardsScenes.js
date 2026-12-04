import Icon from "../hero/icons";

/**
 * STD-01: every project asset is listed as owned by the client.
 * @param {{ data: object }} props
 */
export function OwnScene({ data }) {
  return (
    <>
      <div className="sd-a sd-own-head" style={{ "--d": 0 }}>
        <span className="sd-own-name">
          <Icon name="layout" size={15} />
          {data.project}
        </span>
        <span className="cx-chip">
          <Icon name="key" size={12} />
          {data.owner}
        </span>
      </div>

      <ul className="sd-a sd-own-list" style={{ "--d": 0.2 }}>
        {data.assets.map((asset, i) => (
          <li key={asset.name}>
            <span className="sd-icon">
              <Icon name={asset.icon} size={15} />
            </span>
            <span className="sd-own-text">
              <strong>{asset.name}</strong>
              <span>{asset.sub}</span>
            </span>
            <span
              className="sd-a sd-own-chip"
              style={{ "--d": 0.8 + i * 0.45 }}
            >
              <Icon name="check" size={11} strokeWidth={2.8} />
              {data.chip}
            </span>
          </li>
        ))}
      </ul>

      <div className="sd-own-stats">
        {data.stats.map((stat, i) => (
          <div
            className="sd-a sd-tile"
            key={stat.label}
            style={{ "--d": 3.3 + i * 0.4 }}
          >
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </div>
    </>
  );
}

/**
 * STD-02: an example weekly update with shipped work and a decision to approve.
 * @param {{ data: object }} props
 */
export function WeeklyScene({ data }) {
  return (
    <>
      <div className="sd-weeks">
        {data.weeks.map((week, i) => (
          <span
            className="sd-week"
            key={week}
            style={{ "--d": 0.3 + i * 0.5 }}
            data-done={i < 3}
          >
            {i < 3 ? <Icon name="check" size={12} strokeWidth={2.8} /> : null}
            {week}
          </span>
        ))}
      </div>

      <div className="sd-a sd-update" style={{ "--d": 0.5 }}>
        <div className="sd-update-head">
          <strong>{data.title}</strong>
          <span className="cx-chip">
            <Icon name="play" size={11} />
            {data.demoChip}
          </span>
        </div>

        <span className="mono-tag">{data.shippedTitle}</span>
        <ul>
          {data.shipped.map((item, i) => (
            <li className="sd-a" key={item} style={{ "--d": 1.2 + i * 0.45 }}>
              <Icon name="check" size={13} strokeWidth={2.6} />
              {item}
            </li>
          ))}
        </ul>

        <div className="sd-a sd-build" style={{ "--d": 2.8 }}>
          <Icon name="terminal" size={13} />
          {data.build}
        </div>
      </div>

      <div className="sd-a sd-decision" style={{ "--d": 3.3 }}>
        <div>
          <span className="mono-tag">{data.decisionTitle}</span>
          <p>{data.decision}</p>
        </div>
        <span className="sd-approve">
          <span className="sd-approve-off">{data.approve}</span>
          <span className="sd-approve-on">
            <Icon name="check" size={12} strokeWidth={2.8} />
            {data.approved}
          </span>
        </span>
      </div>
    </>
  );
}

/**
 * STD-03: an architecture sketch and a milestone plan, signed off before building.
 * @param {{ data: object }} props
 */
export function ScopeScene({ data }) {
  return (
    <>
      <div className="sd-scope-card" />

      <div className="sd-a sd-scope-title" style={{ "--d": 0 }}>
        <Icon name="file" size={15} />
        {data.title}
      </div>

      <div className="sd-arch">
        {data.arch.map((label, i) => (
          <div className="sd-arch-item" key={label}>
            <span className="sd-a sd-arch-box" style={{ "--d": 0.3 + i * 0.5 }}>
              <Icon name={["layout", "bolt", "database"][i]} size={15} />
              {label}
            </span>
            {i < data.arch.length - 1 ? (
              <span className="sd-arch-link" style={{ "--d": 0.6 + i * 0.5 }} />
            ) : null}
          </div>
        ))}
      </div>

      <ul className="sd-miles">
        {data.milestones.map((milestone, i) => (
          <li key={milestone.label}>
            <span
              className="sd-a sd-miles-label"
              style={{ "--d": 1.8 + i * 0.4 }}
            >
              {milestone.label}
            </span>
            <span className="sd-miles-lane">
              <span
                className="sd-miles-bar"
                style={{
                  "--d": 2 + i * 0.45,
                  left: `${((milestone.from - 1) / 12) * 100}%`,
                  width: `${(milestone.span / 12) * 100}%`,
                }}
              />
            </span>
          </li>
        ))}
      </ul>

      <div className="sd-agreed">
        {data.agreed.map((item, i) => (
          <span
            className="sd-a sd-ready"
            key={item}
            style={{ "--d": 4.4 + i * 0.5 }}
          >
            <Icon name="check" size={12} strokeWidth={2.6} />
            {item}
          </span>
        ))}
      </div>
    </>
  );
}

/**
 * STD-04: security and scale layers switch on, with an audit trail.
 * @param {{ data: object }} props
 */
export function SecureScene({ data }) {
  return (
    <>
      <ul className="sd-a sd-layers" style={{ "--d": 0 }}>
        {data.layers.map((layer, i) => (
          <li key={layer.name}>
            <span className="sd-icon">
              <Icon name={layer.icon} size={15} />
            </span>
            <span className="sd-own-text">
              <strong>{layer.name}</strong>
              <span>{layer.sub}</span>
            </span>
            <span className="sd-switch" style={{ "--d": 0.7 + i * 0.55 }}>
              <i />
            </span>
          </li>
        ))}
      </ul>

      <div className="sd-a sd-log" style={{ "--d": 2.9 }}>
        <div className="sd-log-head">
          <Icon name="terminal" size={13} />
          {data.logTitle}
        </div>
        <ul>
          {data.log.map((line, i) => (
            <li className="sd-a" key={line} style={{ "--d": 3.4 + i * 0.55 }}>
              <i className="sd-dot" />
              {line}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
