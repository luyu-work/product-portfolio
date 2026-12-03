import { useEffect, useEffectEvent, useState } from 'react'

export function useElapsed(delay: () => number) {
  const [elapsed, setElapsed] = useState(false)
  const wait = useEffectEvent(delay)

  useEffect(() => {
    const timer = window.setTimeout(() => setElapsed(true), wait())
    return () => window.clearTimeout(timer)
  }, [])

  return elapsed
}
