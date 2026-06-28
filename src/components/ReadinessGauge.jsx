function band(v) {
  if (v >= 80) return { label: 'SEVERE', cls: 'hot', color: 'var(--hard)' }
  if (v >= 60) return { label: 'HIGH', cls: 'hot', color: 'var(--hard-2)' }
  if (v >= 40) return { label: 'ELEVATED', cls: 'warm', color: 'var(--soft)' }
  if (v >= 20) return { label: 'GUARDED', cls: 'cool', color: 'var(--cyan)' }
  return { label: 'QUIET', cls: 'good', color: 'var(--teal)' }
}

export default function ReadinessGauge({ value = 0 }) {
  const v = Math.max(0, Math.min(100, value))
  const b = band(v)

  // semicircle from 180° to 0°
  const cx = 90, cy = 86, r = 70
  const a0 = Math.PI // 180°
  const a1 = Math.PI - (v / 100) * Math.PI
  const pt = (a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy - r * Math.sin(a)).toFixed(1)}`
  const track = `M ${pt(a0)} A ${r} ${r} 0 0 1 ${pt(0)}`
  const large = 0
  const arc = `M ${pt(a0)} A ${r} ${r} 0 ${large} 1 ${pt(a1)}`

  return (
    <div className="gauge-wrap">
      <svg className="gauge-svg" viewBox="0 0 180 104" aria-label={`Flare readiness ${Math.round(v)} of 100`}>
        <defs>
          <linearGradient id="gauge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--teal)" />
            <stop offset="45%" stopColor="var(--soft)" />
            <stop offset="100%" stopColor="var(--hard)" />
          </linearGradient>
        </defs>
        <path d={track} fill="none" stroke="var(--panel-inset)" strokeWidth="13" strokeLinecap="round" />
        <path
          d={arc}
          fill="none"
          stroke="url(#gauge)"
          strokeWidth="13"
          strokeLinecap="round"
          style={{ transition: 'all 0.35s cubic-bezier(.3,.7,.3,1)' }}
        />
      </svg>
      <div style={{ textAlign: 'left' }}>
        <div className="eyebrow">Flare readiness</div>
        <div className="gauge-num" style={{ color: b.color }}>{Math.round(v)}</div>
        <div className="gauge-label" style={{ color: b.color }}>{b.label}</div>
      </div>
    </div>
  )
}
