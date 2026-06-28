import { useMemo } from 'react'

const VW = 1000
const VH = 340
const PADX = 12
const PADT = 16
const PADB = 18

// class reference levels in normalised (0..1) soft-y space
const LOG_MIN = -8.0, LOG_MAX = -3.6
const yNorm = (log) => (log - LOG_MIN) / (LOG_MAX - LOG_MIN)
const LEVELS = [
  { y: yNorm(-6), label: 'C' },
  { y: yNorm(-5), label: 'M' },
  { y: yNorm(-4), label: 'X' },
]

export default function LightCurveChart({ points }) {
  const n = points.length

  const geo = useMemo(() => {
    const W = n > 1 ? n : 2
    const px = (i) => PADX + (i / (W - 1)) * (VW - 2 * PADX)
    const py = (v) => PADT + (1 - v) * (VH - PADT - PADB)

    const line = (key) =>
      points.map((p, i) => `${i === 0 ? 'M' : 'L'}${px(i).toFixed(1)} ${py(p[key]).toFixed(1)}`).join(' ')

    const softLine = line('soft')
    const softArea =
      `M${px(0).toFixed(1)} ${py(0).toFixed(1)} ` +
      points.map((p, i) => `L${px(i).toFixed(1)} ${py(p.soft).toFixed(1)}`).join(' ') +
      ` L${px(n - 1).toFixed(1)} ${py(0).toFixed(1)} Z`

    // locate hard-X precursor peak for shading
    let iMax = 0, vMax = 0
    points.forEach((p, i) => { if (p.hard > vMax) { vMax = p.hard; iMax = i } })
    const showBands = vMax > 0.3 && iMax > n * 0.25
    const precFrom = px(Math.max(0, iMax - 7))
    const precTo = px(Math.min(n - 1, iMax + 6))
    const fcFrom = precTo
    const fcTo = px(n - 1)

    return {
      px, py, softLine, softArea,
      hardLine: line('hard'),
      dsdtLine: line('dsdt'),
      nowX: px(n - 1),
      showBands, precFrom, precTo, fcFrom, fcTo, iMax, vMax,
    }
  }, [points, n])

  return (
    <svg className="chart-svg" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none" role="img" aria-label="Live soft and hard X-ray light curves">
      <defs>
        <linearGradient id="softFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--soft)" stopOpacity="0.34" />
          <stop offset="100%" stopColor="var(--soft)" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* class reference gridlines */}
      {LEVELS.map((l) => {
        const y = (PADT + (1 - l.y) * (VH - PADT - PADB)).toFixed(1)
        return (
          <g key={l.label}>
            <line x1={PADX} x2={VW - PADX} y1={y} y2={y} stroke="var(--grid)" strokeWidth="1" strokeDasharray="2 5" vectorEffect="non-scaling-stroke" />
            <text x={VW - PADX - 2} y={y - 4} textAnchor="end" fontSize="11" fontFamily="var(--font-mono)" fill="var(--faint)">{l.label}</text>
          </g>
        )
      })}

      {/* precursor + forecast shading */}
      {geo.showBands && (
        <>
          <rect x={geo.precFrom} y={PADT} width={Math.max(0, geo.precTo - geo.precFrom)} height={VH - PADT - PADB} fill="var(--hard)" opacity="0.07" />
          <rect x={geo.fcFrom} y={PADT} width={Math.max(0, geo.fcTo - geo.fcFrom)} height={VH - PADT - PADB} fill="var(--soft)" opacity="0.06" />
        </>
      )}

      {/* soft area + lines */}
      <path d={geo.softArea} fill="url(#softFill)" />
      <path d={geo.dsdtLine} fill="none" stroke="var(--soft)" strokeOpacity="0.85" strokeWidth="2" strokeDasharray="7 6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <path d={geo.softLine} fill="none" stroke="var(--soft)" strokeWidth="2.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
      <path d={geo.hardLine} fill="none" stroke="var(--hard)" strokeWidth="2.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />

      {/* NOW marker */}
      <line x1={geo.nowX} x2={geo.nowX} y1={PADT} y2={VH - PADB} stroke="var(--ink)" strokeWidth="1.4" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" opacity="0.55" />
      <g transform={`translate(${Math.min(geo.nowX, VW - 44)}, ${PADT - 2})`}>
        <rect x="-2" y="-2" width="44" height="17" rx="4" fill="var(--ink)" />
        <text className="tag-now" x="20" y="10.5" textAnchor="middle">NOW</text>
      </g>

      {/* precursor annotation */}
      {geo.showBands && (
        <text x={(geo.precFrom + geo.precTo) / 2} y={PADT + 16} textAnchor="middle" fontSize="12" fontWeight="600" fontFamily="var(--font-display)" fill="var(--hard)">
          hard-X precursor
        </text>
      )}
    </svg>
  )
}
