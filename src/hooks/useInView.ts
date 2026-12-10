import { useEffect, useRef, useState } from 'react'
import { readText, readToken } from '../lib/tokens'

export function useInView<T extends Element>(margin = '--reveal-margin', threshold?: string) {
  const ref = useRef<T>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setVisible(true)
        observer.disconnect()
      },
      { rootMargin: `0px 0px ${readText(margin) || '0px'} 0px`, threshold: threshold ? readToken(threshold) : 0 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [margin, threshold])

  return [ref, visible] as const
}
