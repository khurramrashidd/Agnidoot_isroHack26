import { useEffect } from 'react'

function NeupertDiagram() {
  // Simple inline SVG showing hard-X peaks before soft-X
  const W = 340, H = 110
  const pts = Array.from({ length: 60 }, (_, i) => i / 59)

  const softY = (t) => {
    if (t < 0.28) return 0.92
    const rise = Math.min(1, (t - 0.28) / 0.32)
    const decay = t > 0.60 ? Math.exp(-(t - 0.60) / 0.22) : 1
    return 0.92 - 0.76 * rise * decay
  }
  const hardY = (t) => {
    if (t < 0.24) return 0.92
    const peak = Math.exp(-(Math.pow((t - 0.36) / 0.08, 2)))
    return 0.92 - 0.68 * peak
  }

  const pad = 14
  const px = (t) => pad + t * (W - 2 * pad)
  const py = (v) => v * H

  const soft = pts.map((t, i) => `${i === 0 ? 'M' : 'L'}${px(t).toFixed(1)} ${py(softY(t)).toFixed(1)}`).join(' ')
  const hard = pts.map((t, i) => `${i === 0 ? 'M' : 'L'}${px(t).toFixed(1)} ${py(hardY(t)).toFixed(1)}`).join(' ')

  const hardPeakX = px(0.36).toFixed(1)
  const softPeakX = px(0.60).toFixed(1)
  const leadW = (px(0.60) - px(0.36)).toFixed(1)
  const midY = 22

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: 340, display: 'block' }} aria-label="Neupert effect diagram">
      <defs>
        <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--soft)" stopOpacity="0.25" />
          <stop offset="100%" stopColor="var(--soft)" stopOpacity="0.01" />
        </linearGradient>
      </defs>
      {/* grid */}
      <line x1={pad} x2={W - pad} y1={H * 0.92} y2={H * 0.92} stroke="var(--border)" strokeWidth="1" />
      {/* soft area */}
      <path d={`${soft} L${px(1).toFixed(1)} ${py(0.92).toFixed(1)} L${px(0).toFixed(1)} ${py(0.92).toFixed(1)} Z`} fill="url(#hg)" />
      <path d={soft} fill="none" stroke="var(--soft)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      <path d={hard} fill="none" stroke="var(--hard)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {/* peak markers */}
      <line x1={hardPeakX} x2={hardPeakX} y1={midY} y2={H * 0.92} stroke="var(--hard)" strokeWidth="1.4" strokeDasharray="3 3" />
      <line x1={softPeakX} x2={softPeakX} y1={midY} y2={H * 0.92} stroke="var(--soft)" strokeWidth="1.4" strokeDasharray="3 3" />
      {/* lead bracket */}
      <line x1={hardPeakX} x2={softPeakX} y1={midY} y2={midY} stroke="var(--teal)" strokeWidth="2" />
      <line x1={hardPeakX} x2={hardPeakX} y1={midY - 5} y2={midY + 5} stroke="var(--teal)" strokeWidth="2" />
      <line x1={softPeakX} x2={softPeakX} y1={midY - 5} y2={midY + 5} stroke="var(--teal)" strokeWidth="2" />
      <rect x={(px(0.36) + px(0.60)) / 2 - 26} y={midY - 10} width={52} height={16} rx={8} fill="var(--teal)" />
      <text x={(px(0.36) + px(0.60)) / 2} y={midY + 3} textAnchor="middle" fontSize={9.5} fontWeight="700" fontFamily="var(--font-mono)" fill="#fff">lead time</text>
      {/* labels */}
      <text x={hardPeakX} y={H - 2} textAnchor="middle" fontSize={9} fontFamily="var(--font-mono)" fill="var(--hard)">HXR peak</text>
      <text x={softPeakX} y={H - 2} textAnchor="middle" fontSize={9} fontFamily="var(--font-mono)" fill="var(--soft)">SXR peak</text>
    </svg>
  )
}

