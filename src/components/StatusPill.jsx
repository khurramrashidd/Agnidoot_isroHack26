export default function StatusPill({ state = 'ARMED' }) {
  const map = {
    ARMED: { cls: 'armed', label: 'ARMED' },
    WATCH: { cls: 'watch', label: 'WATCH' },
    ALERT: { cls: 'alert', label: 'ALERT' },
  }
  const m = map[state] || map.ARMED
  return (
    <span className={`pill ${m.cls}`} title={`Console status: ${m.label}`}>
      <span className="dot" />
      {m.label}
    </span>
  )
}
