// ============================================================
//  AGNIDOOT flare simulation engine
//  -------------------------------------------------
//  A lightweight, physics-INSPIRED simulator (NOT live telemetry)
//  used to demonstrate the AGNIDOOT concept for BAH 2026.
//
//  Key idea it illustrates — the Neupert effect:
//    HEL1OS hard X-ray  ≈  d/dt ( SoLEXS soft X-ray )
//  so the hard-X (non-thermal) burst rises and peaks a few
//  minutes BEFORE the soft-X (thermal) peak, giving advance
//  warning. The "readiness" score is driven by the hard-X
//  precursor, so it leads the flare peak.
// ============================================================

const BASE = 8e-8 // quiet-Sun soft X-ray background (~A-class), W/m^2
const LOG_MIN = -8.0 // chart y-axis bottom (A-class)
const LOG_MAX = -3.6 // chart y-axis top (>X-class)
const HARD_REF = 3.0e-6 // d/dt scale that maps to hard_y ≈ 0.8 for a strong flare
const WINDOW = 150 // points kept on screen

const CLASS_BASE = { A: 1e-8, B: 1e-7, C: 1e-6, M: 1e-5, X: 1e-4 }

export function fluxToClass(flux) {
  let band = 'A', base = CLASS_BASE.A
  if (flux >= 1e-4) { band = 'X'; base = 1e-4 }
  else if (flux >= 1e-5) { band = 'M'; base = 1e-5 }
  else if (flux >= 1e-6) { band = 'C'; base = 1e-6 }
  else if (flux >= 1e-7) { band = 'B'; base = 1e-7 }
  else { band = 'A'; base = 1e-8 }
  const mant = Math.max(1, Math.min(9.9, flux / base))
  return `${band}${mant.toFixed(1)}`
}

