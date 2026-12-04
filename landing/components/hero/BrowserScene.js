import Icon from "./icons";

const NAV_ICONS = ["layout", "file", "box", "bolt", "chart"];

/**
 * Browser scene: a web operations dashboard in a browser window,
 * with floating pieces that break out of the interface.
 * @param {{ data: object }} props
 */
export default function BrowserScene({ data }) {
  return (
    <div className="sc sc-wide">
      <div className="tilt">
        <div className="win">
          <div className="win-bar">
            <span className="win-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="win-url">
              <Icon name="lock" size={11} />
              {data.url}
            </span>
            <span className="win-bar-end" />
          </div>

          <div className="app">
            <aside className="app-side">
              <div className="app-brand">
                <span className="app-logo" />
                Brightline
              </div>
              <ul className="app-nav">
                {data.nav.map((label, i) => (
                  <li key={label} className={i === 0 ? "is-on" : undefined}>
                    <Icon name={NAV_ICONS[i]} size={14} />
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
            </aside>

            <div className="app-main">
              <div className="app-head">
                <div>
                  <div className="app-hi">{data.greeting}</div>
                  <div className="app-sub">{data.sub}</div>
                </div>
                <div className="app-tools">
                  <Icon name="search" size={14} />
                  <Icon name="bell" size={14} />
                  <span className="app-avatar" />
                </div>
              </div>

              <div className="app-cols">
                <div className="app-col">
                  <div className="app-kpis">
                    {data.kpis.map((kpi) => (
                      <div className="app-card app-kpi" key={kpi.label}>
                        <span className="app-kpi-label">{kpi.label}</span>
                        <strong>{kpi.value}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="app-card app-chart">
                    <div className="app-card-head">
                      <span>{data.chartTitle}</span>
                      <span className="app-select">{data.chartFilter}</span>
                    </div>
                    <div className="bars">
                      {data.bars.map(([total, auto], i) => (
                        <div className="bar" key={i} style={{ "--i": i }}>
                          <span
                            className="bar-total"
                            style={{ height: `${total}%` }}
                          />
                          <span
                            className="bar-auto"
                            style={{ height: `${auto}%` }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="app-col">
                  <div className="app-slot" />
                  <div className="app-card app-steps">
                    <div className="app-card-head">
                      <span>{data.stepsTitle}</span>
                      <span className="mono-tag">{data.stepsGroup}</span>
                    </div>
                    <ul className="steps-list">
                      {data.steps.map((step) => (
                        <li
                          key={step.text}
                          className={step.done ? "is-done" : "is-pending"}
                        >
                          <span className="step-dot">
                            {step.done ? (
                              <Icon name="check" size={10} strokeWidth={2.6} />
                            ) : null}
                          </span>
                          {step.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        className="fl fl-b-orders"
        style={{ "--d": 26, "--delay": "0.5s", "--bob": "5.4s" }}
      >
        <div className="fl-card fl-note">
          <span className="fl-ico">
            <Icon name="file" size={14} />
          </span>
          <div>
            <div className="fl-title">{data.floatCard.label}</div>
            <div className="fl-value">{data.floatCard.value}</div>
          </div>
        </div>
      </div>

      <div
        className="fl fl-b-tile"
        style={{ "--d": 34, "--delay": "0.6s", "--bob": "6.2s" }}
      >
        <div className="fl-card fl-tile">
          <Icon name="bolt" size={22} />
        </div>
      </div>

      <div
        className="fl fl-b-chip"
        style={{ "--d": 18, "--delay": "0.75s", "--bob": "4.8s" }}
      >
        <div className="fl-card fl-chip">
          <Icon name="check" size={13} strokeWidth={2.4} />
          Auto-routed · {data.stepsGroup}
        </div>
      </div>
    </div>
  );
}
