import Icon from "./icons";

const RAIL_ICONS = ["layout", "pin", "box", "cpu"];

/**
 * Desktop scene: a native dispatch console window with a live board,
 * a sync log, and floating command palette / device pieces.
 * @param {{ data: object }} props
 */
export default function DesktopScene({ data }) {
  return (
    <div className="sc sc-wide">
      <div className="tilt">
        <div className="win win-desk">
          <div className="win-title">
            <span className="win-appicon">
              <Icon name="truck" size={11} strokeWidth={2} />
            </span>
            <span className="win-name">{data.title}</span>
            <span className="win-ctrls">
              <span>
                <Icon name="minus" size={12} />
              </span>
              <span>
                <Icon name="square" size={12} />
              </span>
              <span>
                <Icon name="x" size={12} />
              </span>
            </span>
          </div>

          <div className="desk">
            <nav className="desk-rail" aria-hidden="true">
              {RAIL_ICONS.map((icon, i) => (
                <span key={icon} className={i === 0 ? "is-on" : undefined}>
                  <Icon name={icon} size={16} />
                </span>
              ))}
            </nav>

            <div className="desk-main">
              <div className="desk-head">
                <h3>{data.heading}</h3>
                <span className="desk-live">
                  <i className="pulse" />
                  {data.live}
                </span>
              </div>

              <div className="desk-table">
                <div className="desk-row desk-row-head">
                  {data.columns.map((col) => (
                    <span key={col}>{col}</span>
                  ))}
                </div>
                {data.rows.map((row, i) => (
                  <div
                    className="desk-row desk-row-body"
                    key={row.id}
                    style={{ "--i": i }}
                  >
                    <span className="mono-tag">{row.id}</span>
                    <span>{row.dest}</span>
                    <span className={`stat stat-${row.state}`}>
                      {row.state === "live" ? <i className="pulse" /> : null}
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <aside className="desk-console">
              <div className="desk-console-head">
                <Icon name="terminal" size={13} />
                {data.consoleTitle}
              </div>
              <ul>
                {data.consoleLines.map((line, i) => (
                  <li key={line} style={{ "--i": i }}>
                    <Icon name="check" size={11} strokeWidth={2.4} />
                    {line}
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </div>

      <div
        className="fl fl-d-palette"
        style={{ "--d": 22, "--delay": "0.55s", "--bob": "5.8s" }}
      >
        <div className="fl-card fl-palette">
          <Icon name="search" size={14} />
          <span className="fl-palette-text">{data.palette.text}</span>
          <span className="kbd">{data.palette.key}</span>
        </div>
      </div>

      <div
        className="fl fl-d-device"
        style={{ "--d": 30, "--delay": "0.65s", "--bob": "5s" }}
      >
        <div className="fl-card fl-chip">
          <Icon name="scan" size={14} />
          <span>
            {data.device.label}
            <span className="fl-chip-sub"> · {data.device.status}</span>
          </span>
        </div>
      </div>

      <div
        className="fl fl-d-tile"
        style={{ "--d": 36, "--delay": "0.75s", "--bob": "6.4s" }}
      >
        <div className="fl-card fl-tile">
          <Icon name="sync" size={22} />
        </div>
      </div>
    </div>
  );
}
