import { useCallback, useEffect, useRef, useState } from 'react'
import { useTheme } from './hooks/useTheme'
import { useFlareEngine } from './hooks/useFlareEngine'
import { isFirebaseConfigured } from './firebase/config'
import { watchAuth, signInGoogle, signOutUser } from './firebase/auth'
import { loadCatalogue, addFlare } from './firebase/store'
import { fluxToClass, classBand } from './lib/simulator'

import TopBar from './components/TopBar'
import HelpModal from './components/HelpModal'
import LightCurveChart from './components/LightCurveChart'
import ReadinessGauge from './components/ReadinessGauge'
import VerdictCard from './components/VerdictCard'
import SensitivitySlider from './components/SensitivitySlider'
import BandReadout from './components/BandReadout'
import CatalogueTable from './components/CatalogueTable'
import Footer from './components/Footer'
import { BoltIcon } from './components/icons'

// a few plausible historical events so the catalogue isn't empty on first load
function makeSeeds() {
  const now = Date.now()
  const base = [
    { mins: 14, flux: 2.4e-5, snr: 19.4, lead: 6, hit: true },
    { mins: 158, flux: 7.1e-6, snr: 11.2, lead: 3, hit: true },
    { mins: 304, flux: 1.0e-4, snr: 31.7, lead: 7, hit: true },
    { mins: 760, flux: 2.0e-6, snr: 6.0, lead: null, hit: false },
  ]
  return base.map((b, i) => {
    const ts = now - b.mins * 60000
    const cls = fluxToClass(b.flux)
    return {
      id: `seed-${i}`,
      ts,
      timeUTC: new Date(ts).toISOString(),
      cls,
      band: classBand(cls),
      peakSXR: b.flux,
      hxrSNR: b.snr,
      leadMin: b.lead,
      status: b.hit ? 'forecast hit' : 'nowcast only',
    }
  })
}

function mergeRows(rows) {
  const seen = new Set()
  const out = []
  for (const r of rows) {
    if (seen.has(r.id)) continue
    seen.add(r.id)
    out.push(r)
  }
  out.sort((a, b) => b.ts - a.ts)
  return out.slice(0, 40)
}

export default function App() {
  const { theme, toggle } = useTheme()
  const [user, setUser] = useState(null)
  const [catalogue, setCatalogue] = useState(() => makeSeeds())
  const [toasts, setToasts] = useState([])
  const [helpOpen, setHelpOpen] = useState(false)

  const userRef = useRef(null)
  useEffect(() => { userRef.current = user }, [user])

  const pushToast = useCallback((msg) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, msg }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400)
  }, [])

  // --- auth ---
  useEffect(() => {
    const unsub = watchAuth(async (u) => {
      setUser(u)
      if (u) {
        const cloud = await loadCatalogue(u.uid)
        setCatalogue((prev) => mergeRows([...cloud, ...prev]))
        pushToast(`Signed in — catalogue synced to your account`)
      }
    })
    return () => unsub && unsub()
  }, [pushToast])

  // --- load local cache on first mount ---
  useEffect(() => {
    let alive = true
    loadCatalogue(null).then((local) => {
      if (alive && local.length) setCatalogue((prev) => mergeRows([...local, ...prev]))
    })
    return () => { alive = false }
  }, [])

  // --- engine flare callback ---
  const onFlare = useCallback((entry) => {
    setCatalogue((prev) => mergeRows([entry, ...prev]))
    addFlare(userRef.current?.uid, entry)
    const verb = entry.status === 'forecast hit' ? 'forecast' : 'nowcast'
    pushToast(`${entry.cls} flare logged (${verb})`)
  }, [pushToast])

  const { snap, setSensitivity, trigger } = useFlareEngine(onFlare)

  const handleSignIn = useCallback(async () => {
    if (!isFirebaseConfigured) {
      pushToast('Running in demo mode — add Firebase keys to enable Google sign-in')
      return
    }
    try {
      await signInGoogle()
    } catch (e) {
      if (e?.code === 'auth/popup-closed-by-user') return
      pushToast('Sign-in failed — check Firebase setup')
    }
  }, [pushToast])

  const handleSignOut = useCallback(async () => {
    await signOutUser()
    setUser(null)
    pushToast('Signed out')
  }, [pushToast])

  return (
    <div className="app">
      <TopBar
        theme={theme}
        onToggleTheme={toggle}
        alert={snap.alert}
        user={user}
        configured={isFirebaseConfigured}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onHelp={() => setHelpOpen(true)}
      />

      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />

      <div className="shell">
        <div className="console">
          {/* HERO — light curves */}
          <section className="card hero">
            <div className="card-head">
              <h2 className="card-title">Live X-ray light curves · Neupert precursor match</h2>
              <div className="legend">
                <span className="legend-item"><span className="legend-swatch" style={{ borderColor: 'var(--soft)' }} /> SoLEXS soft</span>
                <span className="legend-item"><span className="legend-swatch" style={{ borderColor: 'var(--hard)' }} /> HEL1OS hard</span>
                <span className="legend-item"><span className="legend-swatch dash" style={{ borderColor: 'var(--soft)' }} /> d/dt(SXR)</span>
              </div>
            </div>
            <div className="chart-wrap">
              <LightCurveChart points={snap.points} />
            </div>
            <div className="chart-foot">
              <span>t − 30 min</span>
              <span>now</span>
            </div>
          </section>

          {/* RAIL */}
          <aside className="rail">
            <section className="card gauge-card">
              <div className="card-pad">
                <ReadinessGauge value={snap.readiness} />
                <div style={{ height: 14 }} />
                <VerdictCard forecast={snap.forecast} state={snap.state} />
              </div>
            </section>

            <section className="card">
              <div className="card-pad">
                <div className="eyebrow" style={{ marginBottom: 10 }}>Band readout</div>
                <BandReadout softFlux={snap.softFlux} hardY={snap.hardY} dsdtY={snap.dsdtY} />
              </div>
            </section>

            <section className="card">
              <div className="card-pad">
                <div className="eyebrow" style={{ marginBottom: 12 }}>Alert sensitivity · Pareto</div>
                <SensitivitySlider value={snap.sensitivity} onChange={setSensitivity} />
                <button className="btn btn-accent" style={{ marginTop: 16, width: '100%', justifyContent: 'center' }} onClick={trigger}>
                  <BoltIcon /> Inject demo flare
                </button>
              </div>
            </section>
          </aside>

          {/* CATALOGUE */}
          <section className="card catalogue">
            <div className="card-head">
              <h2 className="card-title">Master flare catalogue · auto-generated (nowcast)</h2>
              <span className="eyebrow">{catalogue.length} events</span>
            </div>
            <CatalogueTable rows={catalogue} />
          </section>
        </div>
      </div>

      <Footer configured={isFirebaseConfigured} user={user} />

      <div className="toast-wrap">
        {toasts.map((t) => (
          <div key={t.id} className="toast">{t.msg}</div>
        ))}
      </div>
    </div>
  )
}
