import { useEffect, useState } from 'react'
import { seenPages } from '../lib/memory'

export function useResumed(key: string) {
  const [resumed] = useState(() => seenPages.has(key))

  useEffect(() => {
    seenPages.add(key)
  }, [key])

  return resumed
}
