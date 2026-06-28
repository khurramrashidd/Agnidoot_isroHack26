import { classBand } from '../lib/simulator'

export default function VerdictCard({ forecast, state }) {
  if (forecast) {
    const band = classBand(forecast.predClass)
    const tone = band === 'X' || band === 'M' ? 'hot' : band === 'C' ? 'warm' : 'cool'
    return (
      <div className="verdict">
        <div className="verdict-ey">Forecast verdict</div>
        <div className="verdict-class">
          <span className={tone}>{forecast.predClass.replace(/[0-9.]/g, '')}-class</span>{' '}
          <span className="lo">probable</span>
        </div>
        <div className="verdict-meta">
          lead time <b className="warm">~{forecast.leadMin} min</b> · conf <b className="good">{forecast.conf}%</b>
        </div>
        <div className="verdict-driver">driver: HEL1OS impulsive rise + Neupert match</div>
      </div>
    )
  }

  const rising = state === 'RISING'
  return (
    <div className="verdict">
      <div className="verdict-ey">Forecast verdict</div>
      <div className="verdict-class">
        <span className="good">{rising ? 'Building…' : 'All clear'}</span>
      </div>
      <div className="verdict-meta">
        {rising ? 'soft-X rising — watching hard-X precursor' : 'no impulsive precursor detected'}
      </div>
      <div className="verdict-driver">{rising ? 'awaiting readiness threshold' : 'monitoring SoLEXS + HEL1OS · 1 s cadence'}</div>
    </div>
  )
}
