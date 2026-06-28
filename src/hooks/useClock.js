import { useEffect, useState } from 'react'

export function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  const utc = now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour12: false })
  const date = now.toISOString().slice(0, 10)
  return { utc, date }
}