const sections = [
  {
    icon: '📡',
    title: 'Live X-ray light curves (top-left)',
    color: 'var(--soft)',
    points: [
      { swatch: 'var(--soft)', label: 'Amber line — SoLEXS soft X-ray', text: 'Thermal emission from the solar corona. Rises slowly after a flare starts. This is what conventional systems watch.' },
      { swatch: 'var(--hard)', label: 'Red line — HEL1OS hard X-ray', text: 'Non-thermal emission from accelerated electrons. Spikes sharply BEFORE the soft X-ray peak — this is the precursor AGNIDOOT exploits.' },
      { swatch: 'var(--soft)', dash: true, label: 'Dashed — d/dt(SXR)', text: 'Time-derivative of the soft X-ray. The Neupert effect says this should closely match the hard X-ray — confirming the two instruments are seeing the same event.' },
    ],
    extra: (
      <div style={{ marginTop: 12 }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 6, fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Neupert effect — why hard-X fires first</div>
        <NeupertDiagram />
      </div>
    ),
  },
  {
    icon: '⚡',
    title: 'Flare readiness gauge (top-right)',
    color: 'var(--hard)',
    points: [
      { label: '0–19 · QUIET', text: 'Sun is calm. Soft and hard X-ray both at background levels.' },
      { label: '20–39 · GUARDED', text: 'Slight hard-X rise detected. Monitoring intensifies.' },
      { label: '40–59 · ELEVATED', text: 'Hard-X precursor climbing. Forecast may issue soon.' },
      { label: '60–79 · HIGH', text: 'Strong impulsive hard-X. Forecast issued — check the verdict card.' },
      { label: '80–100 · SEVERE', text: 'Hard-X at peak. Major flare in progress — alert already sent minutes ago.' },
    ],
  },
  {
    icon: '🔮',
    title: 'Forecast verdict (right panel)',
    color: 'var(--cyan)',
    points: [
      { label: 'All clear', text: 'No precursor detected. Everything is quiet.' },
      { label: 'Building…', text: 'Soft X-ray is rising but hard-X has not yet confirmed — watching.' },
      { label: 'C / M / X-class probable', text: 'Forecast issued. Shows the predicted class, estimated lead time (how many minutes before the peak), and confidence %.' },
      { label: 'driver: HEL1OS impulsive rise + Neupert match', text: 'Confirms the alert is based on the hard-X precursor, not just the soft-X rise.' },
    ],
  },
  {
    icon: '📊',
    title: 'Band readout (right panel)',
    color: 'var(--violet)',
    points: [
      { label: 'SoLEXS soft-X', text: 'Current flux in GOES classes (A → B → C → M → X). Each step is 10× stronger.' },
      { label: 'HEL1OS hard-X', text: 'Non-thermal index 0–100. Above ~30 is a meaningful precursor.' },
      { label: 'Neupert match %', text: 'How closely hard-X tracks d/dt(soft-X). Above 80% confirms both instruments see the same event — strong evidence of a real flare, not noise.' },
    ],
  },
  {
    icon: '🎚️',
    title: 'Alert sensitivity slider (right panel)',
    color: 'var(--teal)',
    points: [
      { label: '◀ Left (max lead-time)', text: 'Fires earlier — you get more warning minutes but some false alarms. Best for protecting satellites and power grids where early action matters.' },
      { label: '▶ Right (min false-alarm)', text: 'Only alerts on very strong events — fewer false alarms but shorter lead time. Best for mission-critical ops that cannot act on uncertainty.' },
    ],
  },
  {
    icon: '📋',
    title: 'Master flare catalogue (bottom)',
    color: 'var(--soft)',
    points: [
      { label: 'forecast hit', text: 'AGNIDOOT issued an alert BEFORE the soft-X peak — this is the Neupert early-warning working.' },
      { label: 'nowcast only', text: 'Event was detected at or after the peak — no precursor was strong enough to cross the threshold (common for weak C/B flares).' },
      { label: 'Lead column', text: '+N min = how many minutes before the peak the alert fired. This is the core value proposition.' },
    ],
  },
  {
    icon: '🔴',
    title: 'Status pill (top bar)',
    color: 'var(--hard)',
    points: [
      { label: '● ARMED', text: 'Console running normally. Sun is quiet.' },
      { label: '● WATCH', text: 'Hard-X starting to rise. A flare may be developing.' },
      { label: '● ALERT', text: 'Forecast issued. A significant flare is in progress and you were warned before the peak.' },
    ],
  },
]

export default function HelpModal({ open, onClose }) {
  // close on Escape
  useEffect(() => {
    if (!open) return
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  // lock body scroll
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <div className="hm-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="How AGNIDOOT works">
      <div className="hm-box" onClick={(e) => e.stopPropagation()}>
        {/* header */}
        <div className="hm-head">
          <div>
            <div className="hm-title">How AGNIDOOT works</div>
            <div className="hm-sub">A plain-language guide to every panel on the dashboard</div>
          </div>
          <button className="hm-close" onClick={onClose} aria-label="Close help">✕</button>
        </div>

        {/* body */}
        <div className="hm-body">
          {/* hero explainer */}
          <div className="hm-hero">
            <div className="hm-hero-icon">🔆</div>
            <div>
              <div className="hm-hero-title">The core idea — the Neupert Effect</div>
              <p className="hm-p">
                When a solar flare happens, two things occur almost simultaneously but at different speeds.
                First, high-energy electrons crash into the solar atmosphere and emit <strong style={{ color: 'var(--hard)' }}>hard X-rays</strong> — this
                is the HEL1OS channel on Aditya-L1. Shortly after, the plasma heats up and emits <strong style={{ color: 'var(--soft)' }}>soft X-rays</strong> — the SoLEXS channel.
              </p>
              <p className="hm-p">
                The hard X-ray burst always comes <strong>several minutes before</strong> the soft X-ray peak.
                AGNIDOOT watches the hard X-ray as a <em>precursor</em> and fires an alert before the dangerous soft-X peak arrives —
                giving operators lead time to protect satellites, power grids, and astronauts.
              </p>
            </div>
          </div>

          {/* sections */}
          {sections.map((s) => (
            <div key={s.title} className="hm-section">
              <div className="hm-sec-head" style={{ borderColor: s.color }}>
                <span className="hm-sec-icon">{s.icon}</span>
                <span className="hm-sec-title">{s.title}</span>
              </div>
              <div className="hm-sec-body">
                {s.points.map((pt) => (
                  <div key={pt.label} className="hm-point">
                    <div className="hm-point-head">
                      {pt.swatch && (
                        <span className="hm-swatch" style={{
                          background: pt.dash ? 'transparent' : pt.swatch,
                          border: pt.dash ? `2px dashed ${pt.swatch}` : 'none',
                        }} />
                      )}
                      <span className="hm-point-label" style={{ color: s.color }}>{pt.label}</span>
                    </div>
                    <p className="hm-point-text">{pt.text}</p>
                  </div>
                ))}
                {s.extra}
              </div>
            </div>
          ))}

          {/* footer note */}
          <div className="hm-note">
            ◆ This is a <strong>simulation prototype</strong> for ISRO BAH 2026 (PS-15). The data stream is physics-inspired, not live spacecraft telemetry. In the real system, SoLEXS and HEL1OS data would be ingested from ISSDC/PRADAN at 1-second cadence.
          </div>
        </div>
      </div>
    </div>
  )
}
