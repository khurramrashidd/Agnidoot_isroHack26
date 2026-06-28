export default function SensitivitySlider({ value, onChange }) {
  const pct = Math.round(value * 100)
  const lead = (12 - value * 8).toFixed(1) // illustrative lead-time at this setting
  const far = (2 + value * 20).toFixed(0) // illustrative false-alarm reduction
  return (
    <div className="slider-row">
      <input
        className="srange"
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        aria-label="Alert sensitivity"
      />
      <div className="slider-ends">
        <span>◀ max lead-time</span>
        <span>min false-alarm ▶</span>
      </div>
      <div className="slider-readout">
        operating point <b>{pct}%</b> · est. lead <b>~{lead} min</b> · false-alarms <b>−{far}%</b>
      </div>
    </div>
  )
}
