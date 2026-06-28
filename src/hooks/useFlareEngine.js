import { useEffect, useRef, useState, useCallback } from 'react'
import { FlareEngine } from '../lib/simulator'

const TICK_MS = 240

export function useFlareEngine(onFlare) {
  const engineRef = useRef(null)
  if (!engineRef.current) engineRef.current = new FlareEngine()

  const onFlareRef = useRef(onFlare)
  useEffect(() => { onFlareRef.current = onFlare }, [onFlare])

  const [snap, setSnap] = useState(() => engineRef.current.snapshot())

  useEffect(() => {
    const eng = engineRef.current
    eng.onFlare = (entry) => onFlareRef.current && onFlareRef.current(entry)
    const id = setInterval(() => {
      setSnap(eng.tick())
    }, TICK_MS)
    return () => clearInterval(id)
  }, [])

  const setSensitivity = useCallback((v) => {
    engineRef.current.setSensitivity(v)
    setSnap(engineRef.current.snapshot())
  }, [])

  const trigger = useCallback(() => {
    engineRef.current.triggerFlare()
  }, [])

  return { snap, setSensitivity, trigger }
}
