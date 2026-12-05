import { useEffect, useState, type RefObject } from 'react'
import { decodeWithin } from '../lib/images'

export function useDecoded(ref: RefObject<HTMLElement | null>) {
  const [decoded, setDecoded] = useState(false)

  useEffect(() => {
    let live = true
    void decodeWithin(ref.current ? [ref.current] : []).then(() => live && setDecoded(true))
    return () => {
      live = false
    }
  }, [ref])

  return decoded
}
