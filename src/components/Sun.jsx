export default function Sun({ size = 38, state = 'ARMED' }) {
  const cls = state === 'ALERT' ? 'sun alert' : state === 'WATCH' ? 'sun watch' : 'sun'
  const rays = []
  for (let a = 0; a < 360; a += 45) {
    const rad = (a * Math.PI) / 180
    const r1 = 13, r2 = 17.5
    rays.push(
      <line
        key={a}
        x1={24 + r1 * Math.cos(rad)}
        y1={24 + r1 * Math.sin(rad)}
        x2={24 + r2 * Math.cos(rad)}
        y2={24 + r2 * Math.sin(rad)}
        stroke="var(--soft)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    )
  }
  return (
    <svg className={cls} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <radialGradient id="sunCore" cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor="#FFD66B" />
          <stop offset="55%" stopColor="var(--soft)" />
          <stop offset="100%" stopColor="var(--hard)" />
        </radialGradient>
      </defs>
      <g className="rays">{rays}</g>
      <circle className="core" cx="24" cy="24" r="9.5" fill="url(#sunCore)" />
    </svg>
  )
}
