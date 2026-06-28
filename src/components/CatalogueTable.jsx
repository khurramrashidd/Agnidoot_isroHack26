import { memo } from 'react'

function fmtTime(iso) {
  // 2026-06-24T11:36:18Z -> 2026-06-24 · 11:36:18
  return `${iso.slice(0, 10)} · ${iso.slice(11, 19)}`
}

function CatalogueTable({ rows }) {
  return (
    <div className="cat-scroll">
      <table className="cat">
        <thead>
          <tr>
            <th>Time (UTC)</th>
            <th>Class</th>
            <th>Peak SXR</th>
            <th>HXR SNR</th>
            <th>Lead</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan="6" style={{ color: 'var(--muted)', textAlign: 'center', padding: '26px' }}>
                No flares logged yet — the catalogue fills as events are detected.
              </td>
            </tr>
          )}
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="mono">{fmtTime(r.timeUTC)}</td>
              <td><span className={`cls-chip cls-${r.band}`}>{r.cls}</span></td>
              <td className="mono">{Number(r.peakSXR).toExponential(1)}</td>
              <td className="mono">{r.hxrSNR}</td>
              <td>
                {r.leadMin != null
                  ? <span className="lead-pos">+{r.leadMin} min</span>
                  : <span className="lead-na">—</span>}
              </td>
              <td>
                <span className={`stat ${r.status === 'forecast hit' ? 'hit' : 'now'}`}>
                  <span className="dot" /> {r.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default memo(CatalogueTable)
