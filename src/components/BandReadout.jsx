import { fluxToClass } from '../lib/simulator'

export default function BandReadout({ softFlux, hardY, dsdtY }) {
  const cls = fluxToClass(softFlux)
  const hardPct = Math.round(hardY * 100)
  // Neupert match = how closely observed hard tracks d/dt(soft)
  const match = Math.round(100 * (1 - Math.min(1, Math.abs(hardY - dsdtY) / 0.5)))

  return (
    <div className="bands">
      <div className="band">
        <span className="lab"><i style={{ background: 'var(--soft)' }} /> SoLEXS soft-X</span>
        <span className="val">{cls}</span>
        <span className="unit">{softFlux.toExponential(1)} W/m²</span>
      </div>
      <div className="band">
        <span className="lab"><i style={{ background: 'var(--hard)' }} /> HEL1OS hard-X</span>
        <span className="val">{hardPct}<span className="unit"> /100</span></span>
        <span className="unit">non-thermal index</span>
      </div>
      <div className="neupert">
        <span className="t">Neupert match · hard-X ≈ d/dt(soft-X)</span>
        <span className="v">{match}%</span>
      </div>
    </div>
  )
}
