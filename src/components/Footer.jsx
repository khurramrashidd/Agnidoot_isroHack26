export default function Footer({ configured, user }) {
  const synced = configured && user
  return (
    <footer className="foot">
      <span className="demo-badge" title="This is a physics-based simulation for the BAH 2026 idea submission, not live spacecraft telemetry.">
        ◆ DEMO · simulated Aditya-L1 stream
      </span>
      <span>SoLEXS (1–22 keV) + HEL1OS (10–150 keV)</span>
      <span className="sep">·</span>
      <span>cadence 1 s · offline-capable</span>
      <span className="topbar-spacer" />
      <span className={`sync-chip ${synced ? '' : 'local'}`}>
        <span className="dot" />
        {synced ? `cloud sync · ${user.email || 'signed in'}` : 'local storage'}
      </span>
    </footer>
  )
}
