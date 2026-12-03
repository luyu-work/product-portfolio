import { useEffect, useEffectEvent, useState } from 'react'

export function useSwap<T>(value: T, prepare: (next: T) => Promise<unknown>) {
  const [shown, setShown] = useState(value)
  const ready = useEffectEvent(prepare)

  useEffect(() => {
    if (value === shown) return
    let live = true
    void ready(value).then(() => live && setShown(() => value))
    return () => {
      live = false
    }
  }, [value, shown])

  return [shown, value !== shown] as const
}