export function classBand(cls) {
  return (cls || 'A')[0]
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const yFromFlux = (flux) =>
  clamp((Math.log10(Math.max(flux, 1e-9)) - LOG_MIN) / (LOG_MAX - LOG_MIN), 0, 1)

// weighted random flare class for a lively but realistic demo
function pickFlare() {
  const r = Math.random()
  let band
  if (r < 0.10) band = 'X'
  else if (r < 0.45) band = 'M'
  else if (r < 0.85) band = 'C'
  else band = 'B'
  const base = CLASS_BASE[band]
  const peakFlux = base * (1.3 + Math.random() * 8)
  const rise = 3 + Math.random() * 6 // minutes to peak
  const decay = 8 + Math.random() * 16 // decay constant (min)
  // analytic max of (1-e^{-x/rise})·e^{-x/decay}, sampled numerically
  let fmax = 0
  for (let x = 0; x < (rise + decay) * 2; x += 0.25) {
    const f = (1 - Math.exp(-x / rise)) * Math.exp(-x / decay)
    if (f > fmax) fmax = f
  }
  return { peakFlux, rise, decay, fmax: fmax || 1 }
}

export class FlareEngine {
  constructor() {
    this.dt = 0.3 // simulated minutes per tick
    this.t = 0
    this.points = [] // { soft, hard, dsdt }  (all normalised 0..1)
    this.prevSoft = BASE
    this.emaDsdt = 0
    this.readiness = 6
    this.env = 0 // precursor envelope (decaying max of hard-X) → drives readiness
    this.sensitivity = 0.5 // 0 = max lead-time, 1 = min false-alarm
    this.state = 'QUIET' // QUIET | RISING | PEAK | DECAY
    this.event = null
    this.forecast = null
    this.lastClock = Date.now()
    this.onFlare = null
    this._quietGap = 8
    // pre-fill the window so the chart isn't empty on first paint
    for (let i = 0; i < WINDOW; i++) this._step(true)
  }

  setSensitivity(v) { this.sensitivity = clamp(v, 0, 1) }

  triggerFlare() {
    if (this.state === 'QUIET' && this._quietGap <= 0) this._spawn(true)
    else this._pendingStrong = true
  }

  _spawn(strong = false) {
    let f
    if (strong) {
      // a clear, dramatic M/X event with a slightly slower rise for visibility
      const band = Math.random() < 0.5 ? 'X' : 'M'
      const base = band === 'X' ? 1e-4 : 1e-5
      const peakFlux = base * (2.5 + Math.random() * 5)
      const rise = 5 + Math.random() * 3
      const decay = 16 + Math.random() * 12
      let fmax = 0
      for (let x = 0; x < (rise + decay) * 2; x += 0.25) {
        const v = (1 - Math.exp(-x / rise)) * Math.exp(-x / decay)
        if (v > fmax) fmax = v
      }
      f = { peakFlux, rise, decay, fmax: fmax || 1 }
    } else {
      f = pickFlare()
    }
    this.event = {
      ...f,
      t0: this.t,
      maxFlux: BASE,
      maxHardY: 0,
      logged: false,
    }
    this.state = 'RISING'
    this.forecast = null
    this._pending = false
    this._pendingStrong = false
  }

  _softFlux() {
    // gentle baseline wander + active flare contribution
    const wander = BASE * (0.85 + 0.18 * Math.sin(this.t * 0.07) + 0.05 * Math.random())
    let flux = wander
    if (this.event) {
      const x = this.t - this.event.t0
      if (x >= 0) {
        const f =
          ((1 - Math.exp(-x / this.event.rise)) * Math.exp(-x / this.event.decay)) /
          this.event.fmax
        flux += this.event.peakFlux * f
      }
    }
    return flux
  }

  _step(prefill = false) {
    this.t += this.dt
    if (this._quietGap > 0) this._quietGap -= 1

    // random spontaneous flare while quiet
    if (this.state === 'QUIET' && this._quietGap <= 0) {
      if (this._pendingStrong) this._spawn(true)
      else if (this._pending || Math.random() < 0.004) this._spawn(false)
    }

    const soft = this._softFlux()
    // derivative (flux per minute) → Neupert source for hard X-ray
    const dsdt = (soft - this.prevSoft) / this.dt
    this.prevSoft = soft
    this.emaDsdt = this.emaDsdt * 0.6 + dsdt * 0.4

    const dsdtPos = Math.max(0, this.emaDsdt)
    const dsdt_y = clamp(dsdtPos / HARD_REF, 0, 1)
    // observed hard-X = derivative + impulsive non-thermal noise
    const noise = dsdt_y > 0.05 ? (Math.random() - 0.45) * 0.10 : (Math.random() - 0.5) * 0.012
    const hard_y = clamp(dsdt_y + noise + 0.012, 0, 1)
    const soft_y = yFromFlux(soft)

    this.points.push({ soft: soft_y, hard: hard_y, dsdt: dsdt_y })
    if (this.points.length > WINDOW) this.points.shift()

    if (prefill) return

    // ---- readiness: a leaky "energy reservoir" charged by the hard-X precursor ----
    // env holds the recent peak of the hard-X (non-thermal) signal and decays slowly,
    // so the brief impulsive spike sustains readiness through the soft-X peak → clean lead.
    this.env = Math.max(hard_y, this.env * 0.93)
    const target = clamp(100 * (0.05 + 1.18 * this.env), 4, 100)
    const k = target > this.readiness ? 0.30 : 0.06 // charges fast, relaxes slow
    this.readiness += (target - this.readiness) * k

    // ---- event lifecycle ----
    if (this.event) {
      if (soft > this.event.maxFlux) { this.event.maxFlux = soft; this.event.maxT = this.t }
      if (hard_y > this.event.maxHardY) this.event.maxHardY = hard_y

      // issue a forecast once readiness crosses the sensitivity threshold while rising
      const thr = 26 + 46 * this.sensitivity
      if (this.state === 'RISING' && !this.forecast && this.readiness >= thr && this.emaDsdt > 0) {
        const leadAtIssue = clamp(Math.round(this.event.rise - (this.t - this.event.t0) + 1), 2, 12)
        const predFlux = this.event.peakFlux * (0.7 + Math.random() * 0.5)
        const conf = clamp(Math.round(62 + (this.readiness - thr) * 0.7 + Math.random() * 4), 60, 96)
        this.forecast = {
          predClass: fluxToClass(predFlux),
          leadMin: leadAtIssue,
          conf,
          issuedAt: this.t,
        }
      }

      // detect the soft-X peak passing
      const past = this.t - this.event.t0
      if (
        this.state === 'RISING' &&
        past > Math.max(this.event.rise * 0.8, 1.5) &&
        soft < this.event.maxFlux * 0.965 &&
        this.event.maxFlux > BASE * 1.6
      ) {
        this.state = 'DECAY'
        this._logEvent()
      }

      // event ends → back to quiet
      if (this.state === 'DECAY' && soft < BASE * 1.18) {
        this.event = null
        this.forecast = null
        this.state = 'QUIET'
        this._quietGap = 8 + Math.floor(Math.random() * 10)
        this.readiness = Math.min(this.readiness, 14)
        this.env = 0
      }
    }

    // alert state for the status pill
    let alert = 'ARMED'
    if (this.forecast) alert = 'ALERT'
    else if (this.state === 'RISING' && this.readiness > 24) alert = 'WATCH'
    this.alert = alert
  }

  _logEvent() {
    if (!this.event || this.event.logged || !this.onFlare) return
    this.event.logged = true
    const cls = fluxToClass(this.event.maxFlux)
    const hxrSNR = +(5 + 30 * this.event.maxHardY + Math.random() * 4).toFixed(1)
    const hit = Boolean(this.forecast)
    const now = new Date()
    const entry = {
      id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
      ts: now.getTime(),
      timeUTC: now.toISOString(),
      cls,
      band: classBand(cls),
      peakSXR: this.event.maxFlux,
      hxrSNR,
      leadMin: hit ? this.forecast.leadMin : null,
      status: hit ? 'forecast hit' : 'nowcast only',
    }
    this.onFlare(entry)
    // early-warning window fulfilled at the peak — resolve the alert
    this.forecast = null
  }

  tick() {
    this._step(false)
    return this.snapshot()
  }

  snapshot() {
    return {
      points: this.points.slice(),
      readiness: this.readiness,
      sensitivity: this.sensitivity,
      state: this.state,
      alert: this.alert || 'ARMED',
      forecast: this.forecast,
      softFlux: this.prevSoft,
      hardY: this.points.length ? this.points[this.points.length - 1].hard : 0,
      dsdtY: this.points.length ? this.points[this.points.length - 1].dsdt : 0,
    }
  }
}

export { WINDOW, fluxToClass as _fluxToClass }
