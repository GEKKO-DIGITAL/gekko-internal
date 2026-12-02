import Icon from "./icons";

const TAB_ICONS = ["pin", "scan", "bell", "user"];

/**
 * Mobile scene: a field app on a phone with floating notification pieces.
 * Interactive-looking controls are plain spans so nothing here can take focus.
 * @param {{ data: object }} props
 */
export default function MobileScene({ data }) {
  return (
    <div className="sc sc-phone">
      <div className="tilt">
        <div className="phone">
          <div className="phone-screen">
            <div className="phone-status">
              <span>{data.time}</span>
              <span className="phone-island" />
              <span className="phone-signal">
                <i />
                <i />
                <i />
              </span>
            </div>

            <div className="phone-body">
              <div>
                <div className="ph-hi">{data.greeting}</div>
                <div className="ph-sub">{data.sub}</div>
              </div>

              <div className="ph-progress">
                <span style={{ "--p": `${data.progress}%` }} />
              </div>

              <div className="ph-stop">
                <span className="mono-tag">{data.stop.tag}</span>
                <strong>{data.stop.place}</strong>
                <span className="ph-detail">{data.stop.detail}</span>
                <span className="ph-btn">
                  <Icon name="scan" size={15} />
                  {data.stop.action}
                </span>
              </div>

              <ul className="ph-list">
                {data.upcoming.map((stop) => (
                  <li key={stop.tag}>
                    <span className="mono-tag">{stop.tag}</span>
                    <span>{stop.place}</span>
                  </li>
                ))}
              </ul>
            </div>

            <nav className="ph-tabs" aria-hidden="true">
              {data.tabs.map((label, i) => (
                <span key={label} className={i === 0 ? "is-on" : undefined}>
                  <Icon name={TAB_ICONS[i]} size={16} />
                  {label}
                </span>
              ))}
            </nav>
          </div>
        </div>
      </div>

      <div
        className="fl fl-m-note"
        style={{ "--d": 26, "--delay": "0.55s", "--bob": "5.2s" }}
      >
        <div className="fl-card fl-note">
          <span className="fl-ico">
            <Icon name="bell" size={14} />
          </span>
          <div>
            <div className="fl-title fl-title-strong">{data.notice.title}</div>
            <div className="fl-sub">{data.notice.text}</div>
          </div>
        </div>
      </div>

      <div
        className="fl fl-m-proof"
        style={{ "--d": 20, "--delay": "0.65s", "--bob": "6s" }}
      >
        <div className="fl-card fl-chip">
          <Icon name="pen" size={13} />
          {data.proof}
        </div>
      </div>

      <div
        className="fl fl-m-tile"
        style={{ "--d": 34, "--delay": "0.75s", "--bob": "6.6s" }}
      >
        <div className="fl-card fl-tile">
          <Icon name="scan" size={22} />
        </div>
      </div>
    </div>
  );
}
